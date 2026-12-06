# Agent Instructions — console

## Project Overview

`console` is the open-source Lakekeeper web application built with Vue 3 + Vuetify 3. It consumes `@lakekeeper/console-components` as a GitHub dependency.

Repository: [lakekeeper/console](https://github.com/lakekeeper/console)
License: Apache-2.0

---

## Architecture

```
src/
  main.ts                           # App bootstrap — creates auth, functions, mounts app
  app.config.ts                     # Environment variables (VITE_*) → exported config constants
  App.vue                           # Root component
  plugins/
    index.ts                        # registerPlugins() — vuetify, router, pinia, ConsoleComponentsPlugin
    vuetify.ts                      # Vuetify setup with myCustomLightTheme from console-components
  router/
    index.ts                        # Vue Router setup (file-based routing via unplugin-vue-router)
  stores/
    index.ts                        # Pinia setup with persistedstate plugin
  layouts/
    default.vue                     # Main layout (AppBar, NavigationBar, router-view)
  components/
    Home.vue                        # Home page content (community cards, HomeStatistics)
    NavigationBar.vue               # Side navigation drawer
    EULA.vue                        # EULA display
  pages/                            # File-based routing (unplugin-vue-router)
    index.vue                       # / → Home
    bootstrap.vue                   # /bootstrap
    login.vue / logout.vue / callback.vue  # Auth flow
    server-settings.vue             # Server admin
    server-offline.vue              # Offline fallback
    user-profile.vue                # User settings
    roles/                          # Role management
    warehouse/
      index.vue                     # /warehouse → warehouse list
      [id].vue                      # /warehouse/:id → warehouse detail (tabs)
      [id].namespace.[nsid].vue     # Namespace detail
      [id].namespace.[nsid].table.[tid].vue   # Table detail
      [id].namespace.[nsid].view.[vid].vue    # View detail
    sql.vue                              # SQL page (DuckDB WASM in the browser)
    dependencies.vue                # Dependencies page
    license.vue                     # License info
    volumes.vue                     # Volumes management
```

### Key patterns

- **Almost all UI lives in console-components** — this app is a thin shell that wires up routing, auth, and config
- Components are imported from `@lakekeeper/console-components` and composed in page files
- Auth is created via `createAuth(config)` from console-components in `main.ts`
- Functions plugin is initialized with `useFunctions(appConfig)` and provided to the app
- File-based routing via `unplugin-vue-router` — page files in `src/pages/` auto-generate routes
- Only 3 local components: `Home.vue`, `NavigationBar.vue`, `EULA.vue`

### Configuration

`src/app.config.ts` exports the configuration:

- Production build: Lakekeeper serves `index.html` with a `<script type="application/json" id="lakekeeper-config">` block (IdP settings, toggles, optional catalog URL) and a `<base href>` that ends in `/ui/`. The path prefix comes from `<base href>`; the catalog URL defaults to the page's origin plus that prefix. All other built files are served unchanged, so never put configuration into them.
- Development server (`import.meta.env.DEV`): the `VITE_*` values from `.env` — `VITE_APP_ICEBERG_CATALOG_URL`, `VITE_ENABLE_AUTHENTICATION` / `VITE_ENABLE_PERMISSIONS`, `VITE_IDP_*`, `VITE_BASE_URL_PREFIX`.

---

## Development with npm link

During local development, link the component library so changes are reflected immediately:

```bash
npm run link
# Runs: npm link ../console-components && touch tsconfig.json
```

### Pre-PR workflow — MUST unlink before push

**Before pushing and creating a PR**, you must unlink so that `npm install` generates a clean `package-lock.json` pointing at the GitHub dependency:

```bash
npm run unlink
# Runs: npm unlink --no-save @lakekeeper/console-components && rm -rf node_modules package-lock.json && npm install
```

Why this matters:

- `npm link` creates a symlink — no `package-lock.json` entry is generated for the linked package
- CI runs `npm ci` which requires a valid `package-lock.json` — without it, the build fails with missing exports
- Running `npm run unlink` does a fresh install from the GitHub ref in `package.json` (e.g. `github:lakekeeper/console-components#v0.3.0`), producing the correct lockfile
- Always verify `vue-tsc --noEmit` passes locally after unlinking before pushing

---

## Build & Lint

```bash
just reviewable       # install + fix-all + build (run before every commit)
just fix-all          # format + lint
just build            # vite build (includes vue-tsc --noEmit)
just dev              # start dev server
npx vue-tsc --noEmit  # type-check only
```

---

## Git Commit & PR Format

Use **conventional commits** with a `(ui)` scope:

| Prefix       | When to use                                                   |
| ------------ | ------------------------------------------------------------- |
| `feat(ui):`  | New UI features, components, tabs, controls, visual additions |
| `fix(ui):`   | Bug fixes, layout corrections, broken behavior                |
| `chore(ui):` | Docs, refactors, dependency bumps, config changes, cleanup    |

**PR title**: `fix: <description>` or `feat: <description>` (no scope in the title)

**PR body**: add the `BEGIN_COMMIT_OVERRIDE` / `END_COMMIT_OVERRIDE` block so release-please picks up the scoped commit messages on squash-merge.

**Every line** inside the block must be a conventional commit (`feat(ui):`, `fix(ui):`, or `chore(ui):`). No dashes, bullets, or markdown — release-please parses each line as a separate commit entry for the changelog.

```text
BEGIN_COMMIT_OVERRIDE
fix(ui): bump console-components to 0.4.0
feat(ui): add kebab actions menu to SQL tree
fix(ui): reduce tree page size and add load-more pagination
END_COMMIT_OVERRIDE
```

## Releasing

The full process and the Lakekeeper compatibility matrix live in `RELEASING.md`.
Frontend semver is independent of Lakekeeper's; the shared `rel-0-X` branch name
(matching `lakekeeper`'s `rel-0-X`) is what ties a build to a Lakekeeper line.

**On every release — do not skip:**

- **Append a row** to the compatibility matrix in `RELEASING.md` (`Version` = the
  Lakekeeper line as plain text; every other cell a linked release tag).
- Ship fixes for an older Lakekeeper line on its **`rel-0-X` branch, never `main`**
  (main tracks the newest OpenAPI spec).
- After the frontend release, **confirm the backend is aligned** — Lakekeeper pins
  the console rev, so a backend rev bump / version confirmation may be needed
  _after_ the FE release. Coordinate before considering the release done.
