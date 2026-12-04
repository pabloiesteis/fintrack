<script setup lang="ts">
import { computed } from "vue";

type Tone = "auto" | "indigo" | "emerald" | "amber" | "rose";

const props = withDefaults(
  defineProps<{
    value: number;
    tone?: Tone;
    size?: "sm" | "md";
  }>(),
  { tone: "auto", size: "md" },
);

const clamped = computed(() => Math.min(100, Math.max(0, props.value)));

const effectiveTone = computed<Tone>(() => {
  if (props.tone !== "auto") return props.tone;
  if (props.value >= 100) return "rose";
  if (props.value >= 80) return "amber";
  return "emerald";
});

const toneClasses: Record<Exclude<Tone, "auto">, string> = {
  indigo: "bg-indigo-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

const barClass = computed(
  () => toneClasses[effectiveTone.value as Exclude<Tone, "auto">],
);
</script>

<template>
  <div
    class="w-full overflow-hidden rounded-full bg-white/8"
    :class="size === 'sm' ? 'h-1.5' : 'h-2.5'"
    role="progressbar"
    :aria-valuenow="Math.round(value)"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div
      class="h-full rounded-full transition-all duration-500"
      :class="barClass"
      :style="{ width: `${clamped}%` }"
    />
  </div>
</template>
