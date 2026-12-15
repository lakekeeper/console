<template>
  <div :class="['plus-teaser', { 'plus-teaser--compact': compact }]">
    <!-- Hero -->
    <div class="hero text-center" :class="compact ? 'pt-6 pb-6' : 'pt-8 pb-8'">
      <img :src="plusLogoSrc" alt="Lakekeeper+" class="plus-logo mb-6" />
      <h1 :class="compact ? 'text-h5' : 'text-h4'" class="font-weight-bold mb-3">
        {{ title }}
      </h1>
      <!-- An array renders one line per entry, for copy that wants a deliberate
           break rather than wherever the measure happens to wrap. -->
      <p
        v-for="line in descriptionLines"
        :key="line"
        class="text-body-1 text-medium-emphasis mx-auto hero-copy mb-0">
        {{ line }}
      </p>
    </div>

    <!-- Optional showcase between the pitch and the feature grid, e.g. an
         animation of what the feature does. -->
    <div v-if="$slots.showcase" class="mb-8">
      <slot name="showcase"></slot>
    </div>

    <!-- What it is worth, one column per reader. Deliberately no boxes and no
         rule: the showcase above is already a framed figure, and more frames
         under it compete with it instead of reading as its caption. -->
    <ul v-if="features.length" class="benefits mb-8">
      <li v-for="feature in features" :key="feature.title">
        <div v-if="feature.eyebrow" class="benefit-k">
          <v-icon size="16" color="primary">{{ feature.icon }}</v-icon>
          {{ feature.eyebrow }}
        </div>
        <div class="benefit-t">{{ feature.title }}</div>
        <div class="benefit-d">{{ feature.text }}</div>
      </li>
    </ul>

    <!-- What the open-source edition already does — stated plainly so the page
         reads as an upgrade path rather than a paywall on existing features. -->
    <v-alert
      v-if="$slots['oss-note']"
      variant="tonal"
      density="comfortable"
      class="my-4"
      icon="mdi-information-outline">
      <div class="text-body-2"><slot name="oss-note"></slot></div>
    </v-alert>

    <!-- One call to action, once. The header already names Lakekeeper+, so this
         line only says what to do next. External links need connectivity;
         offline, the contact dialog is the one action that still works. -->
    <div class="cta d-flex align-center flex-wrap ga-3 mt-2 mb-6">
      <span class="text-body-1 font-weight-medium mr-auto">Try it on your own lakehouse.</span>
      <template v-if="isOnline">
        <v-btn
          variant="flat"
          prepend-icon="mdi-rocket-launch-outline"
          :href="trialUrl"
          target="_blank"
          rel="noopener noreferrer">
          Start free trial
        </v-btn>
        <!-- The demo is the ask, so it carries the colour: info on the white
             light theme, amber on the navy dark theme, where the blues sink
             into the background. -->
        <v-btn
          variant="flat"
          :color="visual.themeLight ? 'info' : 'warning'"
          prepend-icon="mdi-calendar-clock"
          :href="DEMO_URL"
          target="_blank"
          rel="noopener noreferrer">
          Book a demo
        </v-btn>
      </template>
      <v-btn v-else variant="outlined" prepend-icon="mdi-email-outline" @click="contactOpen = true">
        Contact us
      </v-btn>
    </div>

    <ContactVakamoDialog v-model="contactOpen" :topic="topic" :subject="subject" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ContactVakamoDialog,
  useConnectivity,
  useVisualStore,
} from '@lakekeeper/console-components';
import PlusLogoDark from '@/assets/lakekeeper-lockup-plus.svg';
import PlusLogoLight from '@/assets/lakekeeper-lockup-plus-white.svg';

export interface PlusFeature {
  icon: string;
  /** Who the line is for, e.g. "Engineers". Shown above the title. */
  eyebrow?: string;
  title: string;
  text: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    /** A string wraps naturally; an array renders one line per entry. Optional
     *  when the showcase says it better. */
    description?: string | string[];
    features?: PlusFeature[];
    /** utm_medium, so we can tell which surface drove the visit. */
    source?: string;
    topic?: string;
    subject?: string;
    /** Tightens spacing for use inside a tab rather than as a full page. */
    compact?: boolean;
  }>(),
  {
    description: undefined,
    features: () => [],
    source: 'console',
    topic: 'Lakekeeper+ evaluation',
    subject: undefined,
    compact: false,
  },
);

const DEMO_URL = 'https://zcal.co/viktor-kessler/demo';

const visual = useVisualStore();
const { isOnline } = useConnectivity();
const contactOpen = ref(false);

/** Self-service Lakekeeper+ trial licence; utm_medium says which teaser sent the visit. */
const trialUrl = computed(
  () => `https://vakamo.com/trial/?utm_source=lakekeeper-console&utm_medium=${props.source}`,
);

const descriptionLines = computed(() =>
  !props.description
    ? []
    : Array.isArray(props.description)
      ? props.description
      : [props.description],
);

const plusLogoSrc = computed(() => (visual.themeLight ? PlusLogoDark : PlusLogoLight));
</script>

<style scoped>
/* Marketing copy reads badly at full console width — cap the measure and centre
   it. 1000px is the governance animation's width, so the header, showcase,
   benefits, note and footer all share one left and right edge. */
.plus-teaser {
  max-width: 1000px;
  margin: 0 auto;
  width: 100%;
}

/* No panel behind the header: a tinted box that fades out right above the
   framed showcase reads as a second frame cut off at the bottom. */

.hero-copy {
  max-width: 620px;
}

.plus-logo {
  width: 100%;
  max-width: 340px;
  height: auto;
}

.plus-teaser--compact .plus-logo {
  max-width: 280px;
}

.benefits {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px 32px;
}

.benefit-k {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgb(var(--v-theme-primary));
  margin-bottom: 6px;
}

.benefit-t {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.benefit-d {
  font-size: 0.875rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
