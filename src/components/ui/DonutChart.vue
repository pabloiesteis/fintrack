<script setup lang="ts">
import { computed } from "vue";
import type { ChartSegment } from "@/types";
import { formatCurrency, formatPercent } from "@/utils/format";

const props = withDefaults(
  defineProps<{
    data: ChartSegment[];
    size?: number;
    thickness?: number;
    centerLabel?: string;
    centerValue?: string;
    showLegend?: boolean;
  }>(),
  {
    size: 190,
    thickness: 18,
    centerLabel: "",
    centerValue: "",
    showLegend: true,
  },
);

const radius = 48;
const circumference = 2 * Math.PI * radius;

const total = computed(() =>
  props.data.reduce((sum, item) => sum + (item.value > 0 ? item.value : 0), 0),
);

const segments = computed(() => {
  let offset = 0;
  return props.data
    .filter((item) => item.value > 0)
    .map((item) => {
      const length = (item.value / total.value) * circumference;
      const visible = Math.max(0, length - 2);
      const segment = {
        ...item,
        dasharray: `${visible} ${circumference - visible}`,
        dashoffset: -offset,
        percent: (item.value / total.value) * 100,
      };
      offset += length;
      return segment;
    });
});
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <div
      class="relative shrink-0"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      <svg
        viewBox="0 0 120 120"
        class="size-full -rotate-90"
        role="img"
        aria-label="Distribución"
      >
        <circle
          cx="60"
          cy="60"
          :r="radius"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          :stroke-width="thickness"
        />
        <circle
          v-for="segment in segments"
          :key="segment.label"
          cx="60"
          cy="60"
          :r="radius"
          fill="none"
          :stroke="segment.color"
          :stroke-width="thickness"
          :stroke-dasharray="segment.dasharray"
          :stroke-dashoffset="segment.dashoffset"
        />
      </svg>
      <div
        class="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span v-if="centerValue" class="text-xl font-semibold text-gray-900">
          {{ centerValue }}
        </span>
        <span
          v-if="centerLabel"
          class="mt-0.5 max-w-25 text-[11px] leading-tight text-gray-500"
        >
          {{ centerLabel }}
        </span>
        <span v-if="!centerValue && !centerLabel" class="text-sm text-gray-400"
          >Sin datos</span
        >
      </div>
    </div>

    <ul v-if="showLegend" class="w-full space-y-2.5">
      <li
        v-for="segment in segments"
        :key="segment.label"
        class="flex items-center justify-between gap-3 text-sm"
      >
        <span class="flex min-w-0 items-center gap-2">
          <span
            class="size-2.5 shrink-0 rounded-full"
            :style="{ backgroundColor: segment.color }"
          />
          <span class="truncate text-gray-600">{{ segment.label }}</span>
        </span>
        <span class="shrink-0 text-right">
          <span class="font-medium text-gray-900">{{
            formatCurrency(segment.value)
          }}</span>
          <span class="ml-1.5 text-xs text-gray-400">{{
            formatPercent(segment.percent)
          }}</span>
        </span>
      </li>
      <li v-if="!segments.length" class="text-sm text-gray-500">
        Todavía no hay datos para mostrar.
      </li>
    </ul>
  </div>
</template>
