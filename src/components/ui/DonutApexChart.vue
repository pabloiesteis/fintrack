<script setup lang="ts">
import { computed } from "vue";
import type { ApexOptions } from "apexcharts";
import VueApexCharts from "vue3-apexcharts";
import type { ChartSegment } from "@/types";
import { formatCompactCurrency } from "@/utils/format";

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

const series = computed<number[]>(() => props.data.map((item) => item.value));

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

const chartOptions = computed<ApexOptions>(() => ({
  chart: {
    type: "donut",
    width: props.size,
    fontFamily: "inherit",
  },
  labels: props.data.map((item) => item.label),
  colors: props.data.map((item) => item.color),
  legend: {
    show: props.showLegend,
    position: "bottom",
    labels: {
      colors: "#FFFFFF",
    },
  },
  dataLabels: {
    enabled: false,
  },
  plotOptions: {
    pie: {
      donut: {
        size: donutSize.value,
        labels: {
          show: Boolean(props.centerLabel || props.centerValue),
          value: {
            color: "#FFFFFF",
          },
          total: {
            show: Boolean(props.centerLabel || props.centerValue),
            label: props.centerLabel,
            formatter: () => props.centerValue,
            color: "#6a7282",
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
        legend: {
          position: "bottom",
          color: "#FFFFFF",
        },
      },
    },
  ],
}));
</script>

<template>
  <div class="flex justify-center">
    <VueApexCharts
      type="donut"
      :width="props.size"
      :options="chartOptions"
      :series="series"
    />
  </div>
</template>

<style scoped></style>
