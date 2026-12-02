<script setup lang="ts">
import { computed, ref } from "vue";
import type { ApexOptions } from "apexcharts";
import VueApexCharts from "vue3-apexcharts";
import type { ChartSegment } from "@/types";
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
} from "@/utils/format";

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

const chartRef = ref<InstanceType<typeof VueApexCharts> | null>(null);
const hiddenLabels = ref<Set<string>>(new Set());
const hoveredLabel = ref<string | null>(null);
const hoveredIndex = ref<number | null>(null);

// En donut, series debe mantener valores numéricos
const series = computed<number[]>(() => props.data.map((item) => item.value));

// Total de segmentos visibles para calcular porcentajes coherentes al ocultar series
const activeTotal = computed(() =>
  props.data.reduce(
    (sum, item) =>
      !hiddenLabels.value.has(item.label) && item.value > 0
        ? sum + item.value
        : sum,
    0,
  ),
);

const donutSize = computed<string>(() => {
  const clampedThickness = Math.min(
    Math.max(props.thickness, 4),
    props.size / 2 - 4,
  );
  const innerDiameter = Math.max(
    (props.size - clampedThickness * 2) / props.size,
    0.2,
  );
  return `${Math.round(innerDiameter * 100)}%`;
});

function syncHiddenSeries() {
  const chart = chartRef.value?.chart;
  if (!chart) return;
  props.data.forEach((item) => {
    const isHidden = hiddenLabels.value.has(item.label);
    // Sincroniza visibilidad de forma segura con la API de ApexCharts
    if (isHidden) {
      chart.hideSeries(item.label);
    } else {
      chart.showSeries(item.label);
    }
  });
}

function toggleLegendItem(label: string) {
  const next = new Set(hiddenLabels.value);
  if (next.has(label)) {
    next.delete(label);
  } else {
    next.add(label);
  }
  hiddenLabels.value = next;

  chartRef.value?.chart?.toggleSeries(label);
}

function handleLegendEnter(index: number, label: string) {
  if (hiddenLabels.value.has(label)) return;
  hoveredIndex.value = index;
}

function handleLegendLeave() {
  hoveredIndex.value = null;
}

function getPercent(value: number, label: string): string {
  if (hiddenLabels.value.has(label) || activeTotal.value <= 0) {
    return formatPercent(0);
  }
  return formatPercent((value / activeTotal.value) * 100);
}

const chartOptions = computed<ApexOptions>(() => ({
  chart: {
    type: "donut",
    width: props.size,
    fontFamily: "inherit",
    events: {
      legendClick: (_chartContext, seriesIndex: number) => {
        const label = props.data[seriesIndex]?.label;
        if (!label) return false;
        const next = new Set(hiddenLabels.value);
        if (next.has(label)) next.delete(label);
        else next.add(label);
        hiddenLabels.value = next;
        return false;
      },
    },
  },
  stroke: {
    show: true,
    width: 1,
    colors: ["oklch(90% 0 0)"],
  },

  labels: props.data.map((item) => item.label),
  colors: props.data.map((item) => item.color),
  legend: {
    show: false,
  },
  dataLabels: {
    enabled: false,
    formatter: (val: number) => formatCompactCurrency(val),
  },
  tooltip: {
    y: {
      formatter: (value: number) => formatCompactCurrency(value),
    },
  },
  plotOptions: {
    pie: {
      donut: {
        size: donutSize.value,
        labels: {
          show: Boolean(props.centerLabel || props.centerValue),
          value: {
            color: "#FFFFFF",
            fontSize: "18px",
            fontWeight: "bold",
            formatter: () => {
              return formatCompactCurrency(activeTotal.value);
            },
          },
          total: {
            show: Boolean(
              props.centerLabel || props.centerValue || activeTotal.value > 0,
            ),
            label: props.centerLabel || "Total",
            color: "oklch(80% 0.01 258.338)",
            fontSize: "16px",
            formatter: () => {
              return formatCompactCurrency(activeTotal.value);
            },
          },
        },
      },
    },
  },
  responsive: [
    {
      breakpoint: 480,
      options: {
        chart: {
          width: Math.min(props.size, 320),
        },
      },
    },
  ],
}));
</script>

<template>
  <div
    class="donut-container flex justify-center"
    :data-hovered-index="hoveredIndex ?? ''"
  >
    <VueApexCharts
      ref="chartRef"
      type="donut"
      :width="props.size"
      :options="chartOptions"
      :series="series"
    />
  </div>

  <ul v-if="showLegend" class="w-full space-y-2.5 mt-5">
    <li
      v-for="(item, index) in props.data"
      :key="item.label"
      role="button"
      tabindex="0"
      class="flex cursor-pointer items-center justify-between gap-3 rounded-md px-1.5 py-1 text-sm transition-opacity select-none"
      :class="{
        'opacity-40 line-through': hiddenLabels.has(item.label),
        'bg-white/5': hoveredIndex === index && !hiddenLabels.has(item.label),
      }"
      @click="toggleLegendItem(item.label)"
      @keydown.enter.prevent="toggleLegendItem(item.label)"
      @keydown.space.prevent="toggleLegendItem(item.label)"
      @mouseenter="handleLegendEnter(index, item.label)"
      @mouseleave="handleLegendLeave"
    >
      <span class="flex min-w-0 items-center gap-2">
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="{ backgroundColor: item.color }"
        />
        <span class="truncate text-gray-500">{{ item.label }}</span>
      </span>
      <span class="shrink-0 text-right">
        <span class="font-medium text-white">{{
          formatCurrency(item.value)
        }}</span>
        <span class="ml-4 text-gray-500">{{
          getPercent(item.value, item.label)
        }}</span>
      </span>
    </li>
    <li v-if="!props.data.length" class="text-sm text-gray-500">
      Todavía no hay datos para mostrar.
    </li>
  </ul>
</template>

<style scoped></style>
