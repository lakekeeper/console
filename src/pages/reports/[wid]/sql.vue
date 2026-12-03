<template>
  <div
    :ref="(el) => (paneRef = el)"
    class="builder-page"
    :style="{ height: paneHeight ?? undefined }">
    <div class="d-flex align-center px-4 pt-3" style="flex: none">
      <v-btn icon="mdi-arrow-left" variant="text" size="small" to="/reports" />
      <div class="text-h6 ml-1">SQL view</div>
      <span v-if="warehouseName" class="text-body-2 text-medium-emphasis ml-3">
        {{ warehouseName }}
      </span>
      <v-spacer />
      <v-btn
        v-if="createdUrl"
        size="small"
        variant="text"
        prepend-icon="mdi-eye-outline"
        :to="createdUrl">
        Open view
      </v-btn>
    </div>
    <div class="builder-page__body">
      <div v-if="loading" class="d-flex justify-center pa-8">
        <v-progress-circular indeterminate color="primary" />
      </div>
      <v-alert v-else-if="error" type="warning" variant="tonal" class="ma-4">{{ error }}</v-alert>
      <SqlViewEditor
        v-else
        :catalog="bridge.catalog"
        :backend="bridge.backend"
        :alias="warehouseName"
        :create-view="bridge.createView"
        :namespace="initialNs"
        @created="onCreated">
        <template #editor="{ value, update, run, editorRef, height }">
          <SqlEditor
            :ref="editorRef"
            :model-value="value"
            placeholder="SELECT … FROM orders JOIN customers USING (customer_id)"
            :fetch-completions="bridge.fetchCompletions"
            :min-height="height"
            class="builder-page__sql"
            @update:model-value="update"
            @run="run" />
        </template>
      </SqlViewEditor>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { SqlViewEditor } from '@lakebi/ui';
import '@lakebi/ui/style.css';
import {
  SqlEditor,
  useFunctions,
  useLakeBIConsole,
  usePaneHeight,
} from '@lakekeeper/console-components';

// The page ends at the footer, measured from where it sits (no fixed chrome height).
const { paneRef, paneHeight } = usePaneHeight(420);

const NS_SEP = '\x1F';
const route = useRoute();
const functions = useFunctions();
const wid = computed(() => (route.params as { wid: string }).wid);
// Runs here are recorded in LoQE's history as SQL view runs.
const bridgeOpts: Parameters<typeof useLakeBIConsole>[0] = {
  warehouseId: wid.value,
  warehouseName: '',
  origin: { kind: 'view', name: 'SQL view builder', url: `/reports/${wid.value}/sql` },
};
const bridge = useLakeBIConsole(bridgeOpts);

const loading = ref(true);
const error = ref('');
const warehouseName = ref('');
const createdUrl = ref('');
const initialNs = computed(() => {
  const ns = (route.query as { ns?: string }).ns;
  return ns ? ns.split(NS_SEP) : undefined;
});

function onCreated(v: { namespace: string[]; name: string }) {
  createdUrl.value = `/warehouse/${wid.value}/namespace/${encodeURIComponent(v.namespace.join(NS_SEP))}/view/${encodeURIComponent(v.name)}`;
}

onMounted(async () => {
  try {
    const wh = await functions.getWarehouse(wid.value, false);
    warehouseName.value = wh.name;
    bridgeOpts.warehouseName = wh.name;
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
.builder-page__sql {
  height: 100%;
}
.builder-page__body {
  flex: 1;
  min-height: 0;
  padding: 4px 8px 8px;
}
</style>
