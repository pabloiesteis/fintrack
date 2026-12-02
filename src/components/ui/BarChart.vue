<script setup lang="ts">
import { computed } from "vue";
import type { MonthlySeriesPoint } from "@/types";
import { formatCompactCurrency, formatCurrency } from "@/utils/format";

const props = withDefaults(
  defineProps<{
    data: MonthlySeriesPoint[];
    height?: number;
  }>(),
  { height: 220 },
);

const max = computed(() => {
  const values = props.data.flatMap((point) => [point.income, point.expense]);
  return Math.max(1, ...values);
});

function barHeight(value: number): string {
  return `${Math.max(2, (value / max.value) * 100)}%`;
}
</script>

<template>
  <div class="h-full items-center justify-center flex flex-col">
    <div
      class="mb-4 flex self-end justify-self-end gap-4 text-xs text-gray-500"
    >
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2.5 rounded-full bg-indigo-500" />
        Ingresos
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2.5 rounded-full bg-rose-400" />
        Gastos
      </span>
    </div>

    <div class="flex gap-3 items-center w-full">
      <div
        class="flex w-12 shrink-0 flex-col justify-between pb-6 text-right text-[10px] text-gray-400"
        :style="{ height: `${height + 24}px` }"
      >
        <span>{{ formatCompactCurrency(max) }}</span>
        <span>{{ formatCompactCurrency(max / 2) }}</span>
        <span>0 €</span>
      </div>

      <div class="min-w-0 flex-1 items-center justify-center">
        <div class="relative self-center" :style="{ height: `${height}px` }">
          <div class="absolute inset-0 flex flex-col justify-between">
            <span class="border-t border-dashed border-white/8" />
            <span class="border-t border-dashed border-white/8" />
            <span class="border-t border-white/10" />
          </div>

          <div class="absolute inset-0 flex items-center justify-center gap-2">
            <div
              v-for="point in data"
              :key="point.month"
              class="group relative flex h-full flex-1 items-end justify-center gap-1"
            >
              <div
                class="w-2.5 rounded-t bg-indigo-500 transition-all duration-500 sm:w-4"
                :style="{ height: barHeight(point.income) }"
                :title="`Ingresos ${point.label}: ${formatCurrency(point.income)}`"
              />
              <div
                class="w-2.5 rounded-t bg-rose-400 transition-all duration-500 sm:w-4"
                :style="{ height: barHeight(point.expense) }"
                :title="`Gastos ${point.label}: ${formatCurrency(point.expense)}`"
              />

              <div
                class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max -translate-x-1/2 rounded-lg border border-white/10 bg-[#181826] px-2.5 py-1.5 text-[11px] shadow-lg group-hover:block"
              >
                <p class="font-medium text-zinc-100">{{ point.label }}</p>
                <p class="mt-0.5 text-indigo-300">
                  +{{ formatCurrency(point.income) }}
                </p>
                <p class="text-rose-300">
                  −{{ formatCurrency(point.expense) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-2 flex justify-around gap-2">
          <span
            v-for="point in data"
            :key="point.month"
            class="flex-1 text-center text-[11px] font-medium text-gray-500"
          >
            {{ point.label }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
