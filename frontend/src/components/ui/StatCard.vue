<script setup lang="ts">
import { computed, type Component } from "vue";
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
} from "@heroicons/vue/24/outline";

type Tone =
  | "indigo"
  | "emerald"
  | "rose"
  | "amber"
  | "violet"
  | "blue"
  | "gray";

const props = withDefaults(
  defineProps<{
    label: string;
    value: string;
    hint?: string;
    icon?: Component;
    tone?: Tone;
    trend?: "up" | "down" | "neutral";
    trendLabel?: string;
    /** Indica si una subida es positiva (ingresos) o negativa (gastos). */
    goodWhen?: "up" | "down";
  }>(),
  {
    hint: "",
    tone: "indigo",
    trend: "neutral",
    trendLabel: "",
    goodWhen: "up",
  },
);

const toneClasses: Record<Tone, { icon: string; trend: string }> = {
  indigo: { icon: "bg-indigo-50 text-indigo-600", trend: "text-indigo-600" },
  emerald: {
    icon: "bg-emerald-50 text-emerald-600",
    trend: "text-emerald-600",
  },
  rose: { icon: "bg-rose-50 text-rose-600", trend: "text-rose-600" },
  amber: { icon: "bg-amber-50 text-amber-600", trend: "text-amber-600" },
  violet: { icon: "bg-violet-50 text-violet-600", trend: "text-violet-600" },
  blue: { icon: "bg-blue-50 text-blue-600", trend: "text-blue-600" },
  gray: { icon: "bg-gray-100 text-gray-600", trend: "text-gray-600" },
};

const classes = computed(() => toneClasses[props.tone]);
</script>

<template>
  <div
    class="w-full min-w-0 max-w-full rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
  >
    <div class="flex items-start justify-between gap-3">
      <p class="min-w-0 flex-1 text-sm font-medium text-gray-500">
        {{ label }}
      </p>
      <span
        v-if="icon"
        class="flex size-10 shrink-0 items-center justify-center rounded-xl"
        :class="classes.icon"
      >
        <component :is="icon" class="size-5" />
      </span>
    </div>

    <p
      class="mt-2 wrap-break-word text-2xl font-semibold tracking-tight text-gray-900"
    >
      {{ value }}
    </p>

    <div
      v-if="hint || trendLabel"
      class="mt-2 flex flex-wrap items-center gap-1.5 text-xs"
    >
      <span
        v-if="trend !== 'neutral'"
        class="inline-flex shrink-0 items-center gap-0.5 font-medium"
        :class="
          (trend === 'up') === (goodWhen === 'up')
            ? 'text-emerald-600'
            : 'text-rose-600'
        "
      >
        <ArrowUpRightIcon v-if="trend === 'up'" class="size-3.5" />
        <ArrowDownRightIcon v-else class="size-3.5" />
        {{ trendLabel }}
      </span>
      <span
        v-else-if="trendLabel"
        class="shrink-0 font-medium"
        :class="classes.trend"
      >
        {{ trendLabel }}
      </span>
      <span class="min-w-0 text-gray-500">{{ hint }}</span>
    </div>
  </div>
</template>
