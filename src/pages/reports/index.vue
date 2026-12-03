<template>
  <div
    :ref="(el) => (paneRef = el)"
    class="hub"
    :style="{ height: paneHeight ?? undefined }"
    data-test="analytics-hub">
    <!-- Filter column (folds by width, DESIGN.md "Folding") -->
    <div class="hub__fold" :class="{ 'hub__fold--out': !filtersOpen }">
      <div class="hub__filters" :inert="!filtersOpen">
        <div class="d-flex align-center px-3 pt-3 pb-2">
          <v-icon size="small" color="secondary" class="mr-2">mdi-filter-variant</v-icon>
          <span class="text-subtitle-2">Filters</span>
          <v-spacer />
          <v-btn
            v-if="filtersSet"
            size="small"
            variant="text"
            class="text-none"
            @click="clearFilters">
            Clear
          </v-btn>
        </div>
        <div class="px-3 pb-2">
          <v-text-field
            v-model="search"
            density="compact"
            variant="outlined"
            hide-details
            clearable
            prepend-inner-icon="mdi-magnify"
            placeholder="Search by name"
            data-test="hub-search" />
        </div>
        <div class="hub__sec">Type</div>
        <div
          v-for="t in TYPES"
          :key="t.value"
          class="hub__row"
          :class="{ 'hub__row--sel': type === t.value }"
          :data-test="`hub-type-${t.value}`"
          @click="type = t.value">
          <v-icon size="18" class="mr-2" :color="type === t.value ? 'primary' : undefined">
            {{ t.icon }}
          </v-icon>
          <span class="hub__label">{{ t.title }}</span>
          <span class="hub__count">{{ countOf(t.value) }}</span>
        </div>
        <div class="hub__sec">Namespaces</div>
        <div class="hub__nslist">
          <div class="hub__row" :class="{ 'hub__row--sel': !nsFilter }" @click="nsFilter = ''">
            <v-icon size="18" class="mr-2">mdi-folder-multiple-outline</v-icon>
            <span class="hub__label">All namespaces</span>
          </div>
          <div
            v-for="n in namespaceCounts"
            :key="n.ns"
            class="hub__row"
            :class="{ 'hub__row--sel': nsFilter === n.ns }"
            @click="nsFilter = n.ns">
            <v-icon size="18" class="mr-2">mdi-folder-outline</v-icon>
            <span class="hub__label" :title="n.ns.split('\x1F').join('.')">
              {{ n.ns.split('\x1F').join('.') }}
            </span>
            <span class="hub__count">{{ n.count }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="hub__content">
      <div class="hub__header">
        <v-btn
          :icon="filtersOpen ? 'mdi-arrow-collapse-left' : 'mdi-arrow-expand-right'"
          size="small"
          variant="text"
          color="secondary"
          :title="filtersOpen ? 'Hide filters' : 'Show filters'"
          @click="filtersOpen = !filtersOpen" />
        <v-icon color="secondary" class="mx-2">mdi-chart-box-multiple-outline</v-icon>
        <div class="text-h6 mr-4">LakeBI</div>
        <v-select
          v-model="warehouseId"
          :items="warehouses"
          item-title="name"
          item-value="id"
          label="Warehouse"
          prepend-inner-icon="mdi-database-outline"
          density="compact"
          variant="outlined"
          hide-details
          class="hub__wh"
          :loading="loadingWarehouses"
          data-test="hub-warehouse" />
        <span
          v-if="!scanning && warehouseId"
          class="text-body-2 text-medium-emphasis ml-4 text-no-wrap">
          {{ summary }}
        </span>
        <v-spacer />
        <v-btn-toggle
          v-model="layout"
          density="compact"
          variant="outlined"
          divided
          mandatory
          class="mr-2">
          <v-btn value="grid" icon="mdi-view-grid-outline" size="small" title="Cards" />
          <v-btn
            value="list"
            icon="mdi-view-list-outline"
            size="small"
            title="List"
            data-test="hub-list" />
        </v-btn-toggle>
        <v-btn
          icon="mdi-refresh"
          size="small"
          variant="text"
          :loading="scanning"
          :disabled="!warehouseId"
          title="Refresh"
          class="mr-2"
          @click="scan" />
        <v-menu location="bottom end">
          <template #activator="{ props: mp }">
            <v-btn
              v-bind="mp"
              variant="flat"
              color="primary"
              prepend-icon="mdi-plus"
              append-icon="mdi-menu-down"
              class="text-none"
              :disabled="!warehouseId"
              data-test="hub-new">
              New
            </v-btn>
          </template>
          <v-list density="compact" min-width="260">
            <v-list-item
              prepend-icon="mdi-chart-box-plus-outline"
              title="Report"
              subtitle="Charts on models and views"
              :to="`/reports/${warehouseId}/report`"
              data-test="new-report" />
            <v-list-item
              prepend-icon="mdi-graph-outline"
              title="Semantic model"
              subtitle="Apache Ossie: tables, relationships, measures"
              :to="`/reports/${warehouseId}/model`"
              data-test="new-model" />
            <v-list-item
              prepend-icon="mdi-database-search-outline"
              title="SQL view"
              subtitle="A saved query, unmanaged"
              :to="`/reports/${warehouseId}/sql`"
              data-test="new-sql-view" />
          </v-list>
        </v-menu>
      </div>

      <div class="hub__scroll">
        <v-alert v-if="warehouseError" type="warning" variant="tonal" class="ma-4">
          {{ warehouseError }}
        </v-alert>
        <v-alert v-else-if="scanError" type="warning" variant="tonal" class="ma-4">
          {{ scanError }}
        </v-alert>
        <template v-else-if="warehouseId">
          <v-progress-linear v-if="scanning" indeterminate height="2" />

          <!-- Recently opened in this warehouse -->
          <section v-if="recent.length && !filtersSet" class="hub__section">
            <div class="hub__h">Recently opened</div>
            <div class="hub__recent">
              <router-link
                v-for="r in recent"
                :key="r.kind + r.namespace + r.name"
                :to="openUrl(r)"
                class="hub__chip"
                @click="remember(r)">
                <v-icon size="18" :color="KIND[r.kind].color">{{ KIND[r.kind].icon }}</v-icon>
                <span class="hub__chipname">{{ r.name }}</span>
                <span class="text-caption text-medium-emphasis">{{ ago(r.at) }}</span>
              </router-link>
            </div>
          </section>

          <!-- Empty states -->
          <div v-if="!scanning && !items.length" class="hub__empty" data-test="hub-empty">
            <v-icon size="56" color="secondary" class="mb-3">mdi-chart-box-plus-outline</v-icon>
            <div class="text-h6 mb-1">Nothing here yet</div>
            <div class="text-body-2 text-medium-emphasis mb-5">
              Start with a semantic model: pick tables, relate them and define measures. Then build
              a report on it.
            </div>
            <div class="d-flex ga-2">
              <v-btn
                variant="flat"
                color="primary"
                prepend-icon="mdi-graph-outline"
                class="text-none"
                :to="`/reports/${warehouseId}/model`">
                New semantic model
              </v-btn>
              <v-btn
                variant="tonal"
                prepend-icon="mdi-database-search-outline"
                class="text-none"
                :to="`/reports/${warehouseId}/sql`">
                New SQL view
              </v-btn>
            </div>
          </div>
          <div v-else-if="!scanning && !shown.length" class="hub__empty">
            <div class="text-body-1 mb-2">Nothing matches these filters.</div>
            <v-btn variant="text" class="text-none" @click="clearFilters">Clear filters</v-btn>
          </div>

          <!-- Cards -->
          <section v-else-if="layout === 'grid'" class="hub__section">
            <div v-for="g in grouped" :key="g.ns" class="mb-5">
              <div class="hub__h">
                <v-icon size="16" class="mr-1">mdi-folder-outline</v-icon>
                {{ g.ns.split('\x1F').join('.') }}
              </div>
              <div class="hub__grid">
                <v-card
                  v-for="o in g.items"
                  :key="o.kind + o.name"
                  variant="outlined"
                  class="hub__card"
                  :class="`hub__card--${o.kind}`"
                  :to="openUrl(o)"
                  :data-test="`hub-item-${o.name}`"
                  @click="remember(o)">
                  <div class="hub__cardtop">
                    <div class="hub__cardicon" :class="`hub__cardicon--${o.kind}`">
                      <v-icon size="22">{{ KIND[o.kind].icon }}</v-icon>
                    </div>
                    <div class="hub__cardtitle">
                      <div class="hub__cardname" :title="o.name">{{ o.name }}</div>
                      <div class="text-caption text-medium-emphasis">{{ KIND[o.kind].label }}</div>
                    </div>
                    <v-menu location="bottom end">
                      <template #activator="{ props: mp }">
                        <v-btn
                          v-bind="mp"
                          icon="mdi-dots-vertical"
                          size="small"
                          variant="text"
                          @click.prevent.stop />
                      </template>
                      <v-list density="compact">
                        <v-list-item
                          prepend-icon="mdi-open-in-app"
                          title="Open"
                          :to="openUrl(o)"
                          @click="remember(o)" />
                        <v-list-item
                          v-if="o.kind !== 'view'"
                          prepend-icon="mdi-pencil-outline"
                          title="Edit"
                          :to="editUrl(o)"
                          @click="remember(o)" />
                        <v-list-item
                          prepend-icon="mdi-file-document-outline"
                          title="Details"
                          :to="objectUrl(o)" />
                        <v-list-item
                          prepend-icon="mdi-link-variant"
                          title="Copy link"
                          @click="copyLink(o)" />
                      </v-list>
                    </v-menu>
                  </div>
                  <div class="hub__cardmeta">
                    <template v-if="details[key(o)]">
                      <span v-if="details[key(o)]!.summary">{{ details[key(o)]!.summary }}</span>
                      <span v-if="details[key(o)]!.version">v{{ details[key(o)]!.version }}</span>
                      <span v-if="details[key(o)]!.savedAt">
                        saved {{ ago(Date.parse(details[key(o)]!.savedAt!)) }}
                      </span>
                      <span v-if="details[key(o)]!.note" class="text-warning">
                        {{ details[key(o)]!.note }}
                      </span>
                    </template>
                    <span v-else class="text-medium-emphasis">…</span>
                  </div>
                </v-card>
              </div>
            </div>
          </section>

          <!-- List -->
          <v-data-table
            v-else
            :headers="headers"
            :items="shown"
            :item-value="(o: Item) => key(o)"
            density="compact"
            hover
            class="hub__table"
            :items-per-page="50"
            @click:row="(_e: Event, r: { item: Item }) => go(r.item)">
            <template #item.name="{ item }">
              <v-icon size="18" class="mr-2" :color="KIND[item.kind].color">
                {{ KIND[item.kind].icon }}
              </v-icon>
              <span class="font-weight-medium">{{ item.name }}</span>
            </template>
            <template #item.kind="{ item }">{{ KIND[item.kind].label }}</template>
            <template #item.ns="{ item }">{{ item.ns.split('\x1F').join('.') }}</template>
            <template #item.summary="{ item }">{{ details[key(item)]?.summary ?? '' }}</template>
            <template #item.version="{ item }">
              {{ details[key(item)]?.version ? `v${details[key(item)]!.version}` : '' }}
            </template>
            <template #item.saved="{ item }">
              {{ details[key(item)]?.savedAt ? ago(Date.parse(details[key(item)]!.savedAt!)) : '' }}
            </template>
            <template #item.actions="{ item }">
              <v-btn
                v-if="item.kind !== 'view'"
                icon="mdi-pencil-outline"
                size="x-small"
                variant="text"
                title="Edit"
                :to="editUrl(item)"
                @click.stop="remember(item)" />
              <v-btn
                icon="mdi-file-document-outline"
                size="x-small"
                variant="text"
                title="Details"
                :to="objectUrl(item)"
                @click.stop />
            </template>
          </v-data-table>

          <div v-if="skipped" class="px-4 pb-4 text-caption text-medium-emphasis">
            {{ skipped }} namespace{{ skipped === 1 ? ' is' : 's are' }} not visible to you and
            {{ skipped === 1 ? 'was' : 'were' }} skipped.
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  useFunctions,
  useVisualStore,
  useLakeBIObject,
  isForbiddenError,
  isLakeBIFormat,
  usePaneHeight,
} from '@lakekeeper/console-components';
import { recentItems, rememberRecent, type RecentItem } from '@/composables/lakebiRecent';

const { paneRef, paneHeight } = usePaneHeight(420);
const route = useRoute();
const router = useRouter();
const functions = useFunctions();
const visual = useVisualStore();
const { readCurrent } = useLakeBIObject();

type Kind = 'report' | 'model' | 'view';
interface Item {
  kind: Kind;
  name: string;
  /** Namespace path joined with \x1F. */
  ns: string;
}
const KIND: Record<Kind, { label: string; icon: string; color: string }> = {
  report: { label: 'Report', icon: 'mdi-chart-box-outline', color: 'primary' },
  model: { label: 'Semantic model (Ossie)', icon: 'mdi-graph-outline', color: 'secondary' },
  view: { label: 'SQL view', icon: 'mdi-database-search-outline', color: 'warning' },
};
const TYPES: Array<{ value: '' | Kind; title: string; icon: string }> = [
  { value: '', title: 'Everything', icon: 'mdi-view-grid-outline' },
  { value: 'report', title: 'Reports', icon: KIND.report.icon },
  { value: 'model', title: 'Semantic models (Ossie)', icon: KIND.model.icon },
  { value: 'view', title: 'SQL views', icon: KIND.view.icon },
];
const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Type', key: 'kind', sortable: true },
  { title: 'Namespace', key: 'ns', sortable: true },
  { title: 'Contents', key: 'summary', sortable: false },
  { title: 'Version', key: 'version', sortable: false },
  { title: 'Saved', key: 'saved', sortable: false },
  { title: '', key: 'actions', sortable: false, align: 'end' as const },
];

// ---- view state (survives reloads; type also from ?type=) ----
const PREF = 'lakebi.hub';
const pref = (() => {
  try {
    return JSON.parse(localStorage.getItem(PREF) ?? '{}') as {
      layout?: 'grid' | 'list';
      filtersOpen?: boolean;
    };
  } catch {
    return {};
  }
})();
const layout = ref<'grid' | 'list'>(pref.layout ?? 'grid');
const filtersOpen = ref(pref.filtersOpen ?? true);
watch([layout, filtersOpen], () => {
  try {
    localStorage.setItem(
      PREF,
      JSON.stringify({ layout: layout.value, filtersOpen: filtersOpen.value }),
    );
  } catch {
    // not remembered
  }
});
const qType = String(route.query.type ?? '');
const type = ref<'' | Kind>(['report', 'model', 'view'].includes(qType) ? (qType as Kind) : '');
watch(type, (t) => {
  const q = { ...route.query };
  if (t) q.type = t;
  else delete q.type;
  void router.replace({ query: q });
});
watch(
  () => route.query.type,
  (t) => {
    const v = String(t ?? '');
    type.value = ['report', 'model', 'view'].includes(v) ? (v as Kind) : '';
  },
);
const search = ref('');
const nsFilter = ref('');
const filtersSet = computed(() => !!type.value || !!search.value || !!nsFilter.value);
function clearFilters() {
  type.value = '';
  search.value = '';
  nsFilter.value = '';
}

// ---- warehouses ----
const warehouses = ref<Array<{ id: string; name: string }>>([]);
const warehouseId = ref<string | null>(null);
const loadingWarehouses = ref(false);
const warehouseError = ref('');
async function loadWarehouses() {
  loadingWarehouses.value = true;
  warehouseError.value = '';
  try {
    const res = await functions.listWarehouses(false);
    warehouses.value = (res.warehouses ?? []).map((w: any) => ({ id: w.id, name: w.name }));
    const remembered = visual.whId && warehouses.value.find((w) => w.id === visual.whId);
    warehouseId.value = remembered ? remembered.id : (warehouses.value[0]?.id ?? null);
    if (!warehouses.value.length) warehouseError.value = 'No warehouses are visible to you.';
  } catch (e) {
    warehouseError.value = isForbiddenError(e)
      ? 'The warehouses of this project are not visible to you.'
      : `Could not list warehouses: ${(e as Error)?.message ?? e}`;
  } finally {
    loadingWarehouses.value = false;
  }
}

// ---- scan ----
const items = ref<Item[]>([]);
const scanning = ref(false);
const scanError = ref('');
const skipped = ref(0);
const MAX_NAMESPACES = 500;
let scanSeq = 0;
async function scan() {
  const wh = warehouseId.value;
  if (!wh) return;
  const id = ++scanSeq;
  scanning.value = true;
  scanError.value = '';
  skipped.value = 0;
  const found: Item[] = [];
  try {
    const queue: Array<string | undefined> = [undefined];
    let seen = 0;
    while (queue.length && seen < MAX_NAMESPACES) {
      const parent = queue.shift();
      let token: string | undefined;
      do {
        let page;
        try {
          page = await functions.listNamespaces(wh, parent, token, false);
        } catch (e) {
          if (parent === undefined) throw e;
          if (isForbiddenError(e)) skipped.value++;
          break;
        }
        await Promise.all(
          (page.namespaces as string[][]).map(async (n) => {
            const ns = n.join('\x1F');
            seen++;
            queue.push(ns);
            const [g, v] = await Promise.allSettled([
              functions.listGenericTables(wh, ns, undefined, false),
              functions.listViewsWithUuids(wh, ns, undefined, false),
            ]);
            if (g.status === 'fulfilled')
              for (const t of g.value.identifiers ?? []) {
                const f = String(t.format ?? '').toLowerCase();
                if (isLakeBIFormat(f) && f !== 'lakebi-geo')
                  found.push({ kind: f === 'ossie' ? 'model' : 'report', name: t.name, ns });
              }
            else if (isForbiddenError(g.reason)) skipped.value++;
            if (v.status === 'fulfilled')
              for (const t of v.value.identifiers ?? [])
                found.push({ kind: 'view', name: t.name, ns });
          }),
        );
        token = page['next-page-token'] as string | undefined;
      } while (token);
    }
    if (id === scanSeq)
      items.value = found.sort((a, b) => a.ns.localeCompare(b.ns) || a.name.localeCompare(b.name));
  } catch (e) {
    if (id === scanSeq) {
      items.value = [];
      scanError.value = isForbiddenError(e)
        ? 'The namespaces of this warehouse are not visible to you.'
        : `Could not list namespaces: ${(e as Error)?.message ?? e}`;
    }
  } finally {
    if (id === scanSeq) scanning.value = false;
  }
}

// ---- filtering ----
const countOf = (t: '' | Kind) =>
  t ? items.value.filter((o) => o.kind === t).length : items.value.length;
const namespaceCounts = computed(() => {
  const m = new Map<string, number>();
  for (const o of items.value)
    if (!type.value || o.kind === type.value) m.set(o.ns, (m.get(o.ns) ?? 0) + 1);
  return [...m].map(([ns, count]) => ({ ns, count }));
});
const shown = computed(() => {
  const q = (search.value ?? '').toLowerCase();
  return items.value.filter(
    (o) =>
      (!type.value || o.kind === type.value) &&
      (!nsFilter.value || o.ns === nsFilter.value) &&
      (!q || o.name.toLowerCase().includes(q)),
  );
});
const grouped = computed(() => {
  const m = new Map<string, Item[]>();
  for (const o of shown.value) {
    if (!m.has(o.ns)) m.set(o.ns, []);
    m.get(o.ns)!.push(o);
  }
  return [...m].map(([ns, list]) => ({ ns, items: list }));
});
const summary = computed(() => {
  const n = (k: Kind, one: string, many: string) => {
    const c = countOf(k);
    return `${c} ${c === 1 ? one : many}`;
  };
  return `${n('report', 'report', 'reports')} · ${n('model', 'model', 'models')} · ${n('view', 'SQL view', 'SQL views')}`;
});

// ---- details: version, saved, contents (lazily, a few at a time) ----
const key = (o: Item | RecentItem) =>
  `${'kind' in o ? o.kind : ''}|${'ns' in o ? o.ns : o.namespace}|${o.name}`;
const details = reactive<
  Record<
    string,
    { version?: number; savedAt?: string; summary?: string; note?: string } | undefined
  >
>({});
let detailSeq = 0;
watch(
  shown,
  async (list) => {
    const id = ++detailSeq;
    const wh = warehouseId.value;
    const todo = list.filter((o) => o.kind !== 'view' && !details[key(o)]).slice(0, 60);
    for (const o of list) if (o.kind === 'view' && !details[key(o)]) details[key(o)] = {};
    const core = await import('@lakebi/core');
    let i = 0;
    const worker = async () => {
      while (i < todo.length && id === detailSeq) {
        const o = todo[i++];
        try {
          const c = await readCurrent(wh!, o.ns, o.name);
          const p = c.pointer as { version: number; saved_at?: string };
          let summary = '';
          if (o.kind === 'report') {
            const r = JSON.parse(c.text) as { pages?: Array<{ visuals?: unknown[] }> };
            const v = (r.pages ?? []).reduce((a, pg) => a + (pg.visuals?.length ?? 0), 0);
            summary = `${r.pages?.length ?? 0} page${r.pages?.length === 1 ? '' : 's'} · ${v} visual${v === 1 ? '' : 's'}`;
          } else {
            const m = (await core.validateOssie(c.text)).model as
              { datasets?: Array<{ metrics?: unknown[] }>; metrics?: unknown[] } | undefined;
            const t = m?.datasets?.length ?? 0;
            const ms =
              (m?.metrics?.length ?? 0) +
              (m?.datasets ?? []).reduce((a, d) => a + (d.metrics?.length ?? 0), 0);
            summary = `${t} table${t === 1 ? '' : 's'} · ${ms} measure${ms === 1 ? '' : 's'}`;
          }
          details[key(o)] = { version: p.version, savedAt: p.saved_at, summary };
        } catch (e) {
          const kind = (e as { refusal?: { kind: string } })?.refusal?.kind;
          details[key(o)] = {
            note:
              kind === 'empty'
                ? 'not saved yet'
                : kind === 'not-visible' || kind === 'no-credentials'
                  ? 'content not visible to you'
                  : 'could not read',
          };
        }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  },
  { immediate: true },
);

// ---- links ----
const enc = encodeURIComponent;
function openUrl(o: Item | RecentItem) {
  const ns = 'ns' in o ? o.ns : o.namespace;
  const wh = 'warehouseId' in o ? o.warehouseId : warehouseId.value;
  if (o.kind === 'report') return `/reports/${wh}/${enc(ns)}/${enc(o.name)}`;
  if (o.kind === 'model') return `/reports/${wh}/model?ns=${enc(ns)}&name=${enc(o.name)}`;
  return `/warehouse/${wh}/namespace/${ns}/view/${enc(o.name)}`;
}
const editUrl = (o: Item) =>
  o.kind === 'report'
    ? `/reports/${warehouseId.value}/report?ns=${enc(o.ns)}&name=${enc(o.name)}`
    : openUrl(o);
const objectUrl = (o: Item) =>
  o.kind === 'view'
    ? openUrl(o)
    : `/warehouse/${warehouseId.value}/namespace/${o.ns}/generic-table/${enc(o.name)}?tab=${o.kind === 'report' ? 'source' : 'content'}`;
function go(o: Item) {
  remember(o);
  void router.push(openUrl(o));
}
function copyLink(o: Item) {
  const base = router.resolve(openUrl(o)).href;
  void navigator.clipboard?.writeText(new URL(base, window.location.origin).toString());
}

// ---- recent ----
const recentTick = ref(0);
function remember(o: Item | RecentItem) {
  rememberRecent({
    warehouseId: 'warehouseId' in o ? o.warehouseId : warehouseId.value!,
    namespace: 'ns' in o ? o.ns : o.namespace,
    name: o.name,
    kind: o.kind,
  });
  recentTick.value++;
}
const recent = computed(
  () => (
    recentTick.value,
    recentItems()
      .filter((r) => r.warehouseId === warehouseId.value)
      .slice(0, 8)
  ),
);
function ago(t: number) {
  const m = Math.round((Date.now() - t) / 60000);
  if (!Number.isFinite(m)) return '';
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
}

// ---- deep links from the nav: ?new=report|model|view ----
watch(
  () => [route.query.new, warehouseId.value] as const,
  ([n, wh]) => {
    if (!wh || !n) return;
    const path = n === 'report' ? 'report' : n === 'model' ? 'model' : n === 'view' ? 'sql' : '';
    if (path) void router.replace(`/reports/${wh}/${path}`);
  },
  { immediate: true },
);

watch(warehouseId, (id) => {
  if (id) visual.whId = id;
  items.value = [];
  nsFilter.value = '';
  void scan();
});
onMounted(loadWarehouses);
</script>

<style scoped>
.hub {
  display: flex;
  min-height: 0;
  height: calc(100vh - 160px);
  margin: 8px 12px 0;
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
  overflow: hidden;
  background: rgb(var(--v-theme-surface));
}
.hub__fold {
  width: 260px;
  flex: none;
  overflow: hidden;
  transition: width 0.2s ease;
  border-right: 1px solid rgba(var(--v-border-color), 0.12);
}
.hub__fold--out {
  width: 0;
  border-right: none;
}
@media (prefers-reduced-motion: reduce) {
  .hub__fold {
    transition: none;
  }
}
.hub__filters {
  width: 260px;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.hub__sec {
  padding: 12px 16px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
.hub__nslist {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 8px;
}
.hub__row {
  display: flex;
  align-items: center;
  height: 32px;
  margin: 0 8px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 13.5px;
  cursor: pointer;
  user-select: none;
}
.hub__row:hover {
  background: rgba(var(--v-theme-on-surface), 0.05);
}
.hub__row--sel {
  background: rgba(var(--v-theme-primary), 0.12) !important;
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
}
.hub__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hub__count {
  font-size: 11.5px;
  padding: 0 7px;
  border-radius: 9px;
  background: rgba(var(--v-theme-on-surface), 0.07);
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.hub__content {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.hub__header {
  display: flex;
  align-items: center;
  min-height: 60px;
  padding: 0 12px 0 6px;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.12);
  flex: none;
}
.hub__wh {
  max-width: 280px;
}
.hub__scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}
.hub__section {
  padding: 16px 20px 4px;
}
.hub__h {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
.hub__recent {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.hub__chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid rgba(var(--v-border-color), 0.18);
  border-radius: 18px;
  text-decoration: none;
  color: inherit;
  font-size: 13px;
  background: rgb(var(--v-theme-surface));
}
.hub__chip:hover {
  border-color: rgb(var(--v-theme-primary));
}
.hub__chipname {
  font-weight: 500;
}
.hub__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}
.hub__card {
  border-radius: 10px !important;
  border-color: rgba(var(--v-border-color), 0.18) !important;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
  overflow: hidden;
}
.hub__card:hover {
  border-color: rgb(var(--v-theme-primary)) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}
.hub__cardtop {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 8px 8px 14px;
}
.hub__cardicon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 10px;
}
.hub__cardicon--report {
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
}
.hub__cardicon--model {
  background: rgba(var(--v-theme-secondary), 0.14);
  color: rgb(var(--v-theme-secondary));
}
.hub__cardicon--view {
  background: rgba(var(--v-theme-warning), 0.14);
  color: rgb(var(--v-theme-warning));
}
.hub__cardtitle {
  flex: 1;
  min-width: 0;
}
.hub__cardname {
  font-size: 15px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hub__cardmeta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 0 14px 14px 66px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.65);
}
.hub__table {
  margin: 12px 16px;
}
.hub__table :deep(tbody tr) {
  cursor: pointer;
}
.hub__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 64px 24px;
}
</style>
