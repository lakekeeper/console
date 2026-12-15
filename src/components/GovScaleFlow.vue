<template>
  <!--
    GovScaleFlow — "governance has to scale". Homepage hero.

    Story, on a loop (the homepage hero's Yesterday / Today / Tomorrow lines follow it via the
    `phase` event):
      1 yesterday — a few people file access tickets; a human approver keeps up.
      2 today — AI agents arrive; the ticket queue piles up faster than anyone can approve.
      3 tomorrow — many more agents; the queue runs away, governance is the bottleneck.
      4 lakekeeper — the approver is replaced by policy as code: every request is decided on
                 arrival (most allowed, some denied), the backlog drains, each decision recorded.

    The "waiting" counter is the simulation's own queue, not a market figure — no claims are
    made with numbers here.

    The phase tabs are buttons: clicking one jumps the story there. With prefers-reduced-motion
    nothing plays by itself; the figure shows a still frame of the chosen phase (simulated ahead
    of time, so the queue / flow is visible but nothing moves) and the tabs step through it.
    The phase is emitted in every mode, so the hero line above always matches the picture
    (Dec 2026 feedback: with Reduce Motion on, the line said Tomorrow under a Lakekeeper+ frame).

    The decision log under the lane is the Lakekeeper+ payoff made concrete: in the ticket
    phases it shows the occasional hand approval, in the Lakekeeper+ phase each entry is a
    decision with who, what and the rule. Principals, tables and rules are illustrative.

    Conventions shared with the other flow components: phase labels and captions are real text,
    a pause button (WCAG 2.2.2), no aria-live; the prerendered page shows phase 4 without items.
  -->
  <figure class="gsf" :class="[`is-${phase}`, { 'is-static': isStatic }]">
    <ol class="gsf-tabs">
      <li
        v-for="(p, i) in PHASES"
        :key="p.id"
        :class="[`gsf-tab--${p.id}`, { on: p.id === phase }]">
        <button
          type="button"
          class="gsf-tab-btn"
          :aria-pressed="p.id === phase"
          @click="selectPhase(p.id)">
          <span class="gsf-tab-k">{{ p.k }}</span>
          <span class="gsf-tab-l">{{ p.label }}</span>
          <!-- Phones only: the tabs become a story-style progress bar (the hero line above
               already carries the words); the text stays in the DOM. -->
          <span class="gsf-tab-bar" aria-hidden="true">
            <span :style="{ width: `${barPct(i)}%` }" />
          </span>
        </button>
      </li>
    </ol>

    <div class="gsf-stage">
      <div class="gsf-box gsf-who">
        <div class="gsf-icons">
          <v-icon v-for="i in 3" :key="`p${i}`" size="22" class="gsf-person">mdi-account</v-icon>
        </div>
        <!-- Agents fly in and out (Dec 2026): they are short-lived, started for a task and
             gone again, which is exactly what a ticket per request cannot keep up with. A
             trickle in Today; in Tomorrow a dense, fast swarm of smaller agents. Plain <i>
             elements, not v-icon: up to ~160 of them move every frame. -->
        <div class="gsf-swarm" aria-hidden="true">
          <i
            v-for="a in swarm"
            :key="a.id"
            class="mdi mdi-robot-outline gsf-sw"
            :style="{
              left: `${a.x}%`,
              top: `${a.y}%`,
              fontSize: `${a.s}px`,
              opacity: Math.max(0, Math.min(1, a.x / 12, (100 - a.x) / 12)),
            }" />
        </div>
        <span class="gsf-box-h">{{ WHO[phase] }}</span>
      </div>

      <div class="gsf-lane" aria-hidden="true">
        <!-- The engine the request comes through. Names rotate; all stay in the DOM, and the
             static end state lists all three. -->
        <div class="gsf-engine" :style="{ width: `${(geom.eng - 0.02) * 100}%` }">
          <span class="gsf-kicker">Engine</span>
          <span class="gsf-rot">
            <span
              v-for="(e, i) in ENGINES"
              :key="e.name"
              class="gsf-rot-i"
              :class="{ on: i === engRot % ENGINES.length }">
              <img v-if="e.logo" :src="e.logo" alt="" class="gsf-logo" />
              <v-icon v-else size="20" class="gsf-logo gsf-logo--icon">{{ e.icon }}</v-icon>
              <span class="gsf-rot-name">{{ e.name }}</span>
            </span>
          </span>
        </div>
        <span
          v-for="it in items"
          :key="it.id"
          class="gsf-item"
          :class="[it.kind, it.state]"
          :style="{ left: `${it.x * 100}%`, top: `${it.y}%` }" />
        <div
          class="gsf-gate"
          :style="{ left: `${geom.gin * 100}%`, right: `${(1 - geom.gout) * 100}%` }">
          <div class="gsf-gate-face gsf-gate--human">
            <v-icon size="22">mdi-account-tie-outline</v-icon>
            <span class="gsf-gate-h">Approver</span>
            <span class="gsf-gate-sub">reviews each ticket by hand</span>
            <span class="gsf-progress"><span :style="{ width: `${reviewPct}%` }" /></span>
          </div>
          <!-- The stacked Lakekeeper+ logo instead of the word (Dec 2026). It is the light
               version, so this face is dark navy in both themes. -->
          <div class="gsf-gate-face gsf-gate--lk">
            <img :src="lkStacked" alt="Lakekeeper+" class="gsf-lk-logo" />
            <span class="gsf-gate-sub">policy decides every request</span>
          </div>
        </div>
        <span class="gsf-waiting" :class="{ show: waiting > 0 && phase !== 'yesterday' }">
          {{ waiting }} waiting
        </span>
      </div>

      <div class="gsf-box gsf-data">
        <span class="gsf-rot">
          <span
            v-for="(f, i) in FORMATS"
            :key="f.name"
            class="gsf-rot-i"
            :class="{ on: i === fmtRot % FORMATS.length }">
            <img :src="f.logo" alt="" class="gsf-logo" />
            <span class="gsf-rot-name">{{ f.name }}</span>
          </span>
        </span>
        <span class="gsf-box-h">Your lakehouse</span>
      </div>
    </div>

    <div class="gsf-log" aria-hidden="true">
      <div class="gsf-log-head">
        <span>{{ phase === 'lakekeeper' ? 'Decision log' : 'Approvals' }}</span>
        <span class="gsf-log-count" :class="{ ok: phase === 'lakekeeper' }">
          {{
            phase === 'lakekeeper' ? `${decided} decided by policy` : `${approved} approved by hand`
          }}
        </span>
      </div>
      <ul class="gsf-log-list">
        <li v-for="e in log" :key="e.id" :class="e.kind">
          <template v-if="e.kind === 'ticket'">
            <span class="gsf-log-v">✓ approved</span>
            <span class="gsf-log-w">ticket #{{ e.n }}</span>
            <span class="gsf-log-r">by hand</span>
          </template>
          <template v-else>
            <span class="gsf-log-v">{{ e.kind === 'allow' ? '✓ allow' : '✕ deny' }}</span>
            <span class="gsf-log-w">{{ e.who }} → {{ e.what }}</span>
            <span class="gsf-log-r">rule: {{ e.rule }}</span>
          </template>
        </li>
      </ul>
    </div>

    <div class="gsf-foot">
      <p class="gsf-status">
        {{ STATUS[phase] }}
      </p>
      <button
        v-if="!reduced"
        type="button"
        class="gsf-pause"
        :aria-label="running ? 'Pause animation' : 'Play animation'"
        @click="togglePause">
        <v-icon size="16">
          {{ running ? 'mdi-pause' : 'mdi-play' }}
        </v-icon>
      </button>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import sparkLogo from '@/assets/spark-icon.svg';
import trinoLogo from '@/assets/trino-icon.svg';
import icebergLogo from '@/assets/iceberg.svg';
import pgLogo from '@/assets/pg.svg';
import vortexLogo from '@/assets/vortex_logo.svg';
import vortexLogoDark from '@/assets/vortex_logo_dark_theme.svg';
import lanceLogo from '@/assets/lance.png';
import lkStacked from '@/assets/lakekeeper-stacked-plus-white.svg';

export type Phase = 'yesterday' | 'today' | 'tomorrow' | 'lakekeeper';
type State = 'move' | 'queued' | 'review' | 'out' | 'denied';
interface Item {
  id: number;
  kind: 'ticket' | 'req';
  state: State;
  x: number; // 0..1 across the lane
  y: number; // % from top of the lane
  t: number; // ms spent in the current state (review / denied)
}

const emit = defineEmits<{ phase: [Phase] }>();

// "Hundreds" / "thousands" are illustrative scale, not measured figures.
const PHASES: { id: Phase; k: string; label: string }[] = [
  { id: 'yesterday', k: 'Yesterday', label: 'A few people' },
  { id: 'today', k: 'Today', label: 'Hundreds of agents' },
  { id: 'tomorrow', k: 'Tomorrow', label: 'Thousands' },
  { id: 'lakekeeper', k: 'With Lakekeeper+', label: 'Policy at scale' },
];
const WHO: Record<Phase, string> = {
  yesterday: 'A few people',
  today: 'Hundreds of agents',
  tomorrow: 'Thousands of agents',
  lakekeeper: 'Thousands of agents',
};
// The agent swarm in the requesters box: how often an agent arrives, how long it takes to
// cross the box (it arrives, asks, leaves), and its size. Illustrative scale, like the labels.
const SWARM: Record<Phase, { every: number; cross: number; size: [number, number] } | null> = {
  yesterday: null,
  today: { every: 150, cross: 3200, size: [14, 18] },
  tomorrow: { every: 16, cross: 1700, size: [7, 11] },
  lakekeeper: { every: 16, cross: 1700, size: [7, 11] },
};
const SWARM_MAX = 170;
const STATUS: Record<Phase, string> = {
  yesterday: 'One approver reviews each ticket. Slow, but it keeps up.',
  today: 'Tickets pile up faster than anyone can approve them.',
  tomorrow: 'The queue runs away. Governance becomes the bottleneck.',
  lakekeeper: 'Policy as code decides every request on arrival and records each decision.',
};
const PHASE_MS: Record<Phase, number> = {
  yesterday: 5500,
  today: 5500,
  tomorrow: 5500,
  lakekeeper: 7000,
};
const SPAWN_MS: Record<Phase, number> = {
  yesterday: 1500,
  today: 260,
  tomorrow: 55,
  lakekeeper: 70,
};
const theme = useTheme();
// Snowflake has no logo in the repo; a generic snowflake glyph, not the brand mark.
const isDark = computed(() => theme.global.current.value.dark);
const ENGINES: { name: string; logo?: string; icon?: string }[] = [
  { name: 'Snowflake', icon: 'mdi-snowflake' },
  { name: 'Spark', logo: sparkLogo },
  { name: 'Trino', logo: trinoLogo },
];
const FORMATS = computed(() => [
  { name: 'Iceberg', logo: icebergLogo },
  { name: 'Postgres', logo: pgLogo },
  { name: 'Vortex', logo: isDark.value ? vortexLogoDark : vortexLogo },
  { name: 'Lance', logo: lanceLogo },
]);
// Engine and format names rotate on different beats (and start offset), so the two boxes never
// change together and never read as paired (Spark is not "the Iceberg engine").
const ENG_ROT_MS = 1300;
const FMT_ROT_MS = 2100;
// Lane geometry, as fractions of the lane width. Phones get a narrower engine box and a gate
// further right, so the queue still has room to pile up (and a data column beside the lane).
const narrow = ref(false);
const geom = computed(() =>
  narrow.value
    ? { eng: 0.18, gin: 0.56, gout: 0.82, col: 0.045 }
    : { eng: 0.21, gin: 0.53, gout: 0.77, col: 0.032 },
);
const REVIEW_MS = 1300;
const SPEED = 0.32; // lane widths per second
const MAX_VISIBLE_QUEUE = 36;
const DENY_EVERY = 6; // roughly one request in six is denied in phase 3
const TRACKS = [30, 44, 58, 72];

// Decision log content: illustrative principals, tables and rules (Lakekeeper+ records who was
// granted access to what, when, under which rule). The denied case is an agent asking for a
// column tagged pii.
const WHO_IDS = [
  'spark-etl',
  'agent:support-bot',
  'trino:analyst',
  'agent:forecast',
  'agent:copilot',
];
const ALLOWED: { what: string; rule: string }[] = [
  { what: 'sales.orders', rule: 'analytics-read' },
  { what: 'events.clicks', rule: 'analytics-read' },
  { what: 'finance.ledger', rule: 'finance-team' },
  { what: 'docs/contract.pdf', rule: 'legal-docs' },
];
// Denied requests in the log. The log is throttled, so it does not mirror each dot: instead
// every third entry is a deny, so "forbid" is always on screen next to "allow".
const DENIED: { who: string; what: string; rule: string }[] = [
  { who: 'agent:copilot', what: 'crm.customers.email', rule: 'forbid pii-to-agents' },
  { who: 'agent:support-bot', what: 'hr.payroll', rule: 'forbid outside-hr' },
  { who: 'agent:forecast', what: 'crm.customers.phone', rule: 'forbid pii-to-agents' },
];
const LOG_GAP_MS = 420; // at most one policy entry per beat, so the log stays readable
interface LogEntry {
  id: number;
  kind: 'ticket' | 'allow' | 'deny';
  n?: number;
  who?: string;
  what?: string;
  rule?: string;
}
const log = ref<LogEntry[]>([]);
interface Agent {
  id: number;
  x: number; // 0..100 across the swarm area
  y: number; // 0..100 down it
  v: number; // % per ms
  s: number; // px
}
const swarm = ref<Agent[]>([]);
let swarmId = 0;
let swarmAcc = 0;
let seed = 7;
/** Small deterministic PRNG, so the prerender-free still frames look the same every time. */
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function stepSwarm(dt: number) {
  const cfg = SWARM[phase.value];
  if (cfg) {
    // Phones: the strip is ~40px tall, so the same rate turns into a solid blob.
    const every = narrow.value ? cfg.every * 2.5 : cfg.every;
    swarmAcc += dt;
    while (swarmAcc >= every) {
      swarmAcc -= every;
      if (swarm.value.length < SWARM_MAX) {
        swarm.value.push({
          id: swarmId++,
          x: 0,
          y: 4 + rnd() * 92,
          v: (100 / cfg.cross) * (0.8 + rnd() * 0.4),
          s: (cfg.size[0] + rnd() * (cfg.size[1] - cfg.size[0])) * (narrow.value ? 0.8 : 1),
        });
      }
    }
  }
  for (const a of swarm.value) a.x += a.v * dt;
  swarm.value = swarm.value.filter((a) => a.x < 100);
}
const approved = ref(0);
const decided = ref(0);
let logId = 0;
let logClock = LOG_GAP_MS;
let policyLogged = 0;
function pushLog(e: Omit<LogEntry, 'id'>) {
  log.value = [{ id: logId++, ...e }, ...log.value].slice(0, 3);
}

const phase = ref<Phase>('lakekeeper');
const items = ref<Item[]>([]);
const overflow = ref(0);
const running = ref(false);
const reduced = ref(false);
const isStatic = ref(true);
const engRot = ref(0);
const fmtRot = ref(0);
let engT = 0;
let fmtT = -700; // offset start

let nextId = 0;
let spawned = 0;
let phaseT = 0;
const phasePct = ref(100); // progress through the current phase, for the phone progress bar
const phaseIdx = computed(() => PHASES.findIndex((p) => p.id === phase.value));
const barPct = (i: number) => (i < phaseIdx.value ? 100 : i > phaseIdx.value ? 0 : phasePct.value);
let spawnAcc = 0;
let raf = 0;
let last = 0;

const queue = computed(() => items.value.filter((i) => i.state === 'queued'));
const waiting = computed(() => queue.value.length + overflow.value);
const reviewing = computed(() => items.value.find((i) => i.state === 'review'));
const reviewPct = computed(() =>
  reviewing.value ? Math.min(100, (reviewing.value.t / REVIEW_MS) * 100) : 0,
);

/** Queue slot geometry: a pile growing leftwards from the gate, five rows high. */
function slot(q: number) {
  const col = Math.floor(q / 5);
  const row = q % 5;
  return { x: geom.value.gin - 0.035 - col * geom.value.col, y: 18 + row * 15 };
}
function relayoutQueue() {
  queue.value.forEach((it, q) => {
    const s = slot(q);
    it.x = s.x;
    it.y = s.y;
  });
}

function spawn() {
  spawned += 1;
  items.value.push({
    id: nextId++,
    kind: phase.value === 'lakekeeper' ? 'req' : 'ticket',
    state: 'move',
    x: geom.value.eng,
    y: TRACKS[spawned % TRACKS.length],
    t: 0,
  });
}

function decide(it: Item) {
  const policy = phase.value === 'lakekeeper';
  const deny = policy && it.id % DENY_EVERY === 0;
  if (deny) {
    it.state = 'denied';
    it.x = geom.value.gin - 0.02;
  } else {
    it.state = 'out';
    it.x = geom.value.gout;
  }
  it.t = 0;
  if (!policy) {
    approved.value += 1;
    pushLog({ kind: 'ticket', n: it.id + 1 });
    return;
  }
  decided.value += 1;
  if (logClock < LOG_GAP_MS) return;
  logClock = 0;
  policyLogged += 1;
  const who = WHO_IDS[it.id % WHO_IDS.length];
  if (policyLogged % 3 === 0) {
    const d = DENIED[(policyLogged / 3) % DENIED.length];
    pushLog({ kind: 'deny', who: d.who, what: d.what, rule: d.rule });
  } else {
    const a = ALLOWED[it.id % ALLOWED.length];
    pushLog({ kind: 'allow', who, what: a.what, rule: a.rule });
  }
}

function step(dt: number) {
  phaseT += dt;
  logClock += dt;
  stepSwarm(dt);
  phasePct.value = Math.min(100, (phaseT / PHASE_MS[phase.value]) * 100);
  engT += dt;
  if (engT >= ENG_ROT_MS) {
    engT -= ENG_ROT_MS;
    engRot.value += 1;
  }
  fmtT += dt;
  if (fmtT >= FMT_ROT_MS) {
    fmtT -= FMT_ROT_MS;
    fmtRot.value += 1;
  }
  if (phaseT >= PHASE_MS[phase.value]) {
    setPhase(PHASES[(PHASES.findIndex((p) => p.id === phase.value) + 1) % PHASES.length].id);
  }

  spawnAcc += dt;
  while (spawnAcc >= SPAWN_MS[phase.value]) {
    spawnAcc -= SPAWN_MS[phase.value];
    spawn();
  }

  const human = phase.value !== 'lakekeeper';
  let queueChanged = false;

  for (const it of items.value) {
    if (it.state === 'move') {
      it.x += (SPEED * dt) / 1000;
      // A ticket stops at the back of the queue, not on top of it.
      const busy = human && (!!reviewing.value || queue.value.length > 0);
      const stopAt = busy
        ? slot(Math.min(queue.value.length, MAX_VISIBLE_QUEUE - 1)).x
        : geom.value.gin - 0.035;
      if (it.x >= stopAt) {
        if (!human) decide(it);
        else if (!reviewing.value && queue.value.length === 0) {
          it.state = 'review';
          it.t = 0;
          it.x = (geom.value.gin + geom.value.gout) / 2;
        } else if (queue.value.length < MAX_VISIBLE_QUEUE) {
          it.state = 'queued';
          queueChanged = true;
        } else {
          it.state = 'out';
          it.x = 2; // folded into the overflow counter; removed below
          overflow.value += 1;
        }
      }
    } else if (it.state === 'review') {
      it.t += dt;
      if (it.t >= REVIEW_MS) decide(it);
    } else if (it.state === 'out') {
      it.x += (SPEED * 1.4 * dt) / 1000;
    } else if (it.state === 'denied') {
      it.t += dt;
    }
  }

  if (human && !reviewing.value && queue.value.length) {
    const head = queue.value[0];
    head.state = 'review';
    head.t = 0;
    head.x = (geom.value.gin + geom.value.gout) / 2;
    queueChanged = true;
  }
  // Policy drains the backlog quickly: several waiting requests decided per frame.
  if (!human) {
    for (const it of queue.value.slice(0, 3)) decide(it);
    if (queue.value.length) queueChanged = true;
    overflow.value = Math.max(0, overflow.value - 6);
  }
  if (queueChanged) relayoutQueue();

  items.value = items.value.filter(
    (it) => !(it.state === 'out' && it.x >= 1) && !(it.state === 'denied' && it.t > 700),
  );
}

function setPhase(p: Phase) {
  phase.value = p;
  phaseT = 0;
  phasePct.value = 0;
  spawnAcc = 0;
  emit('phase', p);
  if (p === 'yesterday') resetSim();
}

function resetSim() {
  swarm.value = [];
  swarmAcc = 0;
  items.value = [];
  overflow.value = 0;
  log.value = [];
  policyLogged = 0;
  approved.value = 0;
  decided.value = 0;
}

/** Run the simulation ahead without rendering, so a phase can be shown as a meaningful still
 *  (a queue that has piled up, requests in flight) — used for reduced motion and tab clicks. */
function simulate(p: Phase, ms: number) {
  setPhase(p);
  for (let t = 0; t < ms; t += 16) step(16);
}

/** Jump the story to a phase: a short run-up from the previous phase, then into this one. */
function selectPhase(p: Phase) {
  resetSim();
  const i = PHASES.findIndex((x) => x.id === p);
  if (i > 0) simulate(PHASES[i - 1].id, 2500);
  simulate(p, 2600);
  // A still frame is the whole phase, so its progress bar reads as complete.
  if (reduced.value) phasePct.value = 100;
}

function frame(t: number) {
  const dt = last ? Math.min(50, t - last) : 16;
  last = t;
  if (running.value) step(dt);
  raf = requestAnimationFrame(frame);
}

function togglePause() {
  running.value = !running.value;
}

onMounted(() => {
  narrow.value = window.matchMedia('(max-width: 700px)').matches;
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced.value) {
    // Nothing plays by itself: a still of the Lakekeeper+ phase; the tabs step through.
    selectPhase('lakekeeper');
    return;
  }
  isStatic.value = false;
  running.value = true;
  setPhase('yesterday');
  spawnAcc = SPAWN_MS.yesterday; // first ticket right away
  raf = requestAnimationFrame(frame);
});
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<style scoped>
.gsf {
  max-width: 1000px;
  margin: 0 auto;
  text-align: left;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 16px;
  background: rgb(var(--v-theme-background));
  padding: 22px 24px 16px;
}

/* ---- Phase labels ---- */
.gsf-tabs {
  list-style: none;
  margin: 0 0 18px;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.gsf-tabs li {
  display: flex;
  border-radius: 10px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  font-weight: 600;
  font-size: 0.92rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  transition:
    border-color 0.4s ease,
    background-color 0.4s ease,
    color 0.4s ease;
}
.gsf-tab-btn {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 8px 12px;
  border-radius: 10px;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.gsf-tabs li:not(.on):hover {
  border-color: rgba(var(--v-theme-primary), 0.45);
}
.gsf-tab-btn:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
.gsf-tab-bar {
  display: none;
}

/* ---- Decision log ---- */
.gsf-log {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgb(var(--v-theme-surface-light));
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.74rem;
}
.is-lakekeeper .gsf-log {
  border-color: rgba(var(--v-theme-primary), 0.45);
}
.gsf-log-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.gsf-log-count {
  color: rgb(var(--v-theme-warning));
}
.gsf-log-count.ok {
  color: rgb(var(--v-theme-success));
}
.gsf-log-list {
  list-style: none;
  margin: 0;
  padding: 0;
  /* Three lines, always: the height never changes, so nothing below jumps. */
  height: calc(3 * 1.6em);
  overflow: hidden;
}
.gsf-log-list li {
  display: flex;
  gap: 12px;
  line-height: 1.6;
  white-space: nowrap;
  color: rgb(var(--v-theme-on-surface));
}
.gsf-log-list li:nth-child(2) {
  opacity: 0.6;
}
.gsf-log-list li:nth-child(3) {
  opacity: 0.35;
}
.gsf-log-v {
  flex: 0 0 7.5em;
  font-weight: 700;
}
.gsf-log-list li.allow .gsf-log-v,
.gsf-log-list li.ticket .gsf-log-v {
  color: rgb(var(--v-theme-success));
}
.gsf-log-list li.ticket .gsf-log-v {
  color: rgb(var(--v-theme-warning));
}
.gsf-log-list li.deny .gsf-log-v {
  color: rgb(var(--v-theme-error));
}
.gsf-log-w {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gsf-log-r {
  flex: 0 0 auto;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.gsf-tab-k {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.gsf-tabs li.on {
  color: rgb(var(--v-theme-on-surface));
}
.is-yesterday .gsf-tabs li.on {
  border-color: rgba(var(--v-theme-warning), 0.7);
  background: rgba(var(--v-theme-warning), 0.08);
}
.is-today .gsf-tabs li.on,
.is-tomorrow .gsf-tabs li.on {
  border-color: rgba(var(--v-theme-error), 0.7);
  background: rgba(var(--v-theme-error), 0.07);
}
.is-lakekeeper .gsf-tabs li.on {
  border-color: rgba(var(--v-theme-success), 0.7);
  background: rgba(var(--v-theme-success), 0.08);
}

/* ---- Stage ---- */
.gsf-stage {
  display: grid;
  grid-template-columns: 150px 1fr 110px;
  align-items: stretch;
  gap: 0;
  height: 210px;
}
.gsf-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgb(var(--v-theme-surface-light));
  padding: 12px 10px;
  text-align: center;
}
.gsf-box-h {
  font-weight: 700;
  font-size: 0.88rem;
  color: rgb(var(--v-theme-on-surface));
}
.gsf-icons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  max-width: 120px;
}
.gsf-person {
  color: rgb(var(--v-theme-on-surface));
}
.gsf-swarm {
  position: relative;
  align-self: stretch;
  height: 92px;
  margin: 0 -4px;
  overflow: hidden;
}
.gsf-sw {
  position: absolute;
  line-height: 1;
  transform: translate(-50%, -50%);
  color: rgb(var(--v-theme-primary));
  pointer-events: none;
}

/* ---- Lane ---- */
.gsf-lane {
  position: relative;
  margin: 0 8px;
}
.gsf-lane::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 2px;
  margin-top: -1px;
  background: rgba(var(--v-border-color), 0.3);
}
.gsf-item {
  position: absolute;
  z-index: 1;
  margin: -6px 0 0 -8px;
  width: 16px;
  height: 12px;
  border-radius: 3px;
}
.gsf-item.ticket {
  border: 1.5px solid rgb(var(--v-theme-warning));
  background: rgba(var(--v-theme-warning), 0.25);
}
.gsf-item.req {
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
}
.gsf-item.queued {
  transition:
    left 0.3s ease,
    top 0.3s ease;
}
.is-today .gsf-item.queued,
.is-tomorrow .gsf-item.queued {
  border-color: rgb(var(--v-theme-error));
  background: rgba(var(--v-theme-error), 0.25);
}
.gsf-item.review {
  opacity: 0;
}
.gsf-item.out {
  background: rgb(var(--v-theme-success));
  border-color: rgb(var(--v-theme-success));
}
.gsf-item.denied {
  background: rgb(var(--v-theme-error));
  animation: gsf-deny 0.7s ease forwards;
}

/* ---- Engine box (inside the lane, on its left) and rotating names ---- */
.gsf-engine {
  position: absolute;
  z-index: 2;
  left: 0;
  top: 22%;
  bottom: 22%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgb(var(--v-theme-surface-light));
  text-align: center;
}
.gsf-kicker {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.gsf-rot {
  display: grid;
}
.gsf-rot-i {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-weight: 700;
  font-size: 0.82rem;
  color: rgb(var(--v-theme-on-surface));
  opacity: 0;
  transform: translateY(6px);
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}
.gsf-rot-i.on {
  opacity: 1;
  transform: none;
  /* The outgoing name fades out first, so the two never overlap. */
  transition-delay: 0.25s;
}
.gsf-logo {
  width: 24px;
  height: 24px;
  object-fit: contain;
}
.gsf-logo--icon {
  color: #29b5e8;
}
/* Static end state (prerender, reduced motion): list every name instead of rotating. */
.is-static .gsf-rot {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.is-static .gsf-rot-i {
  flex-direction: row;
  gap: 5px;
  font-size: 0.72rem;
  opacity: 1;
  transform: none;
}
.is-static .gsf-logo {
  width: 14px;
  height: 14px;
}

/* ---- Gate: two faces in one cell; the active one is shown ---- */
.gsf-gate {
  position: absolute;
  z-index: 2;
  top: 12%;
  bottom: 12%;
  display: grid;
}
.gsf-gate-face {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 8px;
  border-radius: 12px;
  text-align: center;
  transition:
    opacity 0.5s ease,
    transform 0.5s ease;
}
.gsf-gate-h {
  font-weight: 700;
  font-size: 0.92rem;
}
.gsf-gate-sub {
  font-size: 0.72rem;
  line-height: 1.3;
  opacity: 0.85;
}
.gsf-gate--human {
  border: 1.5px solid rgba(var(--v-theme-warning), 0.8);
  background: rgb(var(--v-theme-background));
  color: rgb(var(--v-theme-on-surface));
}
.is-today .gsf-gate--human,
.is-tomorrow .gsf-gate--human {
  border-color: rgb(var(--v-theme-error));
  box-shadow: 0 0 0 4px rgba(var(--v-theme-error), 0.12);
}
.gsf-gate--lk {
  border: 1.5px solid rgb(var(--v-theme-primary));
  background:
    radial-gradient(ellipse 90% 60% at 50% 0%, rgba(0, 153, 255, 0.25), transparent 70%),
    linear-gradient(160deg, #0a1828 0%, #0e2740 100%);
  box-shadow: 0 0 0 4px rgba(var(--v-theme-primary), 0.14);
  color: rgba(255, 255, 255, 0.82);
  opacity: 0;
  transform: scale(0.92);
}
.gsf-lk-logo {
  width: 78%;
  max-width: 120px;
  height: auto;
  margin-bottom: 8px;
}
.is-lakekeeper .gsf-gate--human {
  opacity: 0;
  transform: scale(0.92);
}
.is-lakekeeper .gsf-gate--lk {
  opacity: 1;
  transform: none;
}
.gsf-progress {
  width: 70%;
  height: 4px;
  margin-top: 6px;
  border-radius: 2px;
  background: rgba(var(--v-border-color), 0.3);
  overflow: hidden;
}
.gsf-progress span {
  display: block;
  height: 100%;
  background: rgb(var(--v-theme-warning));
}
.gsf-waiting {
  position: absolute;
  left: 0;
  bottom: -2px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.74rem;
  font-weight: 700;
  color: rgb(var(--v-theme-error));
  opacity: 0;
  transition: opacity 0.3s ease;
}
.gsf-waiting.show {
  opacity: 1;
}
.is-lakekeeper .gsf-waiting {
  color: rgb(var(--v-theme-success));
}

/* ---- Foot ---- */
.gsf-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  min-height: 46px;
}
.gsf-status {
  margin: 0;
  flex: 1 1 auto;
  font-size: 0.92rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.gsf-pause {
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
.gsf-pause:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

@keyframes gsf-deny {
  to {
    opacity: 0;
    transform: translateX(-14px);
  }
}

/* Mobile: requesters become a strip above a full-width lane; the data box becomes a label
   at the lane's end, and tickets shrink so the queue pile still reads as a pile. */
@media (max-width: 700px) {
  .gsf {
    padding: 16px 14px 12px;
  }
  /* Story-style progress: four thin bars, the current one filling. */
  .gsf-tabs {
    gap: 4px;
    margin-bottom: 14px;
  }
  .gsf-tabs li,
  .gsf-tabs li.on {
    border: 0;
    background: none !important;
  }
  /* The bar is thin; the button around it is a 24px-tall target. */
  .gsf-tab-btn {
    padding: 10px 0 9px;
    align-items: stretch;
  }
  .gsf-log {
    font-size: 0.64rem;
    padding: 8px 10px;
  }
  .gsf-log-v {
    flex-basis: 6.6em;
  }
  .gsf-log-r {
    display: none;
  }
  .gsf-tab-k,
  .gsf-tab-l {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .gsf-tab-bar {
    display: block;
    height: 5px;
    border-radius: 3px;
    overflow: hidden;
    background: rgba(var(--v-border-color), 0.25);
  }
  .gsf-tab-bar > span {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: rgb(var(--v-theme-warning));
  }
  .gsf-tab--today .gsf-tab-bar > span,
  .gsf-tab--tomorrow .gsf-tab-bar > span {
    background: rgb(var(--v-theme-error));
  }
  .gsf-tab--lakekeeper .gsf-tab-bar > span {
    background: rgb(var(--v-theme-success));
  }
  .gsf-stage {
    grid-template-columns: 1fr 64px;
    height: auto;
  }
  .gsf-who {
    grid-column: 1 / -1;
    margin-bottom: 10px;
  }
  .gsf-who {
    flex-direction: row;
    justify-content: space-between;
    padding: 8px 12px;
  }
  .gsf-icons {
    max-width: none;
    justify-content: flex-start;
  }
  .gsf-person {
    font-size: 18px !important;
  }
  .gsf-swarm {
    flex: 1 1 auto;
    height: 40px;
    margin: 0 10px;
  }
  .gsf-box-h {
    font-size: 0.75rem;
    white-space: nowrap;
  }
  .gsf-lane {
    height: 170px;
    margin: 0 6px 0 0;
  }
  .gsf-data {
    padding: 8px 4px;
    gap: 6px;
  }
  .gsf-data .gsf-box-h {
    font-size: 0.66rem;
    white-space: normal;
    line-height: 1.2;
  }
  /* Logos only in the engine and data boxes; the names stay in the DOM. */
  .gsf-rot-name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .gsf-item.ticket {
    width: 9px;
    height: 7px;
    margin: -3px 0 0 -4px;
    border-radius: 2px;
  }
  .gsf-item.req {
    width: 7px;
    height: 7px;
    margin: -3px 0 0 -3px;
  }
  .gsf-gate-sub,
  .gsf-gate .v-icon {
    display: none;
  }
  .gsf-kicker {
    display: none;
  }
  .gsf-logo {
    width: 22px;
    height: 22px;
  }
  .is-static .gsf-logo {
    width: 14px;
    height: 14px;
  }
  .gsf-gate-h {
    font-size: 0.66rem;
  }
  /* The gate must not grow past its slot, or the exit lane disappears. */
  .gsf-gate-face {
    padding: 6px 2px;
    min-width: 0;
  }
  .gsf-lk-logo {
    width: 90%;
    margin-bottom: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gsf * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
