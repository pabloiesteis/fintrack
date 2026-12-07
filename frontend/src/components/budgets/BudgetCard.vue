<script setup lang="ts">
import { computed } from "vue";
import {
  PencilSquareIcon,
  TagIcon,
  TrashIcon,
} from "@heroicons/vue/24/outline";
import CategoryIcon from "@/components/ui/CategoryIcon.vue";
import ProgressBar from "@/components/ui/ProgressBar.vue";
import type { BudgetWithProgress } from "@/types";
import { formatCurrency, formatPercent } from "@/utils/format";

const props = defineProps<{
  budget: BudgetWithProgress;
}>();

const emit = defineEmits<{ edit: []; delete: [] }>();

const statusConfig = computed(
  () =>
    ({
      ok: { label: "En curso", classes: "bg-emerald-50 text-emerald-700" },
      warning: {
        label: "Cerca del límite",
        classes: "bg-amber-50 text-amber-700",
      },
      over: { label: "Excedido", classes: "bg-rose-50 text-rose-700" },
    })[props.budget.status],
);
</script>

<template>
  <article class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <CategoryIcon v-if="budget.category" :category="budget.category" />
        <span
          v-else
          class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400"
        >
          <TagIcon class="size-4.5" />
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-gray-900">
            {{ budget.category?.name ?? "Categoría" }}
          </p>
          <span
            class="mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium"
            :class="statusConfig.classes"
          >
            {{ statusConfig.label }}
          </span>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-1">
        <button
          type="button"
          class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          title="Editar presupuesto"
          @click="emit('edit')"
        >
          <PencilSquareIcon class="size-4" />
        </button>
        <button
          type="button"
          class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
          title="Eliminar presupuesto"
          @click="emit('delete')"
        >
          <TrashIcon class="size-4" />
        </button>
      </div>
    </div>

    <div class="mt-5">
      <div class="flex items-end justify-between gap-2">
        <p class="text-xl font-semibold tracking-tight text-gray-900">
          {{ formatCurrency(budget.spent) }}
        </p>
        <p class="text-sm text-gray-500">
          de {{ formatCurrency(budget.amount) }}
        </p>
      </div>
      <div class="mt-2">
        <ProgressBar :value="budget.percent" size="md" />
      </div>
      <div class="mt-2 flex items-center justify-between text-xs">
        <span :class="budget.remaining < 0 ? 'text-rose-600' : 'text-gray-500'">
          {{
            budget.remaining < 0
              ? `Excedido en ${formatCurrency(Math.abs(budget.remaining))}`
              : `Quedan ${formatCurrency(budget.remaining)}`
          }}
        </span>
        <span
          class="font-medium"
          :class="
            budget.status === 'over'
              ? 'text-rose-600'
              : budget.status === 'warning'
                ? 'text-amber-600'
                : 'text-emerald-600'
          "
        >
          {{ formatPercent(budget.percent) }}
        </span>
      </div>
    </div>
  </article>
</template>
