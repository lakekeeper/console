<template>
  <div
    :ref="(el) => (paneRef = el)"
    class="report-page"
    :style="{ height: paneHeight ?? undefined }">
    <div class="d-flex align-center px-4 pt-3" style="flex: none">
      <v-btn icon="mdi-arrow-left" variant="text" size="small" to="/reports" />
      <div class="text-h6 ml-1">{{ title }}</div>
      <span class="text-body-2 text-medium-emphasis ml-3">
        {{ params.nsid.split('\x1F').join('.') }}
      </span>
      <v-spacer />
      <v-btn size="small" variant="text" prepend-icon="mdi-file-document-outline" :to="objectUrl">
        Details
      </v-btn>
    </div>
    <div class="report-page__body">
      <LakeBIReport
        :key="`${params.wid}/${params.nsid}/${params.name}`"
        :warehouse-id="params.wid"
        :namespace-id="params.nsid"
        :name="params.name"
        full-page
        @loaded="(r) => (title = r.name)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePaneHeight } from '@lakekeeper/console-components';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import LakeBIReport from '@/components/LakeBIReport.vue';

// The page ends at the footer, measured from where it sits (no fixed chrome height).
const { paneRef, paneHeight } = usePaneHeight(420);

const route = useRoute();
const params = computed(() => {
  const p = route.params as { wid: string; nsid: string; name: string };
  return { wid: p.wid, nsid: decodeURIComponent(p.nsid), name: decodeURIComponent(p.name) };
});
const title = ref(params.value.name);
const objectUrl = computed(
  () =>
    `/warehouse/${params.value.wid}/namespace/${params.value.nsid}/generic-table/${encodeURIComponent(params.value.name)}?tab=source`,
);
</script>

<style scoped>
.report-page {
  /* Measured from its own top to the footer (usePaneHeight, DESIGN.md); this is the first-frame fallback. */
  height: calc(100vh - 160px);
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.report-page__body {
  flex: 1;
  min-height: 0;
  padding: 4px 4px 8px;
}
</style>
