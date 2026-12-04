<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowPathIcon,
  ArrowUpRightIcon,
  BanknotesIcon,
  ChartPieIcon,
  PlusIcon,
  ScaleIcon,
  WalletIcon,
} from "@heroicons/vue/24/outline";
import BudgetCard from "@/components/budgets/BudgetCard.vue";
import BudgetFormModal from "@/components/budgets/BudgetFormModal.vue";
import AppButton from "@/components/ui/AppButton.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import PageHeader from "@/components/ui/PageHeader.vue";
import ProgressBar from "@/components/ui/ProgressBar.vue";
import StatCard from "@/components/ui/StatCard.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage } from "@/services";
import { useBudgetsStore } from "@/stores/budgets";
import { useCategoriesStore } from "@/stores/categories";
import { useTransactionsStore } from "@/stores/transactions";
import type { Budget } from "@/types";
import { formatMonth } from "@/utils/date";
import { formatCurrency, formatPercent } from "@/utils/format";

const budgetsStore = useBudgetsStore();
const categoriesStore = useCategoriesStore();
const transactionsStore = useTransactionsStore();
const toast = useToast();
const route = useRoute();
const router = useRouter();

const showForm = ref(false);
const editing = ref<Budget | null>(null);
const showDelete = ref(false);
const deleting = ref<Budget | null>(null);

const selectedMonth = computed({
  get: () => budgetsStore.month,
  set: (value: string) => {
    if (value) void budgetsStore.fetchMonth(value);
  },
});

const monthLabel = computed(() => formatMonth(budgetsStore.month));

const budgetCards = computed(() =>
  [...budgetsStore.withProgress].sort((a, b) => a.id - b.id),
);

const budgetOrder = computed(() => {
  const order = new Map<number, number>();
  [...budgetsStore.withProgress]
    .sort((a, b) => b.percent - a.percent)
    .forEach((budget, index) => order.set(budget.id, index));
  return order;
});

const deleteMessage = computed(() => {
  if (!deleting.value) return "";
  const category = categoriesStore.byId(deleting.value.categoryId);
  return `Se eliminará el presupuesto de ${
    category?.name ?? "esta categoría"
  } para ${formatMonth(deleting.value.month)}. Las transacciones no se verán afectadas.`;
});

function openCreate() {
  editing.value = null;
  showForm.value = true;
}

function openEdit(budget: Budget) {
  editing.value = budget;
  showForm.value = true;
}

function openDelete(budget: Budget) {
  deleting.value = budget;
  showDelete.value = true;
}

async function handleDelete() {
  if (!deleting.value) return;
  try {
    await budgetsStore.remove(deleting.value.id);
    toast.success("Presupuesto eliminado");
    showDelete.value = false;
    deleting.value = null;
  } catch (err) {
    toast.error(getErrorMessage(err, "No se pudo eliminar el presupuesto"));
  }
}

onMounted(async () => {
  await Promise.all([
    categoriesStore.fetchAll(),
    transactionsStore.fetchAll(),
    budgetsStore.fetchMonth(),
  ]);

  if (route.query.new === "1") {
    openCreate();
    void router.replace({ name: "budgets" });
  }
});
</script>

<template>
  <div>
    <PageHeader
      title="Presupuestos"
      subtitle="Define límites de gasto y comprueba su grado de cumplimiento."
    >
      <template #actions>
        <input
          v-model="selectedMonth"
          type="month"
          class="rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <AppButton @click="openCreate">
          <PlusIcon class="size-4" />
          Nuevo presupuesto
        </AppButton>
      </template>
    </PageHeader>

    <div class="mt-2 text-sm text-gray-500">
      Mostrando los presupuestos de
      <span class="font-medium text-gray-700">{{ monthLabel }}</span
      >.
    </div>

    <div
      v-if="budgetsStore.error"
      class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ budgetsStore.error }}
    </div>

    <!-- Resumen -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Presupuestado"
        :value="formatCurrency(budgetsStore.totals.budgeted)"
        :hint="`${budgetsStore.withProgress.length} categorías`"
        :icon="WalletIcon"
        tone="indigo"
      />
      <StatCard
        label="Gastado"
        :value="formatCurrency(budgetsStore.totals.spent)"
        hint="En categorías presupuestadas"
        :icon="ArrowUpRightIcon"
        tone="rose"
      />
      <StatCard
        label="Disponible"
        :value="formatCurrency(budgetsStore.totals.remaining)"
        :hint="
          budgetsStore.totals.remaining < 0
            ? 'Presupuesto excedido'
            : 'Margen restante'
        "
        :icon="ScaleIcon"
        :tone="budgetsStore.totals.remaining < 0 ? 'amber' : 'emerald'"
      />
      <StatCard
        label="Uso global"
        :value="formatPercent(budgetsStore.totals.percent)"
        hint="Del total presupuestado"
        :icon="ChartPieIcon"
        tone="violet"
      />
    </div>

    <!-- Progreso global -->
    <div class="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-semibold text-gray-900">Progreso global</h2>
          <p class="mt-0.5 text-xs text-gray-500">
            {{ formatCurrency(budgetsStore.totals.spent) }} de
            {{ formatCurrency(budgetsStore.totals.budgeted) }} utilizados
          </p>
        </div>
        <span
          class="rounded-full px-2.5 py-1 text-xs font-semibold"
          :class="
            budgetsStore.totals.percent >= 100
              ? 'bg-rose-50 text-rose-700'
              : budgetsStore.totals.percent >= 80
                ? 'bg-amber-50 text-amber-700'
                : 'bg-emerald-50 text-emerald-700'
          "
        >
          {{ formatPercent(budgetsStore.totals.percent) }}
        </span>
      </div>
      <div class="mt-3">
        <ProgressBar :value="budgetsStore.totals.percent" />
      </div>
    </div>

    <!-- Tarjetas -->
    <div
      v-if="budgetCards.length"
      class="mt-6 grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3"
      :class="{ 'pointer-events-none opacity-60': budgetsStore.loading }"
    >
      <BudgetCard
        v-for="budget in budgetCards"
        :key="budget.id"
        :budget="budget"
        :style="{ order: budgetOrder.get(budget.id) ?? 0 }"
        @edit="openEdit(budget)"
        @delete="openDelete(budget)"
      />
    </div>

    <div
      v-if="budgetsStore.loading"
      class="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500"
    >
      <ArrowPathIcon class="size-5 animate-spin text-indigo-500" />
      Actualizando presupuestos...
    </div>

    <div
      v-else-if="!budgetCards.length"
      class="mt-6 rounded-2xl border border-gray-200 bg-white shadow-sm"
    >
      <EmptyState
        title="Sin presupuestos para este mes"
        description="Crea un presupuesto por categoría para controlar cuánto puedes gastar y compararlo con tus movimientos reales."
        :icon="BanknotesIcon"
      >
        <template #action>
          <AppButton @click="openCreate">
            <PlusIcon class="size-4" />
            Crear presupuesto
          </AppButton>
        </template>
      </EmptyState>
    </div>

    <BudgetFormModal
      v-model="showForm"
      :budget="editing"
      :month="budgetsStore.month"
    />

    <ConfirmDialog
      v-model="showDelete"
      title="Eliminar presupuesto"
      :message="deleteMessage"
      confirm-label="Eliminar"
      :loading="budgetsStore.saving"
      @confirm="handleDelete"
    />
  </div>
</template>
