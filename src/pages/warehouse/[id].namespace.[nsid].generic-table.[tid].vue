<template>
  <!-- Gutters cancel out (row -12px, col +12px), so the tree sits flush against
       the rail as in LoQE; the breadcrumbs keep their indent. -->
  <v-row>
    <v-col>
      <BreadcrumbsFromUrl class="ml-4" />

      <div style="display: flex; height: calc(100vh - 160px); position: relative">
        <v-expand-x-transition>
          <div v-show="!isNavigationCollapsed" style="display: flex; height: 100%">
            <div
              :style="{
                width: leftWidth + 'px',
                minWidth: '200px',
                maxWidth: '800px',
                height: '100%',
                overflowX: 'hidden',
                overflowY: 'auto',
                borderRight: '1px solid rgba(var(--v-theme-on-surface), 0.12)',
              }">
              <WarehousesNavigationTree
                v-if="warehouseName"
                :warehouse-id="params.id"
                :warehouse-name="warehouseName"
                :active-namespace-path="namespacePath"
                @navigate="handleNavigate" />
            </div>

            <div
              @mousedown="startResize"
              style="
                width: 5px;
                cursor: col-resize;
                user-select: none;
                flex-shrink: 0;
                transition: background 0.3s;
              "
              :style="{
                background:
                  dividerHover || isResizing
                    ? 'rgb(var(--v-theme-primary))'
                    : 'rgba(var(--v-theme-on-surface), 0.12)',
              }"
              @mouseenter="dividerHover = true"
              @mouseleave="dividerHover = false"></div>
          </div>
        </v-expand-x-transition>

        <div
          style="
            flex: 1;
            height: 100%;
            min-width: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          ">
          <GenericTableHeader
            :warehouse-id="params.id"
            :namespace-id="params.nsid"
            :table-name="params.tid"
            :entity-label="tableFormat === 'dataset' ? 'dataset' : undefined"
            :generic-table-id="genericTableId" />

          <div v-if="loading" class="d-flex justify-center align-center pa-8">
            <v-progress-circular indeterminate color="primary" :size="48" />
          </div>

          <v-alert
            v-else-if="pageError"
            type="warning"
            variant="tonal"
            class="ma-4"
            style="flex: none">
            The generic table
            <strong>{{ params.tid }}</strong>
            does not exist or you do not have sufficient rights to access it.
          </v-alert>

          <v-tabs v-if="!loading && !pageError" v-model="tab">
            <v-tab v-if="lakebiFormat" value="content">{{ lakebiLabel(lakebiFormat) }}</v-tab>
            <v-tab v-if="lakebiFormat === 'lakebi-report'" value="source">source</v-tab>
            <v-tab value="files">files</v-tab>
            <v-tab value="details">details</v-tab>
            <v-tab v-if="showPermissionsTab" value="permissions">Permissions</v-tab>
            <v-tab v-if="showTasksTab" value="tasks">tasks</v-tab>
            <v-tab v-if="showGrantsTab" value="grants">Grants</v-tab>
          </v-tabs>

          <v-card v-if="!loading && !pageError" style="flex: 1; min-height: 0; overflow: auto">
            <v-tabs-window v-model="tab" class="tab-window" style="height: 100%">
              <v-tabs-window-item value="details">
                <GenericTableOverview
                  v-if="tab === 'details'"
                  :warehouse-id="params.id"
                  :namespace-id="params.nsid"
                  :table-name="params.tid"
                  :generic-table-id="genericTableId"
                  :can-manage-tags="canManageTags"
                  :entity-label="tableFormat === 'dataset' ? 'dataset' : undefined" />
              </v-tabs-window-item>

              <v-tabs-window-item v-if="lakebiFormat" value="content" style="height: 100%">
                <!-- A report shows as the report; its JSON is under "source". -->
                <LakeBIReport
                  v-if="tab === 'content' && lakebiFormat === 'lakebi-report'"
                  :warehouse-id="params.id"
                  :namespace-id="params.nsid"
                  :name="params.tid" />
                <LakeBIObjectPane
                  v-else-if="tab === 'content'"
                  :warehouse-id="params.id"
                  :namespace-id="params.nsid"
                  :table-name="params.tid"
                  :format="lakebiFormat"
                  :open-url="
                    lakebiFormat === 'ossie'
                      ? `/reports/${params.id}/model?ns=${encodeURIComponent(params.nsid)}&name=${encodeURIComponent(params.tid)}`
                      : undefined
                  " />
              </v-tabs-window-item>

              <v-tabs-window-item
                v-if="lakebiFormat === 'lakebi-report'"
                value="source"
                style="height: 100%">
                <LakeBIObjectPane
                  v-if="tab === 'source'"
                  :warehouse-id="params.id"
                  :namespace-id="params.nsid"
                  :table-name="params.tid"
                  :format="lakebiFormat" />
              </v-tabs-window-item>

              <v-tabs-window-item value="files">
                <StorageExplorer
                  v-if="tab === 'files'"
                  :warehouse-id="params.id"
                  :namespace-id="params.nsid"
                  :entity-name="params.tid"
                  entity-type="generic-table"
                  :can-write="tableFormat === 'dataset'" />
              </v-tabs-window-item>

              <v-tabs-window-item v-if="showPermissionsTab" value="permissions">
                <PermissionManager
                  v-if="tab === 'permissions' && genericTableId"
                  :objectId="genericTableId"
                  :relationType="RelationType.GenericTable"
                  :warehouseId="params.id" />
                <div v-else class="text-center pa-8">
                  <v-progress-circular
                    color="primary"
                    indeterminate
                    :size="48"></v-progress-circular>
                  <div class="text-subtitle-1 mt-2">Loading generic table information...</div>
                </div>
              </v-tabs-window-item>

              <v-tabs-window-item v-if="showTasksTab" value="tasks" style="height: 100%">
                <TaskManager
                  v-if="genericTableId"
                  :warehouse-id="params.id"
                  :generic-table-id="genericTableId"
                  entity-type="generic-table" />
                <div v-else class="text-center pa-8">
                  <v-progress-circular
                    color="primary"
                    indeterminate
                    :size="48"></v-progress-circular>
                  <div class="text-subtitle-1 mt-2">Loading generic table information...</div>
                </div>
              </v-tabs-window-item>
              <v-tabs-window-item v-if="showGrantsTab" value="grants">
                <EntityGrantsTab
                  v-if="tab === 'grants' && genericTableId"
                  :resource="{ type: 'generic-table', warehouseId: params.id, genericTableId }"
                  :entity-name="params.tid"
                  :warehouse-name="warehouseName"
                  :namespace-path="params.nsid" />
              </v-tabs-window-item>
            </v-tabs-window>
          </v-card>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
import { onMounted, ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTabDeepLink } from '@/composables/useTabDeepLink';
import LakeBIReport from '@/components/LakeBIReport.vue';
import {
  useFunctions,
  RelationType,
  useGenericTablePermissions,
  useGenericTableAuthorizerPermissions,
  useVisualStore,
  isForbiddenError,
  isNotFoundError,
  EntityGrantsTab,
  useGrantsSupported,
  LakeBIObjectPane,
  isLakeBIFormat,
  lakebiLabel,
} from '@lakekeeper/console-components';

const functions = useFunctions();
const route = useRoute();
const router = useRouter();
const visual = useVisualStore();
const tab = ref('files');
const genericTableId = ref('');
const tableFormat = ref<string | null>(null);
/** LakeBI objects (models, reports, geo layers) open on their content tab. */
const lakebiFormat = computed(() =>
  isLakeBIFormat(tableFormat.value) ? tableFormat.value!.toLowerCase() : null,
);
const lastRequest = ref(0);
const pageError = ref<'forbidden' | 'not-found' | null>(null);
const loading = ref(true);
// Grants are authorizer-agnostic, so this asks the server what it can grant
// rather than keying off the backend name.
const showGrantsTab = useGrantsSupported();
const warehouseName = ref<string | undefined>(undefined);
const leftWidth = ref(300);
const dividerHover = ref(false);
const isResizing = ref(false);
const isNavigationCollapsed = computed({
  get: () => visual.isNavigationCollapsed,
  set: (value: boolean) => {
    visual.isNavigationCollapsed = value;
  },
});

function startResize(e: MouseEvent) {
  isResizing.value = true;
  const startX = e.clientX;
  const startWidth = leftWidth.value;

  function onMouseMove(e: MouseEvent) {
    const delta = e.clientX - startX;
    const newWidth = startWidth + delta;
    leftWidth.value = Math.max(200, Math.min(800, newWidth));
  }

  function onMouseUp() {
    isResizing.value = false;
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';
}

function handleNavigate(item: {
  type: string;
  warehouseId: string;
  namespaceId?: string;
  name: string;
  tab?: string;
}) {
  const namespaceForRoute = item.namespaceId?.split('.').join('\x1F');

  if (item.type === 'warehouse') {
    visual.whId = item.warehouseId;
    router.push(`/warehouse/${item.warehouseId}`);
  } else if (item.type === 'namespace' && namespaceForRoute) {
    const navRoute = `/warehouse/${item.warehouseId}/namespace/${namespaceForRoute}`;
    if (item.tab) {
      router.push({ path: navRoute, query: { tab: item.tab } });
    } else {
      router.push(navRoute);
    }
  } else if (item.type === 'table' && namespaceForRoute) {
    router.push(`/warehouse/${item.warehouseId}/namespace/${namespaceForRoute}/table/${item.name}`);
  } else if (item.type === 'view' && namespaceForRoute) {
    router.push(`/warehouse/${item.warehouseId}/namespace/${namespaceForRoute}/view/${item.name}`);
  } else if (item.type === 'generic-table' && namespaceForRoute) {
    router.push(
      `/warehouse/${item.warehouseId}/namespace/${namespaceForRoute}/generic-table/${item.name}`,
    );
  }
}

const params = computed(() => ({
  id: (route.params as { id: string }).id,
  nsid: (route.params as { nsid: string }).nsid,
  tid: (route.params as { tid: string }).tid,
}));

const namespacePath = computed(() => {
  // eslint-disable-next-line no-control-regex
  return params.value.nsid.replace(/\x1F/g, '.');
});

const warehouseId = computed(() => params.value.id);
const { showTasksTab, canManageTags } = useGenericTablePermissions(genericTableId, warehouseId);
const { showPermissionsTab } = useGenericTableAuthorizerPermissions(genericTableId, warehouseId);

async function loadWarehouseName() {
  const currentId = params.value.id;
  try {
    const warehouse = await functions.getWarehouse(currentId, false);
    if (params.value.id !== currentId) return;
    warehouseName.value = warehouse.name;
  } catch (error: any) {
    if (params.value.id !== currentId) return;
    if (isForbiddenError(error) || isNotFoundError(error)) {
      router.replace('/');
      return;
    }
    warehouseName.value = undefined;
  }
}

async function loadGenericTableMetadata() {
  const { id, nsid, tid } = params.value;
  const requestToken = ++lastRequest.value;
  genericTableId.value = '';
  tableFormat.value = null;
  pageError.value = null;
  loading.value = true;
  try {
    // loadGenericTable returns format/base-location/properties but no id; resolve
    // the id via listGenericTables so PermissionManager/TaskManager get a UUID.
    const gtResponse = await functions.loadGenericTable(id, nsid, tid, false);
    tableFormat.value = gtResponse?.table?.format ?? null;
    if (isLakeBIFormat(tableFormat.value) && !route.query.tab) tab.value = 'content';
    if (requestToken !== lastRequest.value) return;
    const data = await functions.listGenericTables(id, nsid, undefined, false);
    if (requestToken !== lastRequest.value) return;
    const match = (data.identifiers ?? []).find((g: { name: string }) => g.name === tid);
    if (!match?.id) {
      // load succeeded but the listing doesn't surface this name — treat as
      // not-found so the page renders the alert instead of spinning the
      // Permissions / Tasks tabs forever waiting on an id that never arrives.
      pageError.value = 'not-found';
      return;
    }
    genericTableId.value = match.id;
  } catch (error: any) {
    if (requestToken !== lastRequest.value) return;
    if (isForbiddenError(error)) {
      pageError.value = 'forbidden';
      return;
    }
    if (isNotFoundError(error)) {
      pageError.value = 'not-found';
      return;
    }
    genericTableId.value = '';
  } finally {
    if (requestToken === lastRequest.value) {
      loading.value = false;
    }
  }
}

onMounted(() => {
  loadWarehouseName();
  loadGenericTableMetadata();
});

watch(
  () => [params.value.id, params.value.nsid, params.value.tid],
  () => {
    loadWarehouseName();
    loadGenericTableMetadata();
  },
  { immediate: false },
);

watch(
  () => visual.requestedNamespaceTab,
  (newTab) => {
    if (newTab) {
      tab.value = newTab;
      visual.requestedNamespaceTab = null;
    }
  },
  { immediate: true },
);

// These tabs only render once their flag resolves, so a `?tab=` naming one is held
// until then rather than lost to Vuetify's revert.
useTabDeepLink({
  tab,
  tabs: ['content', 'source', 'files', 'details', 'permissions', 'tasks', 'grants'],
  gates: {
    content: () => !!lakebiFormat.value,
    source: () => lakebiFormat.value === 'lakebi-report',
    permissions: () => showPermissionsTab.value,
    tasks: () => showTasksTab.value,
    grants: () => showGrantsTab.value,
  },
  syncUrl: (newTab) => router.replace({ query: { ...route.query, tab: newTab } }),
});
</script>

<style scoped>
/* v-window sets `overflow: hidden`, so a full-height window clips whatever is
   taller than it and the card outside can never scroll it into view. Each pane
   therefore carries its own scroll region — the same bounded-region rule the
   rest of the app shell follows. */
.tab-window :deep(.v-window__container) {
  height: 100%;
}

.tab-window :deep(.v-window-item) {
  height: 100%;
  overflow-y: auto;
}
</style>
