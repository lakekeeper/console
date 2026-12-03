<template>
  <div class="nt" data-test="new-target">
    <!-- Picker column: where it goes -->
    <aside class="nt__left">
      <div class="nt__lhead">
        <v-icon size="small" color="secondary" class="mr-2">mdi-folder-outline</v-icon>
        <span class="text-subtitle-2">Namespace</span>
      </div>
      <div class="nt__tree" data-test="ns-tree">
        <v-progress-linear v-if="loadingNs" indeterminate height="2" />
        <div v-if="nsError" class="text-error text-body-2 pa-3">{{ nsError }}</div>
        <template v-for="row in rows" :key="row.key">
          <div
            v-if="row.kind === 'ns'"
            class="nt__row"
            :class="{ 'nt__row--sel': isSelected(row.path) }"
            :style="{ paddingLeft: 6 + row.depth * 18 + 'px' }"
            :data-test="`ns-${row.path.join('.')}`"
            @click="select(row.path, row.pending)">
            <v-btn
              v-if="row.hasChildren"
              :icon="open.has(row.key) ? 'mdi-chevron-down' : 'mdi-chevron-right'"
              size="x-small"
              variant="text"
              density="compact"
              @click.stop="toggle(row.key)" />
            <span v-else class="nt__spacer" />
            <v-icon size="18" class="mx-1" :color="isSelected(row.path) ? 'primary' : undefined">
              {{
                row.pending
                  ? 'mdi-folder-plus-outline'
                  : isSelected(row.path)
                    ? 'mdi-folder-open-outline'
                    : 'mdi-folder-outline'
              }}
            </v-icon>
            <span class="nt__name">{{ row.path[row.path.length - 1] }}</span>
            <v-chip v-if="row.pending" size="x-small" variant="tonal" color="primary" class="ml-2">
              new
            </v-chip>
            <v-spacer />
            <v-btn
              v-if="!row.pending"
              icon="mdi-folder-plus-outline"
              size="x-small"
              variant="text"
              density="compact"
              class="nt__add"
              :title="`New namespace inside ${row.path.join('.')}`"
              :data-test="`ns-add-${row.path.join('.')}`"
              @click.stop="startNew(row.path)" />
            <v-btn
              v-else
              icon="mdi-close"
              size="x-small"
              variant="text"
              density="compact"
              title="Discard the new namespace"
              @click.stop="discardNew" />
          </div>
          <div
            v-else-if="row.kind === 'input'"
            class="nt__row nt__row--input"
            :style="{ paddingLeft: 6 + row.depth * 18 + 'px' }">
            <span class="nt__spacer" />
            <v-icon size="18" class="mx-1" color="primary">mdi-folder-plus-outline</v-icon>
            <v-text-field
              v-model="draftNs"
              density="compact"
              variant="outlined"
              hide-details="auto"
              autofocus
              :placeholder="row.path.length ? `in ${row.path.join('.')}` : 'top-level namespace'"
              :error-messages="draftNsError"
              class="nt__input"
              data-test="ns-new-name"
              @keydown.enter.prevent="confirmNew"
              @keydown.esc="cancelInput" />
            <v-btn
              icon="mdi-check"
              size="x-small"
              variant="text"
              :disabled="!draftNs || !!draftNsError"
              title="Use this namespace"
              data-test="ns-new-ok"
              @click="confirmNew" />
            <v-btn
              icon="mdi-close"
              size="x-small"
              variant="text"
              title="Cancel"
              @click="cancelInput" />
          </div>
        </template>
      </div>
      <div class="nt__row nt__row--toplevel" @click="startNew([])">
        <v-icon size="18" class="mx-1">mdi-plus</v-icon>
        <span>New top-level namespace</span>
      </div>
    </aside>

    <!-- Content: what it is, what is already there, where it ends up -->
    <section class="nt__main">
      <div class="nt__body">
        <p class="text-body-2 text-medium-emphasis mb-5 nt__desc">
          <v-icon size="18" color="secondary" class="mr-1">{{ icon }}</v-icon>
          {{ description }}
        </p>
        <v-text-field
          v-model="name"
          :label="`${kind} name`"
          placeholder="e.g. sales_overview"
          density="comfortable"
          variant="outlined"
          :error-messages="nameError"
          :loading="checking"
          :hint="nameOk ? `${name} is free in ${target?.join('.')}` : ''"
          persistent-hint
          autofocus
          class="nt__namefield"
          data-test="object-name"
          @keydown.enter="start" />

        <div v-if="withAgentContext" class="nt__import">
          <v-btn
            size="small"
            variant="text"
            class="text-none"
            prepend-icon="mdi-upload"
            data-test="new-import"
            @click="fileInput?.click()">
            {{ imported ? 'Import another Ossie file' : 'Start from an Ossie file…' }}
          </v-btn>
          <input
            ref="fileInput"
            type="file"
            accept=".yaml,.yml,application/yaml,text/yaml"
            class="d-none"
            data-test="new-import-file"
            @change="onFile" />
          <v-chip
            v-if="imported"
            size="small"
            variant="tonal"
            color="success"
            closable
            class="ml-2"
            data-test="new-imported"
            @click:close="clearImport">
            <v-icon start size="16">mdi-file-check-outline</v-icon>
            {{ imported.file }} · {{ imported.summary }}
          </v-chip>
          <span v-else class="nt__muted ml-1">Apache Ossie {{ supported }}</span>
          <div v-if="importError" class="text-error text-body-2 mt-1" data-test="new-import-error">
            {{ importError }}
          </div>
          <div v-else-if="imported?.problems" class="text-warning text-body-2 mt-1">
            It has {{ imported.problems }} problem{{ imported.problems === 1 ? '' : 's' }}; fix them
            in the builder before saving. Source tables not in this warehouse are flagged there.
          </div>
        </div>

        <v-expansion-panels
          v-model="metaOpen"
          variant="accordion"
          class="nt__meta"
          data-test="new-target-meta">
          <v-expansion-panel value="meta">
            <v-expansion-panel-title>
              <v-icon size="18" class="mr-2">mdi-text-box-outline</v-icon>
              Description{{ withAgentContext ? ' & agent context' : ' & notes' }}
              <span class="nt__muted ml-2">optional</span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-textarea
                v-model="description"
                label="Description"
                :placeholder="
                  withAgentContext
                    ? 'What the model covers, its grain, who owns it. Markdown is fine.'
                    : 'What the report answers and for whom.'
                "
                rows="3"
                auto-grow
                density="comfortable"
                variant="outlined"
                hide-details
                class="mb-3"
                data-test="object-description" />
              <template v-if="withAgentContext">
                <div class="nt__muted mb-2">
                  Agent context (Ossie
                  <code>ai_context</code>
                  ): helps agents answer questions with this model. Stored in the model, so every
                  Ossie tool can read it.
                </div>
                <v-textarea
                  v-model="instructions"
                  label="Instructions for agents"
                  placeholder="e.g. Revenue is net of returns. Use order_date for time questions."
                  rows="2"
                  auto-grow
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  class="mb-3"
                  data-test="object-instructions" />
                <v-combobox
                  v-model="synonyms"
                  label="Synonyms"
                  placeholder="Other names people use"
                  multiple
                  chips
                  closable-chips
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  class="mb-3" />
                <v-combobox
                  v-model="examples"
                  label="Example questions"
                  placeholder="e.g. Revenue by country last quarter"
                  multiple
                  chips
                  closable-chips
                  density="comfortable"
                  variant="outlined"
                  hide-details />
              </template>
              <v-textarea
                v-else
                v-model="instructions"
                label="Author notes"
                placeholder="Anything readers or future editors should know"
                rows="2"
                auto-grow
                density="comfortable"
                variant="outlined"
                hide-details />
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <div class="nt__dest" data-test="new-target-path">
          <v-icon size="16" class="mr-2">mdi-map-marker-outline</v-icon>
          <template v-for="(p, i) in pathParts" :key="i">
            <span v-if="i" class="nt__sep">›</span>
            <span
              :class="{
                nt__newpart: !!pendingPath && i === pendingPath.length,
                'font-weight-medium': i === pathParts.length - 1,
              }">
              {{ p }}
            </span>
          </template>
        </div>

        <div class="nt__actions">
          <v-btn
            variant="tonal"
            class="text-none"
            prepend-icon="mdi-arrow-right"
            :disabled="!ok"
            :loading="creating"
            data-test="start-building"
            @click="start">
            {{
              pendingPath
                ? `Create namespace and ${kind.toLowerCase()}`
                : `Create ${kind.toLowerCase()}`
            }}
          </v-btn>
          <v-btn variant="text" class="text-none" to="/reports">Cancel</v-btn>
          <span v-if="!ok && !creating" class="nt__muted ml-2">
            {{
              !name
                ? `Name the ${kind.toLowerCase()} to continue.`
                : !target
                  ? 'Pick a namespace on the left.'
                  : ''
            }}
          </span>
        </div>

        <div class="nt__sec">
          {{
            pendingPath
              ? `New namespace ${pendingPath.join('.')}`
              : target
                ? `Already in ${target.join('.')}`
                : 'Pick a namespace'
          }}
        </div>
        <div v-if="pendingPath" class="nt__muted">
          It is created when you click Create. It starts empty.
        </div>
        <template v-else-if="target">
          <div v-if="here === undefined" class="nt__muted">Loading…</div>
          <div v-else-if="here === null" class="nt__muted">
            The contents of this namespace are not visible to you.
          </div>
          <template v-else>
            <div v-if="!here.objects.length && !hereOther" class="nt__muted">Empty.</div>
            <div class="nt__objs">
              <div
                v-for="o in here.objects"
                :key="o.kind + o.name"
                class="nt__obj"
                :class="{ 'nt__obj--clash': !!name && o.name.toLowerCase() === name.toLowerCase() }"
                :title="`Open ${o.name}`"
                :data-test="`ns-obj-${o.name}`"
                @click="openExisting({ path: target!, name: o.name, objKind: o.kind })">
                <v-icon size="18" :color="o.kind === 'model' ? 'secondary' : 'primary'">
                  {{ o.kind === 'model' ? 'mdi-graph-outline' : 'mdi-chart-box-outline' }}
                </v-icon>
                <div class="nt__objtext">
                  <div class="nt__objname">{{ o.name }}</div>
                  <div class="nt__objtype">
                    {{ o.kind === 'model' ? 'Semantic model (Ossie)' : 'Report' }}
                  </div>
                </div>
                <v-icon size="16" class="nt__open">mdi-open-in-app</v-icon>
              </div>
            </div>
            <div v-if="hereOther" class="nt__muted mt-2">
              Also here: {{ hereOther }}. Their names are taken too.
            </div>
          </template>
        </template>
        <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          density="compact"
          class="mt-4"
          data-test="new-target-error">
          {{ error }}
        </v-alert>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useFunctions, getErrorCode, isForbiddenError } from '@lakekeeper/console-components';

const props = defineProps<{
  title: string;
  description: string;
  kind: string;
  warehouseId: string;
  warehouseName?: string;
  icon?: string;
  listNamespaces: () => Promise<string[][]>;
}>();
export interface NewTargetMeta {
  /** Models: an imported Ossie file to start from. */
  text?: string;
  description?: string;
  /** Models: Ossie ai_context. */
  aiContext?: { instructions?: string; synonyms?: string[]; examples?: string[] };
  /** Reports: author notes. */
  notes?: string;
}
const emit = defineEmits<{
  start: [t: { namespace: string[]; name: string; meta: NewTargetMeta }];
}>();
const functions = useFunctions();
const router = useRouter();

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;
const SEP = '\x1F';
const k = (p: string[]) => p.join(SEP);

const namespaces = ref<string[][]>([]);
const loadingNs = ref(false);
const nsError = ref('');
const selected = ref<string[] | null>(null);
/** A namespace to create on submit (not yet in the catalog). */
const pendingPath = ref<string[] | null>(null);
/** The parent an inline "new namespace" field is open under; null = no field. */
const inputUnder = ref<string[] | null>(null);
const draftNs = ref('');
const open = reactive(new Set<string>());
const name = ref('');
const metaOpen = ref<string[] | string | undefined>(undefined);
const description = ref('');
const instructions = ref('');
const synonyms = ref<string[]>([]);
const examples = ref<string[]>([]);
/** Models carry Ossie ai_context; reports carry author notes. */
const withAgentContext = computed(() => props.kind.toLowerCase() !== 'report');
// ---- start from an Ossie file ----
const supported = '0.3.0.dev0';
const fileInput = ref<HTMLInputElement>();
const imported = ref<{ file: string; text: string; summary: string; problems: number } | null>(
  null,
);
const importError = ref('');
async function onFile(e: Event) {
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  input.value = '';
  if (!f) return;
  importError.value = '';
  imported.value = null;
  if (f.size > 5 * 1024 * 1024) {
    importError.value = `${f.name} is larger than 5 MB; that is not a semantic model.`;
    return;
  }
  const text = await f.text();
  const core = await import('@lakebi/core');
  const v = await core.validateOssie(text);
  const fatal = v.diagnostics.find((d) => d.code === 'ossie.version' || d.code.startsWith('yaml.'));
  if (fatal) {
    importError.value = `${f.name} cannot be imported: ${fatal.message}`;
    return;
  }
  const m = v.model as
    { name?: string; datasets?: Array<{ metrics?: unknown[] }>; metrics?: unknown[] } | undefined;
  const t = m?.datasets?.length ?? 0;
  const ms =
    (m?.metrics?.length ?? 0) +
    (m?.datasets ?? []).reduce((a, d) => a + (d.metrics?.length ?? 0), 0);
  imported.value = {
    file: f.name,
    text,
    summary: `${t} table${t === 1 ? '' : 's'} · ${ms} measure${ms === 1 ? '' : 's'}`,
    problems: v.diagnostics.filter((d) => d.severity === 'error').length,
  };
  if (!name.value && m?.name)
    name.value = m.name
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^([^a-z_])/, '_$1');
}
function clearImport() {
  imported.value = null;
  importError.value = '';
}

function meta(): NewTargetMeta {
  const m: NewTargetMeta = {};
  if (imported.value) m.text = imported.value.text;
  if (description.value.trim()) m.description = description.value.trim();
  if (withAgentContext.value) {
    const ai: NonNullable<NewTargetMeta['aiContext']> = {};
    if (instructions.value.trim()) ai.instructions = instructions.value.trim();
    if (synonyms.value.length) ai.synonyms = synonyms.value;
    if (examples.value.length) ai.examples = examples.value;
    if (Object.keys(ai).length) m.aiContext = ai;
  } else if (instructions.value.trim()) m.notes = instructions.value.trim();
  return m;
}
const creating = ref(false);
const error = ref('');

const target = computed(() => pendingPath.value ?? selected.value);
const isSelected = (p: string[]) => !!target.value && k(target.value) === k(p);

// ---- the tree, flattened into visible rows ----
type Row =
  | {
      kind: 'ns';
      key: string;
      path: string[];
      depth: number;
      hasChildren: boolean;
      pending?: boolean;
    }
  | { kind: 'input'; key: string; path: string[]; depth: number }
  | {
      kind: 'obj';
      key: string;
      path: string[];
      depth: number;
      name: string;
      objKind: 'model' | 'report';
      label: string;
    }
  | { kind: 'info'; key: string; path: string[]; depth: number; text: string };
const all = computed(() => {
  const list = [...namespaces.value];
  if (pendingPath.value) list.push(pendingPath.value);
  return list;
});
const childrenOf = (p: string[]) =>
  all.value
    .filter((n) => n.length === p.length + 1 && k(n.slice(0, p.length)) === k(p))
    .sort((a, b) => a[a.length - 1].localeCompare(b[b.length - 1]));
const rows = computed<Row[]>(() => {
  const out: Row[] = [];
  const walk = (parent: string[], depth: number) => {
    for (const n of childrenOf(parent)) {
      const kids = childrenOf(n).length > 0;
      out.push({
        kind: 'ns',
        key: k(n),
        path: n,
        depth,
        hasChildren: kids || (!!inputUnder.value && k(inputUnder.value) === k(n)),
        pending: !!pendingPath.value && k(pendingPath.value) === k(n),
      });
      if (inputUnder.value && k(inputUnder.value) === k(n))
        out.push({ kind: 'input', key: `input:${k(n)}`, path: n, depth: depth + 1 });
      if (open.has(k(n))) walk(n, depth + 1);
    }
  };
  // Namespaces whose parent is not visible to the reader still show, at their own level.
  const roots = new Set(
    all.value
      .filter((n) => n.length === 1 || !all.value.some((m) => k(m) === k(n.slice(0, -1))))
      .map((n) => k(n.slice(0, -1))),
  );
  for (const r of roots) walk(r ? r.split(SEP) : [], 0);
  if (inputUnder.value && !inputUnder.value.length)
    out.push({ kind: 'input', key: 'input:top', path: [], depth: 0 });
  return out;
});
function toggle(key: string) {
  if (open.has(key)) open.delete(key);
  else {
    open.add(key);
  }
}
function revealPath(p: string[]) {
  for (let i = 1; i < p.length; i++) open.add(k(p.slice(0, i)));
}
function select(p: string[], pending?: boolean) {
  if (pending) return;
  selected.value = p;
  pendingPath.value = null;
  open.add(k(p));
  void load(p);
}

// ---- new namespace inline ----
function startNew(parent: string[]) {
  inputUnder.value = parent;
  draftNs.value = '';
  if (parent.length) open.add(k(parent));
}
function cancelInput() {
  inputUnder.value = null;
}
const draftNsError = computed(() => {
  if (!draftNs.value) return '';
  if (!IDENT.test(draftNs.value)) return 'Letters, digits and _ only';
  const p = [...(inputUnder.value ?? []), draftNs.value];
  if (namespaces.value.some((n) => k(n) === k(p))) return 'Exists already — pick it in the tree';
  return '';
});
function confirmNew() {
  if (!draftNs.value || draftNsError.value) return;
  pendingPath.value = [...(inputUnder.value ?? []), draftNs.value];
  revealPath(pendingPath.value);
  if (inputUnder.value?.length) open.add(k(inputUnder.value));
  inputUnder.value = null;
}
function discardNew() {
  pendingPath.value = null;
}

// ---- what each namespace holds (names are unique across tables, views and generic tables) ----
interface Contents {
  /** Lower-cased name → what it is. */
  names: Map<string, string>;
  objects: Array<{ name: string; kind: 'model' | 'report' }>;
  tables: number;
  views: number;
  generic: number;
}
/** undefined = not loaded yet, null = not visible to the reader. */
const contents = reactive<Record<string, Contents | null | undefined>>({});
const loads = new Map<string, Promise<Contents | null>>();
const checking = ref(false);
const nameClash = ref('');
function load(ns: string[]): Promise<Contents | null> {
  const key = k(ns);
  if (contents[key] !== undefined) return Promise.resolve(contents[key] ?? null);
  if (!loads.has(key)) loads.set(key, readContents(key));
  return loads.get(key)!;
}
async function readContents(key: string): Promise<Contents | null> {
  const [t, v, g] = await Promise.allSettled([
    functions.listTables(props.warehouseId, key, undefined, false),
    functions.listViewsWithUuids(props.warehouseId, key, undefined, false),
    functions.listGenericTables(props.warehouseId, key, undefined, false),
  ]);
  if (t.status === 'rejected' && v.status === 'rejected' && g.status === 'rejected') {
    contents[key] = null;
    return null;
  }
  const c: Contents = { names: new Map(), objects: [], tables: 0, views: 0, generic: 0 };
  if (t.status === 'fulfilled')
    for (const x of t.value.identifiers ?? []) {
      c.names.set(x.name.toLowerCase(), 'table');
      c.tables++;
    }
  if (v.status === 'fulfilled')
    for (const x of v.value.identifiers ?? []) {
      c.names.set(x.name.toLowerCase(), 'view');
      c.views++;
    }
  if (g.status === 'fulfilled')
    for (const x of g.value.identifiers ?? []) {
      const f = String(x.format ?? '').toLowerCase();
      const kind = f === 'ossie' ? 'model' : f === 'lakebi-report' ? 'report' : null;
      c.names.set(
        x.name.toLowerCase(),
        kind === 'model' ? 'semantic model' : kind === 'report' ? 'report' : 'generic table',
      );
      if (kind) c.objects.push({ name: x.name, kind });
      else c.generic++;
    }
  // This form's own kind first, then by name.
  const mine = props.kind.toLowerCase() === 'report' ? 'report' : 'model';
  c.objects.sort(
    (a, b) => Number(b.kind === mine) - Number(a.kind === mine) || a.name.localeCompare(b.name),
  );
  contents[key] = c;
  return c;
}
const here = computed(() =>
  target.value && !pendingPath.value ? contents[k(target.value)] : undefined,
);
const hereOther = computed(() => {
  const c = here.value;
  if (!c) return '';
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
  return [
    c.tables && plural(c.tables, 'table'),
    c.views && plural(c.views, 'view'),
    c.generic && plural(c.generic, 'other generic table'),
  ]
    .filter(Boolean)
    .join(' · ');
});
function openExisting(row: { path: string[]; name: string; objKind: 'model' | 'report' }) {
  const ns = encodeURIComponent(k(row.path));
  const n = encodeURIComponent(row.name);
  void router.push(
    row.objKind === 'model'
      ? `/reports/${props.warehouseId}/model?ns=${ns}&name=${n}`
      : `/reports/${props.warehouseId}/${ns}/${n}`,
  );
}
let checkSeq = 0;
watch([name, target], async () => {
  nameClash.value = '';
  const id = ++checkSeq;
  if (!name.value || !IDENT.test(name.value) || !target.value || pendingPath.value) return;
  checking.value = true;
  try {
    const c = await load(target.value);
    if (id !== checkSeq) return;
    const what = c?.names.get(name.value.toLowerCase());
    if (what)
      nameClash.value = `A ${what} named ${name.value} already exists in ${target.value.join('.')}.`;
  } finally {
    if (id === checkSeq) checking.value = false;
  }
});
const nameError = computed(() =>
  name.value && !IDENT.test(name.value) ? 'Letters, digits and _ only' : nameClash.value,
);
const nameOk = computed(
  () => !!name.value && !nameError.value && !!target.value && !checking.value && !pendingPath.value,
);
const ok = computed(() => !!name.value && !nameError.value && !!target.value && !checking.value);
const pathParts = computed(() => [
  props.warehouseName ?? 'warehouse',
  ...(target.value ?? ['…']),
  name.value || '…',
]);

onMounted(async () => {
  loadingNs.value = true;
  try {
    namespaces.value = await props.listNamespaces();
    if (namespaces.value.length) {
      const first = [...namespaces.value].sort((a, b) => k(a).localeCompare(k(b)))[0];
      revealPath(first);
      select(first);
    } else startNew([]);
  } catch (e) {
    nsError.value =
      (e as Error)?.name === 'AccessDenied'
        ? 'The namespaces of this warehouse are not visible to you.'
        : String((e as Error)?.message ?? e);
  } finally {
    loadingNs.value = false;
  }
});

async function start() {
  if (!ok.value || !target.value) return;
  error.value = '';
  if (!pendingPath.value)
    return emit('start', { namespace: target.value, name: name.value, meta: meta() });
  creating.value = true;
  try {
    await functions.createNamespace(props.warehouseId, pendingPath.value, false);
    emit('start', { namespace: pendingPath.value, name: name.value, meta: meta() });
  } catch (e) {
    const parent = pendingPath.value.slice(0, -1);
    error.value = isForbiddenError(e)
      ? `You are not allowed to create namespaces ${parent.length ? `in ${parent.join('.')}` : 'at the top level of this warehouse'}.`
      : getErrorCode(e) === 409
        ? `${pendingPath.value.join('.')} exists already.`
        : `Could not create the namespace: ${String((e as any)?.error?.message ?? (e as Error)?.message ?? e)}`;
  } finally {
    creating.value = false;
  }
}
</script>

<style scoped>
.nt {
  display: flex;
  height: 100%;
  min-height: 0;
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
  overflow: hidden;
  background: rgb(var(--v-theme-surface));
}
.nt__left {
  width: 320px;
  flex: none;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid rgba(var(--v-border-color), 0.12);
}
.nt__lhead {
  display: flex;
  align-items: center;
  padding: 14px 14px 8px;
  flex: none;
}
.nt__tree {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 6px;
}
.nt__row {
  display: flex;
  align-items: center;
  min-height: 32px;
  margin: 0 6px;
  padding-right: 4px;
  border-radius: 6px;
  font-size: 13.5px;
  cursor: pointer;
  user-select: none;
}
.nt__row:hover {
  background: rgba(var(--v-theme-on-surface), 0.05);
}
.nt__row--sel {
  background: rgba(var(--v-theme-primary), 0.12) !important;
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
}
.nt__row--input {
  cursor: default;
  padding-top: 2px;
  padding-bottom: 2px;
}
.nt__row--input:hover {
  background: transparent;
}
.nt__row--toplevel {
  flex: none;
  margin: 0 6px 10px;
  padding-left: 6px;
  color: rgba(var(--v-theme-on-surface), 0.65);
  font-size: 13px;
  border-top: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 0;
  padding-top: 6px;
}
.nt__row--toplevel:hover {
  color: rgb(var(--v-theme-primary));
  background: transparent;
}
.nt__spacer {
  display: inline-block;
  width: 24px;
  flex: none;
}
.nt__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nt__add {
  opacity: 0;
}
.nt__row:hover .nt__add {
  opacity: 1;
}
.nt__input {
  flex: 1;
}
.nt__main {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.nt__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 28px;
  max-width: 880px;
}
.nt__desc {
  max-width: 720px;
}
.nt__namefield {
  max-width: 560px;
}
.nt__import {
  max-width: 720px;
  margin: 4px 0 4px;
}
.nt__meta {
  max-width: 720px;
  margin-top: 12px;
}
.nt__dest {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  margin-top: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  background: rgba(var(--v-theme-on-surface), 0.04);
}
.nt__sep {
  margin: 0 6px;
  color: rgba(var(--v-theme-on-surface), 0.4);
}
.nt__newpart {
  color: rgb(var(--v-theme-primary));
  font-weight: 600;
}
.nt__sec {
  margin: 24px 0 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
.nt__muted {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
.nt__objs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 8px;
}
.nt__obj {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(var(--v-border-color), 0.18);
  border-radius: 8px;
  cursor: pointer;
}
.nt__obj:hover {
  border-color: rgb(var(--v-theme-primary));
}
.nt__obj--clash {
  border-color: rgb(var(--v-theme-error));
}
.nt__objtext {
  flex: 1;
  min-width: 0;
}
.nt__objname {
  font-weight: 600;
  font-size: 13.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nt__objtype {
  font-size: 11.5px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}
.nt__open {
  opacity: 0;
}
.nt__obj:hover .nt__open {
  opacity: 0.7;
}
.nt__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
}
</style>
