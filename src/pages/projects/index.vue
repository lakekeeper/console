<template>
  <div v-if="!visual.isSingleProject" class="px-4 pt-4">
    <h1 class="text-h6 mb-4 d-flex align-center ga-2">
      <v-icon>mdi-home-silo</v-icon>
      Projects
    </h1>
    <!-- No height here: the pane measures its own top edge and ends above the
         footer, which is the only thing that stays right when the heading
         above it wraps or a banner appears. -->
    <ProjectsView />
  </div>
</template>

<script lang="ts" setup>
import { watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { ProjectsView, useVisualStore } from '@lakekeeper/console-components';

const visual = useVisualStore();
const router = useRouter();

// A single-project server has no list to choose from: its one project is the
// page. Watched, not checked once, because `/info` may answer after mount.
watchEffect(() => {
  const defaultId = visual.getServerInfo()['default-project-id'];
  if (visual.isSingleProject && defaultId) router.replace(`/projects/${defaultId}`);
});
</script>
