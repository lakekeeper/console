<template>
  <div
    :ref="(el) => (paneRef = el)"
    class="builder-page"
    :style="{ height: paneHeight ?? undefined }">
    <div class="d-flex align-center px-4 pt-3" style="flex: none">
      <v-btn icon="mdi-arrow-left" variant="text" size="small" to="/reports" />
      <div class="text-h6 ml-1">{{ editing ? 'Edit report' : 'New report' }}</div>
      <span v-if="warehouseName" class="text-body-2 text-medium-emphasis ml-3">
        {{ [warehouseName, ...(target?.namespace ?? [])].join('.') }}
      </span>
      <v-spacer />
      <v-btn
        v-if="editing && version !== null"
        size="small"
        variant="text"
        prepend-icon="mdi-eye-outline"
        :to="viewUrl">
        View
      </v-btn>
      <v-btn
        v-if="editing"
        size="small"
        variant="text"
        prepend-icon="mdi-file-document-outline"
        :to="objectUrl">
        Details
      </v-btn>
    </div>
    <div class="builder-page__body">
      <div v-if="loading" class="d-flex justify-center pa-8">
        <v-progress-circular indeterminate color="primary" />
      </div>
      <v-alert v-else-if="error" type="warning" variant="tonal" class="ma-4">{{ error }}</v-alert>

      <LakeBINewTarget
        v-else-if="!target"
        title="New report"
        description="A report is pages of charts on semantic models and SQL views. It is stored in the warehouse as a generic table; readers see only the data they may read."
        kind="Report"
        :warehouse-id="wid"
        :warehouse-name="warehouseName"
        icon="mdi-chart-box-plus-outline"
        :list-namespaces="bridge.catalog.listNamespaces"
        @start="(t) => ((newMeta = t.meta), (target = t))" />

      <ReportBuilder
        v-else
        :initial-meta="newMeta"
        :key="editorKey"
        :text="text"
        :name="target.name"
        :version="version"
        :resolver="bridge.resolver"
        :backend="bridge.backend"
        :list-sources="bridge.listSources"
        :save="bridge.saveObject(target.namespace, target.name, 'lakebi-report')"
        :load="bridge.loadObject(target.namespace, target.name)"
        :history="bridge.historyOf(target.namespace, target.name)"
        :read-version="bridge.readVersionOf(target.namespace, target.name)"
        @saved="onSaved" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import LakeBINewTarget from '@/components/LakeBINewTarget.vue';
import { ReportBuilder } from '@lakebi/ui';
import '@lakebi/ui/style.css';
import {
  useFunctions,
  useLakeBIConsole,
  useLakeBIObject,
  LakeBIReadError,
  usePaneHeight,
} from '@lakekeeper/console-components';

// The page ends at the footer, measured from where it sits (no fixed chrome height).
const { paneRef, paneHeight } = usePaneHeight(420);

const NS_SEP = '\x1F';
const route = useRoute();
const router = useRouter();
const functions = useFunctions();
const { readCurrent } = useLakeBIObject();

const wid = computed(() => (route.params as { wid: string }).wid);
const bridgeOpts: Parameters<typeof useLakeBIConsole>[0] = {
  warehouseId: wid.value,
  warehouseName: '',
};
const bridge = useLakeBIConsole(bridgeOpts);

const loading = ref(true);
const error = ref('');
const warehouseName = ref('');
const target = ref<{ namespace: string[]; name: string } | null>(null);
const editing = ref(false);
/** Description and agent context typed in the create form (new objects only). */
const newMeta = ref<{
  description?: string;
  notes?: string;
  aiContext?: { instructions?: string; synonyms?: string[]; examples?: string[] };
}>();
const text = ref('');
const version = ref<number | null>(null);
const editorKey = ref(0);

const viewUrl = computed(() =>
  target.value
    ? `/reports/${wid.value}/${encodeURIComponent(target.value.namespace.join(NS_SEP))}/${encodeURIComponent(target.value.name)}`
    : '',
);
const objectUrl = computed(() =>
  target.value
    ? `/warehouse/${wid.value}/namespace/${encodeURIComponent(target.value.namespace.join(NS_SEP))}/generic-table/${encodeURIComponent(target.value.name)}`
    : '',
);

// Queries this page runs are recorded in LoQE's history under this report.
watch(
  target,
  (t) => {
    if (t)
      bridgeOpts.origin = {
        kind: 'report',
        name: t.name,
        url: `/reports/${wid.value}/report?ns=${encodeURIComponent(t.namespace.join(NS_SEP))}&name=${encodeURIComponent(t.name)}`,
      };
  },
  { immediate: true },
);

function onSaved(r: { version: number }) {
  if (!editing.value && target.value) {
    editing.value = true;
    router.replace({
      query: { ns: target.value.namespace.join(NS_SEP), name: target.value.name },
    });
  }
  version.value = r.version;
}

onMounted(async () => {
  try {
    const wh = await functions.getWarehouse(wid.value, false);
    warehouseName.value = wh.name;
    bridgeOpts.warehouseName = wh.name;
    const q = route.query as { ns?: string; name?: string };
    if (q.ns && q.name) {
      const ns = q.ns.split(NS_SEP);
      target.value = { namespace: ns, name: q.name };
      editing.value = true;
      try {
        const c = await readCurrent(wid.value, q.ns, q.name);
        if (c.format !== 'lakebi-report')
          throw new Error(`“${q.name}” is not a report (format ${c.format}).`);
        text.value = c.text;
        version.value = c.pointer.version;
      } catch (e) {
        // Created but never saved: start empty on top of "no version".
        if (!(e instanceof LakeBIReadError && e.refusal.kind === 'empty')) throw e;
      }
      editorKey.value++;
    }
  } catch (e) {
    error.value = String((e as Error)?.message ?? e);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.builder-page {
  /* Measured from its own top to the footer (usePaneHeight, DESIGN.md); this is the first-frame fallback. */
  height: calc(100vh - 160px);
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.builder-page__body {
  flex: 1;
  min-height: 0;
  padding: 4px 8px 8px;
}
</style>
