// Plugins
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import Vue from '@vitejs/plugin-vue';
import VueRouter from 'vue-router/vite';
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify';
import { loadEnv, defineConfig } from 'vite';
import { resolve, relative, isAbsolute } from 'path';
import { copyFileSync, mkdirSync, existsSync, rmSync, cpSync, createReadStream } from 'fs';
// Utilities
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';

// Dev-only: serve DuckDB extension binaries directly from console-components' dist,
// ahead of Vite's SPA history fallback. Copying them into publicDir is unreliable
// in `vite dev` — the SPA fallback intermittently returns index.html for
// /duckdb/extensions/*.wasm, which DuckDB then parses as a binary ("Unknown ABI
// type" / "need to see wasm magic number"). This middleware makes it deterministic.
// Production build still serves them from dist via copyDuckDBFiles → publicDir.
function serveDuckDBExtensionsDev() {
  const extRoot = resolve(
    __dirname,
    'node_modules/@lakekeeper/console-components/dist/duckdb/extensions',
  );
  const marker = '/duckdb/extensions/';
  return {
    name: 'serve-duckdb-extensions-dev',
    apply: 'serve' as const,
    configureServer(server: { middlewares: { use: (fn: unknown) => void } }) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const url = (req.url || '').split('?')[0];
        const idx = url.indexOf(marker);
        if (idx === -1 || !url.endsWith('.wasm')) return next();
        const filePath = resolve(extRoot, url.slice(idx + marker.length));
        // Boundary-aware containment: reject anything outside extRoot (prevents
        // sibling-path bypass like `<extRoot>-evil/…` that a prefix check misses).
        const rel = relative(extRoot, filePath);
        if (rel.startsWith('..') || isAbsolute(rel) || !existsSync(filePath)) return next();
        res.setHeader('Content-Type', 'application/wasm');
        res.setHeader('Cache-Control', 'no-cache');
        const stream = createReadStream(filePath);
        // Handle read errors (e.g. TOCTOU / unreadable file) so they don't crash
        // the dev server with an unhandled stream exception.
        stream.on('error', () => {
          if (!res.headersSent) res.statusCode = 500;
          res.end();
        });
        stream.pipe(res);
      });
    },
  };
}

// Plugin to copy DuckDB files from console-components.
// COI (cross-origin isolated) bundle is intentionally omitted — LoQEEngine
// only registers mvp + eh, so the coi WASM (~32 MB) is dead weight.
const duckdbFiles = [
  'duckdb-browser-eh.worker.js',
  'duckdb-browser-mvp.worker.js',
  'duckdb-eh.wasm',
  'duckdb-mvp.wasm',
];

function copyDuckDBFiles() {
  return {
    name: 'copy-duckdb-files',
    buildStart() {
      const srcDir = resolve(__dirname, 'node_modules/@lakekeeper/console-components/dist');
      const targetPath = resolve(__dirname, 'public');

      if (!existsSync(srcDir)) {
        throw new Error(`console-components dist not found at ${srcDir}. Run "npm install" first.`);
      }

      const missingDuckdb = duckdbFiles.filter(
        (file) => !existsSync(resolve(srcDir, 'duckdb', file)),
      );
      if (missingDuckdb.length > 0) {
        throw new Error(
          `Missing DuckDB files in ${srcDir}/duckdb:\n  - ${missingDuckdb.join('\n  - ')}`,
        );
      }

      const wrapperSrc = resolve(srcDir, 'duckdb-worker-wrapper.js');
      if (!existsSync(wrapperSrc)) {
        throw new Error(`Missing duckdb-worker-wrapper.js in ${srcDir}`);
      }

      // Wipe any previously-copied duckdb files (e.g. variants we no longer
      // ship) so stale binaries don't leak through Vite's publicDir into dist.
      rmSync(resolve(targetPath, 'duckdb'), { recursive: true, force: true });
      mkdirSync(resolve(targetPath, 'duckdb'), { recursive: true });
      duckdbFiles.forEach((file) => {
        copyFileSync(resolve(srcDir, 'duckdb', file), resolve(targetPath, 'duckdb', file));
      });
      copyFileSync(wrapperSrc, resolve(targetPath, 'duckdb-worker-wrapper.js'));
      console.log('Copied DuckDB files from @lakekeeper/console-components');

      // Self-hosted DuckDB extensions (iceberg/httpfs/avro) for airgapped LoQE.
      const extSrc = resolve(srcDir, 'duckdb', 'extensions');
      if (existsSync(extSrc)) {
        cpSync(extSrc, resolve(targetPath, 'duckdb', 'extensions'), { recursive: true });
        console.log('Copied DuckDB extensions (iceberg/httpfs/avro)');
      }
    },
  };
}

// Build-only: the server that embeds the console fills these two tags. The
// JSON holds the UI config of the process; the base href holds the URL path the
// console is mounted at, which can differ per request (proxy path prefix).
// Every other built file is served unchanged.
function runtimeConfigSlots() {
  return {
    name: 'lakekeeper-runtime-config-slots',
    apply: 'build' as const,
    transformIndexHtml: () => [
      {
        tag: 'base',
        attrs: { href: 'LAKEKEEPER_BASE_HREF_PLACEHOLDER' },
        injectTo: 'head-prepend' as const,
      },
      {
        tag: 'script',
        attrs: { type: 'application/json', id: 'lakekeeper-config' },
        children: 'LAKEKEEPER_CONFIG_PLACEHOLDER',
        injectTo: 'head' as const,
      },
    ],
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // Builds use relative URLs so the same files work under any path prefix;
    // the `<base>` tag in index.html anchors them.
    base: command === 'build' ? './' : `${env.VITE_BASE_URL_PREFIX || ''}/ui/`,
    plugins: [
      runtimeConfigSlots(),
      copyDuckDBFiles(), // Copy DuckDB files from console-components
      serveDuckDBExtensionsDev(), // Dev: serve extension .wasm ahead of SPA fallback
      VueRouter({
        dts: 'src/typed-router.d.ts',
      }),
      AutoImport({
        imports: [
          'vue',
          {
            'vue-router': ['useRoute', 'useRouter'],
          },
        ],
        dts: 'src/auto-imports.d.ts',
        eslintrc: {
          enabled: true,
        },
        vueTemplate: true,
      }),
      Components({
        dts: 'src/components.d.ts',
      }),
      Vue({
        template: { transformAssetUrls },
      }),
      Vuetify({
        autoImport: true,
      }),
      // Roboto is now self-hosted via @fontsource/roboto (imported in main.ts) so
      // fonts load from our own origin instead of the Google Fonts CDN (air-gap).
    ],
    define: {
      'process.env': {},
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
      dedupe: [
        'vue',
        '@vue/reactivity',
        '@vue/runtime-core',
        '@vue/runtime-dom',
        '@vue/shared',
        'pinia',
        'vue-router',
        'vuetify',
        '@lakebi/core',
        '@lakebi/ui',
        // One CodeMirror for console-components' SqlEditor and @lakebi/ui's editors:
        // two EditorState copies make editors render blank.
        '@codemirror/autocomplete',
        '@codemirror/commands',
        '@codemirror/language',
        '@codemirror/lint',
        '@codemirror/search',
        '@codemirror/state',
        '@codemirror/view',
        '@lezer/highlight',
        'codemirror',
      ],
      extensions: ['.js', '.json', '.jsx', '.mjs', '.ts', '.tsx', '.vue'],
    },
    server: {
      port: 3001,
      watch: {
        // Rebuilds of linked libraries (npm run link) reload without a restart.
        ignored: ['**/.git/**', '**/node_modules/**', '!**/node_modules/@lakebi/*/dist/**'],
      },
      fs: {
        allow: [
          // Allow serving files from workspace root
          resolve(__dirname, '../..'),
          // Allow serving DuckDB files from console-components
          resolve(__dirname, '../console-components/public'),
        ],
      },
    },
    optimizeDeps: {
      // LakeBI (linked in development): @lakebi/core's wasm-bindgen glue finds its
      // .wasm via import.meta.url, so both stay unbundled; their own deps are
      // pre-bundled explicitly because Vite does not follow excluded packages.
      exclude: ['@lakebi/core', '@lakebi/ui'],
      include: [
        '@lakebi/ui > echarts/core',
        '@lakebi/ui > echarts/charts',
        '@lakebi/ui > echarts/components',
        '@lakebi/ui > echarts/renderers',
        '@lakebi/ui > vue-echarts',
        '@lakebi/ui > marked',
        '@lakebi/ui > dompurify',
        '@lakebi/ui > yaml',
        '@lakebi/ui > @xyflow/vue',
        '@lakebi/ui > codemirror',
        '@lakebi/ui > @codemirror/state',
        '@lakebi/ui > @codemirror/view',
        '@lakebi/ui > @codemirror/commands',
        '@lakebi/ui > @codemirror/language',
        '@lakebi/ui > @codemirror/autocomplete',
        '@lakebi/ui > @codemirror/lint',
        '@lakebi/ui > @codemirror/search',
        '@lakebi/ui > @codemirror/lang-sql',
        '@lakebi/ui > @codemirror/lang-yaml',
        '@lakebi/ui > @lezer/highlight',
      ],
    },
    // Copy DuckDB files from console-components to serve them
    publicDir: 'public',
    build: {
      rollupOptions: {
        external: [],
      },
    },
  };
});
