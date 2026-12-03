<template>
  <div
    :ref="(el) => (paneRef = el)"
    class="builder-page"
    :style="{ height: paneHeight ?? undefined }">
    <div class="d-flex align-center px-4 pt-3" style="flex: none">
      <v-btn icon="mdi-arrow-left" variant="text" size="small" to="/reports" />
      <div class="text-h6 ml-1">
        {{ editing ? 'Semantic model (Ossie)' : 'New semantic model (Ossie)' }}
      </div>
      <span v-if="warehouseName" class="text-body-2 text-medium-emphasis ml-3">
        {{ [warehouseName, ...(target?.namespace ?? [])].join('.') }}
      </span>
      <v-spacer />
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
        title="New semantic model (Ossie)"
        description="A semantic model describes tables, how they relate and the measures on them. It is written in Apache Ossie, the open semantic model standard, and stored in the warehouse as a generic table next to the data it describes."
        kind="Model"
        :warehouse-id="wid"
        :warehouse-name="warehouseName"
        icon="mdi-graph-outline"
        :list-namespaces="bridge.catalog.listNamespaces"
        @start="(t) => ((newMeta = t.meta), (target = t))" />

      <ModelEditor
        v-else
        :initial-meta="newMeta"
        :key="editorKey"
        :text="text || newMeta?.text"
        :name="target.name"
        :version="version"
        :catalog="bridge.catalog"
        :backend="bridge.backend"
        :save="bridge.saveObject(target.namespace, target.name, 'ossie')"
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
import { rememberRecent } from '@/composables/lakebiRecent';
import { ModelEditor } from '@lakebi/ui';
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
  text?: string;
  description?: string;
  notes?: string;
  aiContext?: { instructions?: string; synonyms?: string[]; examples?: string[] };
}>();
const text = ref('');
const version = ref<number | null>(null);
const editorKey = ref(0);

const objectUrl = computed(() =>
  target.value
    ? `/warehouse/${wid.value}/namespace/${encodeURIComponent(target.value.namespace.join(NS_SEP))}/generic-table/${encodeURIComponent(target.value.name)}`
    : '',
);

// Queries this page runs are recorded in LoQE's history under this model.
watch(
  target,
  (t) => {
    if (t)
      bridgeOpts.origin = {
        kind: 'model',
        name: t.name,
        url: `/reports/${wid.value}/model?ns=${encodeURIComponent(t.namespace.join(NS_SEP))}&name=${encodeURIComponent(t.name)}`,
      };
    if (t && editing.value)
      rememberRecent({
        warehouseId: wid.value,
        namespace: t.namespace.join(NS_SEP),
        name: t.name,
        kind: 'model',
      });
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
        if (c.format !== 'ossie')
          throw new Error(`“${q.name}” is not a semantic model (format ${c.format}).`);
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
