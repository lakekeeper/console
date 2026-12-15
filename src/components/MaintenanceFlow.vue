<!--
  MaintenanceFlow — why streaming Iceberg tables need maintenance, and what
  Lakekeeper+ does about it. One loop, one table:

    1. write    a streaming writer (Spark / Flink, alternating per loop) commits
                every few seconds. Each commit adds small data files and one
                snapshot. One commit fails and leaves orphan files behind
                (written, but no snapshot points at them).
    2. slow     files and snapshots have piled up; the "metadata to read" meter
                is high. That is what makes query planning slow.
    3. compact  small files merge into a few large ones.
    4. expire   snapshots outside retention are expired (the last 3 are kept).
    5. orphans  orphan files are deleted.
    6. healthy  the table is back to a few files and snapshots; the loop restarts.

  Accuracy rules:
    - No sizes, seconds or percentages: the counts are illustrative tile counts,
      not a benchmark. The meter is relative, without units.
    - Data volume is conserved: the large files fill the same area the small ones did.
    - TODO(viktor): confirm the three tasks (compaction, snapshot expiry, orphan
      file removal) match what Lakekeeper+ maintenance ships, and whether it
      should also mention manifest rewrites.

  Motion rules (same as HeroAccessFlow): every word is always in the DOM;
  a pause button (WCAG 2.2.2); no aria-live; prefers-reduced-motion and
  prerender show a static summary of the end state.
-->
<template>
  <div class="mf" :class="{ 'is-static': isStatic }">
    <div class="mf-stage">
      <!-- writer -->
      <div class="mf-writer" :class="{ on: phase === 'write' }">
        <div class="mf-k">Streaming writer</div>
        <div class="mf-name">
          <v-icon size="18" class="mr-1">mdi-lightning-bolt-outline</v-icon>
          {{ writer }}
        </div>
        <div class="mf-sub">commits every few seconds</div>
      </div>

      <!-- commit pipe -->
      <div class="mf-pipe" aria-hidden="true">
        <span class="mf-pipe-line" />
        <span
          v-if="running && phase === 'write' && commitIdx > 0"
          :key="commitIdx"
          class="mf-pkt"
          :class="{ fail: lastCommit?.failed }" />
        <span class="mf-pipe-lbl">commit</span>
      </div>

      <!-- table -->
      <div class="mf-table">
        <div class="mf-table-h">
          <v-icon size="18" color="primary" class="mr-1">mdi-table</v-icon>
          <span class="mf-mono">sales.events</span>
          <span class="mf-table-k">Iceberg table</span>
        </div>

        <div class="mf-sec">
          <span>Data files</span>
          <span class="mf-count" :class="{ warn: messy }">{{ fileCount }}</span>
        </div>
        <div class="mf-files">
          <template v-if="!compacted">
            <span
              v-for="t in tiles"
              :key="t.id"
              class="mf-tile"
              :class="{
                orphan: t.orphan,
                merging: phase === 'compact' && !t.orphan,
              }" />
          </template>
          <template v-else>
            <span v-for="n in BIG_FILES" :key="'big' + n" class="mf-big">compacted file</span>
            <template v-if="!orphansGone">
              <span
                v-for="t in orphanTiles"
                :key="t.id"
                class="mf-tile orphan"
                :class="{ leaving: phase === 'orphans' }" />
            </template>
          </template>
        </div>
        <div class="mf-legend">
          <span>
            <i class="mf-sw" />
            small file
          </span>
          <span>
            <i class="mf-sw orphan" />
            orphan file (failed commit)
          </span>
        </div>

        <div class="mf-sec">
          <span>Snapshots</span>
          <span class="mf-count" :class="{ warn: messy }">{{ snapCount }}</span>
        </div>
        <div class="mf-snaps">
          <span
            v-for="(s, i) in visibleSnaps"
            :key="s"
            class="mf-snap"
            :class="{ leaving: phase === 'expire' && i < visibleSnaps.length - RETAIN }" />
        </div>
      </div>
    </div>

    <!-- what the mess costs: three relative meters, no units (see accuracy rules) -->
    <div class="mf-impact">
      <div v-for="m in meters" :key="m.id" class="mf-m">
        <div class="mf-m-h">
          <v-icon size="18" class="mr-1">
            {{ m.icon }}
          </v-icon>
          <span class="mf-m-t">{{ m.title }}</span>
          <span class="mf-m-v" :class="{ warn: m.value > 0.6 }">{{ m.word }}</span>
        </div>
        <div class="mf-meter">
          <span
            class="mf-meter-fill"
            :class="{ warn: m.value > 0.6 }"
            :style="{ width: m.value * 100 + '%' }" />
        </div>
        <div class="mf-m-d">
          {{ m.desc }}
        </div>
      </div>
    </div>

    <!-- maintenance -->
    <div class="mf-maint" :class="{ on: inMaint }">
      <div class="mf-maint-h">
        <img :src="plusLogo" alt="Lakekeeper+" class="mf-logo" />
        <span class="mf-maint-t">Table maintenance · automatic</span>
      </div>
      <ol class="mf-tasks">
        <li v-for="t in TASKS" :key="t.id" :class="taskState(t.id)">
          <span class="mf-task-n">
            <v-icon v-if="taskState(t.id) === 'done'" size="14">mdi-check</v-icon>
            <template v-else>{{ t.n }}</template>
          </span>
          <span>
            <strong>{{ t.title }}</strong>
            <span class="mf-task-d">{{ t.desc }}</span>
          </span>
        </li>
      </ol>
    </div>

    <div class="mf-foot">
      <p class="mf-status">
        {{ status }}
      </p>
      <button
        v-if="!reduced"
        type="button"
        class="mf-pause"
        :aria-label="running ? 'Pause animation' : 'Play animation'"
        @click="togglePause">
        <v-icon size="16">
          {{ running ? 'mdi-pause' : 'mdi-play' }}
        </v-icon>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import lakekeeperPlus from '@/assets/lakekeeper-lockup-plus.svg';
import lakekeeperPlusWhite from '@/assets/lakekeeper-lockup-plus-white.svg';

const theme = useTheme();
const plusLogo = computed(() =>
  theme.global.current.value.dark ? lakekeeperPlusWhite : lakekeeperPlus,
);

type Phase = 'write' | 'slow' | 'compact' | 'expire' | 'orphans' | 'healthy';

// Files per commit. The `failed` commit writes files but never creates a
// snapshot, so its files become orphans. Totals: 20 snapshots, 45 + 3 tiles.
const COMMITS: { files: number; failed?: boolean }[] = [
  ...[2, 3, 2, 2, 3, 2, 2, 2, 3, 2, 2].map((files) => ({ files })),
  { files: 3, failed: true },
  ...[2, 3, 2, 2, 2, 2, 2, 2, 3].map((files) => ({ files })),
];
const BIG_FILES = 3;
const RETAIN = 3;
const MAX_META = 45 + 3 + 20 * 2;
const WRITERS = ['Spark Structured Streaming', 'Apache Flink'];

const TASKS = [
  { id: 'compact', n: 1, title: 'Compact small files', desc: 'merges them into a few large files' },
  {
    id: 'expire',
    n: 2,
    title: 'Expire old snapshots',
    desc: `keeps the last ${RETAIN}, drops the rest`,
  },
  {
    id: 'orphans',
    n: 3,
    title: 'Remove orphan files',
    desc: 'deletes files no snapshot references',
  },
] as const;

const PHASE_MS: Record<Exclude<Phase, 'write'>, number> = {
  slow: 2200,
  compact: 2400,
  expire: 2000,
  orphans: 1700,
  healthy: 3800,
};
const COMMIT_MS = 380;
const MERGE_MS = 1000; // within compact: tiles shrink, then large files appear

const phase = ref<Phase>('healthy');
const commitIdx = ref(COMMITS.length);
const compacted = ref(true);
const expired = ref(true);
const orphansGone = ref(true);
const loop = ref(0);
const running = ref(false);
const reduced = ref(false);
const isStatic = ref(true);
let timer: ReturnType<typeof setTimeout> | undefined;

const writer = computed(() => WRITERS[loop.value % WRITERS.length]);
const applied = computed(() => COMMITS.slice(0, commitIdx.value));
const lastCommit = computed(() => applied.value[applied.value.length - 1]);

const tiles = computed(() => {
  const out: { id: string; orphan: boolean }[] = [];
  applied.value.forEach((c, ci) => {
    for (let f = 0; f < c.files; f++) out.push({ id: `${ci}-${f}`, orphan: !!c.failed });
  });
  return out;
});
const orphanTiles = computed(() => tiles.value.filter((t) => t.orphan));
const totalSnaps = computed(() => applied.value.filter((c) => !c.failed).length);
// Snapshot keys stay stable (s1, s2 …), so expiring ones fade out in place.
const visibleSnaps = computed(() => {
  const all = Array.from({ length: totalSnaps.value }, (_, i) => `s${i + 1}`);
  return expired.value ? all.slice(-RETAIN) : all;
});

const fileCount = computed(() => {
  if (!compacted.value) return tiles.value.length;
  return BIG_FILES + (orphansGone.value ? 0 : orphanTiles.value.length);
});
const snapCount = computed(() => visibleSnaps.value.length);
const meter = computed(() => Math.max(0.04, (fileCount.value + snapCount.value * 2) / MAX_META));
const messy = computed(() => meter.value > 0.6);

// Storage, in small-file units. After compaction the large files hold the same
// 45 units, but the old small files stay on disk until the snapshots that
// reference them expire, so storage briefly doubles. Expiry frees them;
// orphan removal frees the rest.
const smallValid = computed(() => tiles.value.filter((t) => !t.orphan).length);
const storage = computed(() => {
  const big = compacted.value ? 45 : 0;
  const small = compacted.value && expired.value ? 0 : smallValid.value;
  const orphans = orphansGone.value ? 0 : orphanTiles.value.length;
  return (big + small + orphans) / (45 * 2 + 3);
});
const requests = computed(() => Math.max(0.04, fileCount.value / 48));

const meters = computed(() => [
  {
    id: 'query',
    icon: 'mdi-speedometer',
    title: 'Query time',
    value: meter.value,
    word: meter.value > 0.6 ? 'slow' : meter.value > 0.3 ? 'slowing' : 'fast',
    desc: 'Planning reads every manifest and snapshot before a row is scanned.',
  },
  {
    id: 'requests',
    icon: 'mdi-swap-vertical',
    title: 'Object-store requests',
    value: requests.value,
    word: requests.value > 0.6 ? 'many' : requests.value > 0.3 ? 'rising' : 'few',
    desc: 'One GET per file. Object stores bill per request.',
  },
  {
    id: 'storage',
    icon: 'mdi-database-outline',
    title: 'Storage you pay for',
    value: Math.max(0.04, storage.value),
    word: storage.value > 0.6 ? 'doubled' : storage.value > 0.3 ? 'growing' : 'lean',
    desc: 'Old snapshots and orphan files keep paying rent until they are deleted.',
  },
]);
const inMaint = computed(() => ['compact', 'expire', 'orphans'].includes(phase.value));

const ORDER: Phase[] = ['write', 'slow', 'compact', 'expire', 'orphans', 'healthy'];
function taskState(id: string) {
  if (isStatic.value) return 'done';
  const p = ORDER.indexOf(phase.value);
  const t = ORDER.indexOf(id as Phase);
  if (p === t) return 'active';
  return p > t ? 'done' : '';
}

const status = computed(() => {
  if (isStatic.value) {
    return `${tiles.value.length} small files and 20 snapshots become ${BIG_FILES} files and ${RETAIN} snapshots.`;
  }
  switch (phase.value) {
    case 'write': {
      const c = lastCommit.value;
      if (!c) return 'Streaming starts.';
      return c.failed
        ? `A commit fails. Its ${c.files} files stay in storage, but no snapshot points at them: orphans.`
        : `Commit ${totalSnaps.value}: ${c.files} small files and 1 new snapshot.`;
    }
    case 'slow':
      return 'Small files and snapshots pile up. Every query now plans over more metadata.';
    case 'compact':
      return 'Lakekeeper+ compacts the small files into a few large ones. Storage briefly doubles: old snapshots still point at the small files.';
    case 'expire':
      return `It expires snapshots past retention and keeps the last ${RETAIN}, so the old small files can be deleted.`;
    case 'orphans':
      return 'It deletes the orphan files that no snapshot references.';
    default:
      return `Healthy again: ${BIG_FILES} files, ${RETAIN} snapshots. Fast queries, fewer requests, lean storage.`;
  }
});

function reset() {
  loop.value++;
  commitIdx.value = 0;
  compacted.value = false;
  expired.value = false;
  orphansGone.value = false;
  phase.value = 'write';
}

function step() {
  switch (phase.value) {
    case 'write':
      if (commitIdx.value < COMMITS.length) {
        commitIdx.value++;
        return schedule(COMMIT_MS);
      }
      phase.value = 'slow';
      return schedule(PHASE_MS.slow);
    case 'slow':
      phase.value = 'compact';
      timer = setTimeout(() => {
        compacted.value = true;
      }, MERGE_MS);
      return schedule(PHASE_MS.compact);
    case 'compact':
      phase.value = 'expire';
      timer = setTimeout(() => {
        expired.value = true;
      }, 900);
      return schedule(PHASE_MS.expire);
    case 'expire':
      phase.value = 'orphans';
      timer = setTimeout(() => {
        orphansGone.value = true;
      }, 700);
      return schedule(PHASE_MS.orphans);
    case 'orphans':
      phase.value = 'healthy';
      return schedule(PHASE_MS.healthy);
    default:
      reset();
      return schedule(COMMIT_MS);
  }
}

// One pending step at a time; the inner timeouts above only flip a flag, and
// a pending step is cleared on pause, so finish any half-done flip first.
let stepTimer: ReturnType<typeof setTimeout> | undefined;
function schedule(ms: number) {
  clearTimeout(stepTimer);
  stepTimer = setTimeout(step, ms);
}

function settle() {
  // On pause, apply a flag a pending inner timeout was about to set.
  clearTimeout(timer);
  if (phase.value === 'compact') compacted.value = true;
  if (phase.value === 'expire') expired.value = true;
  if (phase.value === 'orphans') orphansGone.value = true;
}

function togglePause() {
  if (running.value) {
    running.value = false;
    clearTimeout(stepTimer);
    settle();
  } else {
    running.value = true;
    schedule(600);
  }
}

onMounted(() => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced.value) return;
  isStatic.value = false;
  running.value = true;
  reset();
  loop.value = 0;
  schedule(800);
});

onBeforeUnmount(() => {
  clearTimeout(stepTimer);
  clearTimeout(timer);
});
</script>

<style scoped>
.mf {
  max-width: 1120px;
  margin: 0 auto;
  text-align: left;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 16px;
  background: rgb(var(--v-theme-surface));
  padding: 32px;
}
.mf-mono,
.mf-k,
.mf-sub,
.mf-sec,
.mf-legend,
.mf-pipe-lbl,
.mf-big {
  font-family: 'JetBrains Mono', monospace;
}
.mf-stage {
  display: grid;
  grid-template-columns: 240px 120px 1fr;
  align-items: center;
}

/* writer */
.mf-writer {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  padding: 14px;
  transition: border-color 0.3s;
}
.mf-writer.on {
  border-color: rgba(var(--v-theme-primary), 0.6);
}
.mf-k {
  font-size: 0.66rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.mf-name {
  display: flex;
  align-items: center;
  font-weight: 700;
  font-size: 1.1rem;
  margin: 8px 0 6px;
}
.mf-sub {
  font-size: 0.7rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

/* pipe */
.mf-pipe {
  position: relative;
  height: 40px;
}
.mf-pipe-line {
  position: absolute;
  left: 6px;
  right: 6px;
  top: 50%;
  height: 2px;
  background: rgba(var(--v-theme-primary), 0.5);
}
.mf-pipe-line::after {
  content: '';
  position: absolute;
  right: -2px;
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-left: 8px solid rgba(var(--v-theme-primary), 0.8);
  border-right: 0;
}
.mf-pipe-lbl {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  text-align: center;
  font-size: 0.64rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.mf-pkt {
  position: absolute;
  top: calc(50% - 4px);
  left: 6px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  animation: mf-pkt 0.36s linear forwards;
}
.mf-pkt.fail {
  background: rgb(var(--v-theme-warning));
}
@keyframes mf-pkt {
  to {
    left: calc(100% - 14px);
  }
}

/* table */
.mf-table {
  border: 1px solid rgba(var(--v-theme-primary), 0.35);
  border-radius: 12px;
  padding: 14px 16px 16px;
  background: rgba(var(--v-theme-primary), 0.03);
}
.mf-table-h {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 700;
  margin-bottom: 10px;
}
.mf-table-k {
  margin-left: auto;
  font-size: 0.72rem;
  font-weight: 600;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.mf-sec {
  display: flex;
  justify-content: space-between;
  font-size: 0.7rem;
  letter-spacing: 0.03em;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin: 8px 0 6px;
}
.mf-count {
  font-weight: 700;
  color: rgb(var(--v-theme-on-surface));
  transition: color 0.3s;
}
.mf-count.warn {
  color: rgb(var(--v-theme-warning));
}
.mf-files {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 7px;
  height: 92px;
}
.mf-tile {
  width: 24px;
  height: 24px;
  border-radius: 3px;
  background: rgba(var(--v-theme-primary), 0.55);
  animation: mf-pop 0.25s ease-out;
  transition:
    transform 0.8s ease-in,
    opacity 0.8s ease-in;
}
.mf-tile.orphan {
  background: transparent;
  border: 1.5px dashed rgb(var(--v-theme-warning));
}
.mf-tile.merging {
  transform: scale(0.4);
  opacity: 0.2;
}
.mf-tile.leaving {
  transform: scale(0);
  opacity: 0;
}
.mf-big {
  /* basis 0: the three large files share the row with any orphan tiles left */
  flex: 1 1 0;
  min-width: 0;
  height: 86px;
  border-radius: 6px;
  background: rgba(var(--v-theme-primary), 0.7);
  color: rgb(var(--v-theme-on-primary));
  font-size: 0.66rem;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: mf-grow 0.6s ease-out;
}
.mf-legend {
  display: flex;
  gap: 16px;
  font-size: 0.64rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  margin-top: 6px;
}
.mf-legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.mf-sw {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: rgba(var(--v-theme-primary), 0.55);
}
.mf-sw.orphan {
  background: transparent;
  border: 1.5px dashed rgb(var(--v-theme-warning));
}
.mf-snaps {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 12px;
}
.mf-snap {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgb(var(--v-theme-primary));
  animation: mf-pop 0.25s ease-out;
  transition:
    transform 0.8s ease-in,
    opacity 0.8s ease-in;
}
.mf-snap.leaving {
  transform: scale(0);
  opacity: 0;
}
/* impact meters */
.mf-impact {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 18px;
}
.mf-m {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  padding: 14px 16px;
}
.mf-m-h {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.mf-m-t {
  font-weight: 700;
  font-size: 0.95rem;
}
.mf-m-v {
  margin-left: auto;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgb(var(--v-theme-success));
}
.mf-m-v.warn {
  color: rgb(var(--v-theme-warning));
}
.mf-m-d {
  margin-top: 8px;
  font-size: 0.78rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.mf-meter {
  height: 10px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.08);
  overflow: hidden;
}
.mf-meter-fill {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: rgb(var(--v-theme-success));
  transition:
    width 0.6s ease,
    background-color 0.4s;
}
.mf-meter-fill.warn {
  background: rgb(var(--v-theme-warning));
}

/* maintenance */
.mf-maint {
  margin-top: 18px;
  border: 1px dashed rgba(var(--v-border-color), 0.4);
  border-radius: 12px;
  padding: 14px 16px;
  transition:
    border-color 0.3s,
    background-color 0.3s;
}
.mf-maint.on {
  border-color: rgba(var(--v-theme-primary), 0.6);
  background: rgba(var(--v-theme-primary), 0.04);
}
.mf-maint-h {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 10px;
}
.mf-logo {
  height: 22px;
  width: auto;
}
.mf-maint-t {
  padding-left: 12px;
  margin-left: 6px;
  border-left: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.mf-tasks {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.mf-tasks li {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  font-size: 0.85rem;
  opacity: 0.45;
  transition: opacity 0.3s;
}
.mf-tasks li.active,
.mf-tasks li.done {
  opacity: 1;
}
.mf-task-n {
  flex: 0 0 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1.5px solid rgba(var(--v-theme-on-surface), 0.3);
}
.mf-tasks li.active .mf-task-n {
  border-color: rgb(var(--v-theme-primary));
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}
.mf-tasks li.done .mf-task-n {
  border-color: rgb(var(--v-theme-success));
  color: rgb(var(--v-theme-success));
}
.mf-task-d {
  display: block;
  font-size: 0.76rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

/* footer */
.mf-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
}
.mf-status {
  flex: 1;
  margin: 0;
  min-height: 2.6em;
  font-size: 0.88rem;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}
.mf-pause {
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.mf-pause:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

@keyframes mf-pop {
  from {
    transform: scale(0);
    opacity: 0;
  }
}
@keyframes mf-grow {
  from {
    transform: scaleX(0.3);
    opacity: 0;
  }
}

@media (max-width: 760px) {
  .mf {
    padding: 16px;
  }
  .mf-stage {
    grid-template-columns: 1fr;
  }
  .mf-pipe {
    height: 44px;
  }
  .mf-pipe-line {
    left: 50%;
    right: auto;
    top: 4px;
    bottom: 4px;
    width: 2px;
    height: auto;
  }
  .mf-pipe-line::after {
    right: auto;
    top: auto;
    bottom: -2px;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top: 8px solid rgba(var(--v-theme-primary), 0.8);
    border-bottom: 0;
  }
  .mf-pipe-lbl {
    top: 50%;
    left: calc(50% + 10px);
    right: auto;
    transform: translateY(-50%);
  }
  .mf-pkt {
    left: calc(50% - 4px);
    top: 4px;
    animation-name: mf-pkt-v;
  }
  .mf-files {
    height: 124px;
  }
  .mf-tile {
    width: 18px;
    height: 18px;
  }
  .mf-big {
    height: 70px;
  }
  .mf-impact {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .mf-tasks {
    grid-template-columns: 1fr;
  }
}
@keyframes mf-pkt-v {
  to {
    top: calc(100% - 12px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mf * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
