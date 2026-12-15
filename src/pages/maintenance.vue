<template>
  <div class="maintenance-container">
    <PlusTeaser
      title="Automated maintenance for your lakehouse"
      source="maintenance"
      subject="Lakekeeper+ — Maintenance">
      <template #showcase>
        <MaintenanceFlow />
      </template>
    </PlusTeaser>
  </div>
</template>

<script lang="ts" setup>
import PlusTeaser from '@/components/PlusTeaser.vue';
import MaintenanceFlow from '@/components/MaintenanceFlow.vue';
</script>

<style scoped>
.maintenance-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 8px 24px;
  width: 100%;
  max-height: calc(100dvh - var(--v-layout-top, 0px) - var(--v-layout-bottom, 0px));
  overflow-y: auto;
}

@media (max-width: 960px) {
  .maintenance-container {
    padding: 8px 16px;
  }
}
</style>
