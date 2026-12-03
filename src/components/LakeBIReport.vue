<template>
  <div class="lb-report" data-test="lakebi-report">
    <div class="lb-report__bar">
      <v-chip v-if="version !== null" size="small" variant="tonal" prepend-icon="mdi-history">
        version {{ version }}
      </v-chip>
      <span v-if="report?.description" class="text-body-2 text-medium-emphasis ml-3 text-truncate">
        {{ report.description }}
      </span>
      <v-spacer />
      <v-btn
        size="small"
        variant="tonal"
        prepend-icon="mdi-pencil-outline"
        :to="editUrl"
        data-test="edit-report"
        class="mr-2">
        Edit
      </v-btn>
      <v-btn
        v-if="!fullPage"
        size="small"
        variant="text"
        prepend-icon="mdi-arrow-expand"
        :to="viewUrl"
        data-test="open-report">
        Full page
      </v-btn>
      <v-btn
        size="small"
        variant="text"
        icon="mdi-refresh"
        title="Reload"
        :loading="loading"
        @click="load" />
    </div>
    <div class="lb-report__body">
      <div v-if="loading && !report" class="d-flex justify-center pa-8">
        <v-progress-circular indeterminate color="primary" />
      </div>
      <v-alert
        v-else-if="error"
        :type="errorKind === 'empty' ? 'info' : 'warning'"
        variant="tonal"
        class="ma-4"
        data-test="report-error">
        {{ error }}
        <template v-if="errorKind === 'empty'" #append>
          <v-btn size="small" variant="text" :to="editUrl">Build it</v-btn>
        </template>
      </v-alert>
      <ReportViewer
        v-else-if="report && ready"
        :key="viewerKey"
        :report="report"
        :resolver="bridge.resolver"
        :backend="bridge.backend" />
    </div>
  </div>
</template>

<script setup lang="ts">
// A LakeBI report rendered in the console: on its object page and on /reports.
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import { ReportViewer, type Report } from '@lakebi/ui';
import { rememberRecent } from '@/composables/lakebiRecent';
import '@lakebi/ui/style.css';
import {
  useFunctions,
  useLakeBIConsole,
  useLakeBIObject,
  LakeBIReadError,
} from '@lakekeeper/console-components';

const props = defineProps<{
  warehouseId: string;
  /** Namespace path joined with \x1F (as in console routes). */
  namespaceId: string;
  name: string;
  /** Already on the full report page: no "Full page" button. */
  fullPage?: boolean;
}>();
const emit = defineEmits<{ loaded: [r: Report] }>();

const functions = useFunctions();
const { readCurrent } = useLakeBIObject();
// useLoQE (inside the bridge) must be called in setup; the warehouse name is filled in once known.
// Report queries are recorded in LoQE's history under this report.
const bridgeOpts: Parameters<typeof useLakeBIConsole>[0] = {
  warehouseId: props.warehouseId,
  warehouseName: '',
  origin: {
    kind: 'report',
    name: props.name,
    url: `/reports/${props.warehouseId}/${encodeURIComponent(props.namespaceId)}/${encodeURIComponent(props.name)}`,
  },
};
const bridge = useLakeBIConsole(bridgeOpts);

const loading = ref(false);
const ready = ref(false);
const error = ref('');
const errorKind = ref('');
const report = shallowRef<Report | null>(null);
const version = ref<number | null>(null);
const viewerKey = ref(0);

const q = computed(
  () => `ns=${encodeURIComponent(props.namespaceId)}&name=${encodeURIComponent(props.name)}`,
);
const editUrl = computed(() => `/reports/${props.warehouseId}/report?${q.value}`);
const viewUrl = computed(
  () =>
    `/reports/${props.warehouseId}/${encodeURIComponent(props.namespaceId)}/${encodeURIComponent(props.name)}`,
);

async function load() {
  loading.value = true;
  error.value = '';
  errorKind.value = '';
  try {
    if (!bridgeOpts.warehouseName) {
      const wh = await functions.getWarehouse(props.warehouseId, false);
      bridgeOpts.warehouseName = wh.name;
    }
    ready.value = true;
    const c = await readCurrent(props.warehouseId, props.namespaceId, props.name);
    if (c.format !== 'lakebi-report')
      throw new Error(`“${props.name}” is not a report (format ${c.format}).`);
    const core = await import('@lakebi/core');
    const v = await core.validateReport(c.text);
    if (!v.report)
      throw new Error(`This report is invalid: ${v.diagnostics.map((d) => d.message).join('; ')}`);
    report.value = v.report as unknown as Report;
    if (bridgeOpts.origin) bridgeOpts.origin.name = report.value.name || props.name;
    rememberRecent({
      warehouseId: props.warehouseId,
      namespace: props.namespaceId,
      name: props.name,
      kind: 'report',
    });
    version.value = c.pointer.version;
    viewerKey.value++;
    emit('loaded', report.value);
  } catch (e) {
    report.value = null;
    if (e instanceof LakeBIReadError) {
      error.value =
        e.refusal.kind === 'empty' ? 'This report has no saved version yet.' : e.message;
      errorKind.value = e.refusal.kind;
    } else {
      error.value = String((e as Error)?.message ?? e);
    }
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(() => [props.warehouseId, props.namespaceId, props.name], load);
</script>

<style scoped>
.lb-report {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.lb-report__bar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  flex: none;
}
.lb-report__bar .v-btn {
  text-transform: none;
  letter-spacing: 0;
}
.lb-report__body {
  flex: 1;
  min-height: 0;
  padding: 0 12px 12px;
}
</style>
