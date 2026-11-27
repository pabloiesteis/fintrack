<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import {
  ArrowDownLeftIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  ArrowUpRightIcon,
  BanknotesIcon,
  ChartBarIcon,
  ChartPieIcon,
  CurrencyDollarIcon,
  PlusIcon,
  ScaleIcon,
} from "@heroicons/vue/24/outline";
import BarChart from "@/components/ui/BarChart.vue";
import CategoryIcon from "@/components/ui/CategoryIcon.vue";
import DonutChart from "@/components/ui/DonutChart.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import PageHeader from "@/components/ui/PageHeader.vue";
import ProgressBar from "@/components/ui/ProgressBar.vue";
import StatCard from "@/components/ui/StatCard.vue";
import { useBudgetsStore } from "@/stores/budgets";
import { useCategoriesStore } from "@/stores/categories";
import { useInvestmentsStore } from "@/stores/investments";
import { useTransactionsStore } from "@/stores/transactions";
import type { ChartSegment, MonthlySeriesPoint } from "@/types";
import {
  addMonths,
  currentMonth,
  formatDateShort,
  formatMonth,
  lastMonths,
} from "@/utils/date";
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
} from "@/utils/format";

const categoriesStore = useCategoriesStore();
const transactionsStore = useTransactionsStore();
const budgetsStore = useBudgetsStore();
const investmentsStore = useInvestmentsStore();

const month = ref(currentMonth());
const monthLabel = computed(() => formatMonth(month.value));
const previousMonth = computed(() => addMonths(month.value, -1));

const totals = computed(() => transactionsStore.totalsForMonth(month.value));
const previousTotals = computed(() =>
  transactionsStore.totalsForMonth(previousMonth.value),
);

const savingsRate = computed(() =>
  totals.value.income > 0
    ? (totals.value.balance / totals.value.income) * 100
    : 0,
);

function delta(current: number, previous: number): number {
  if (previous <= 0) return 0;
  return ((current - previous) / previous) * 100;
}

const incomeDelta = computed(() =>
  delta(totals.value.income, previousTotals.value.income),
);
const expenseDelta = computed(() =>
  delta(totals.value.expense, previousTotals.value.expense),
);

function trendOf(value: number): "up" | "down" | "neutral" {
  if (value > 0.05) return "up";
  if (value < -0.05) return "down";
  return "neutral";
}

const monthlySeries = computed<MonthlySeriesPoint[]>(() =>
  lastMonths(month.value, 6).map((item) => {
    const itemTotals = transactionsStore.totalsForMonth(item);
    return {
      month: item,
      label: formatMonth(item, "short").split(" ")[0] ?? item,
      income: itemTotals.income,
      expense: itemTotals.expense,
    };
  }),
);

const expenseSegments = computed<ChartSegment[]>(() => {
  const totalsByCategory = new Map<number, number>();
  for (const transaction of transactionsStore.forMonth(month.value)) {
    if (transaction.type !== "expense") continue;
    totalsByCategory.set(
      transaction.categoryId,
      (totalsByCategory.get(transaction.categoryId) ?? 0) + transaction.amount,
    );
  }

  return [...totalsByCategory.entries()]
    .map(([categoryId, value]) => {
      const category = categoriesStore.byId(categoryId);
      return {
        label: category?.name ?? "Sin categoría",
        color: category?.color ?? "#9ca3af",
        value,
      };
    })
    .sort((a, b) => b.value - a.value);
});

const recentTransactions = computed(() =>
  transactionsStore.forMonth(month.value).slice(0, 6),
);

const recentView = computed(() =>
  recentTransactions.value.map((transaction) => ({
    transaction,
    category: categoriesStore.byId(transaction.categoryId),
  })),
);

const budgetProgress = computed(() => budgetsStore.withProgress.slice(0, 5));
const portfolio = computed(() => investmentsStore.totals);
const portfolioPositive = computed(() => portfolio.value.profitLoss >= 0);

watch(month, (value) => {
  if (value) void budgetsStore.fetchMonth(value);
});

onMounted(async () => {
  await Promise.all([
    categoriesStore.fetchAll(),
    transactionsStore.fetchAll(),
    investmentsStore.fetchAll(),
    budgetsStore.fetchMonth(month.value),
  ]);
});
</script>

<template>
  <div>
    <PageHeader
      title="Dashboard"
      :subtitle="`Resumen de tus finanzas en ${monthLabel.toLowerCase()}.`"
    >
      <template #actions>
        <input
          v-model="month"
          type="month"
          :max="currentMonth()"
          class="rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <RouterLink
          to="/transactions?new=1"
          class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <PlusIcon class="size-4" />
          Nueva transacción
        </RouterLink>
      </template>
    </PageHeader>

    <!-- KPIs -->
    <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Ingresos del mes"
        :value="formatCurrency(totals.income)"
        hint="vs. mes anterior"
        :icon="ArrowDownLeftIcon"
        tone="emerald"
        :trend="trendOf(incomeDelta)"
        :trend-label="formatPercent(incomeDelta, true)"
      />
      <StatCard
        label="Gastos del mes"
        :value="formatCurrency(totals.expense)"
        hint="vs. mes anterior"
        :icon="ArrowUpRightIcon"
        tone="rose"
        :trend="trendOf(expenseDelta)"
        :trend-label="formatPercent(expenseDelta, true)"
        good-when="down"
      />
      <StatCard
        label="Balance del mes"
        :value="formatCurrency(totals.balance)"
        :hint="`Tasa de ahorro: ${formatPercent(savingsRate)}`"
        :icon="ScaleIcon"
        :tone="totals.balance >= 0 ? 'indigo' : 'amber'"
      />
      <StatCard
        label="Valor de la cartera"
        :value="formatCurrency(portfolio.value)"
        hint="Rentabilidad total"
        :icon="CurrencyDollarIcon"
        tone="violet"
        :trend="portfolioPositive ? 'up' : 'down'"
        :trend-label="formatPercent(portfolio.profitLossPercent, true)"
      />
    </div>

    <!-- Gráficos -->
    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <div
        class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-sm font-semibold text-gray-900">
              Ingresos vs. gastos
            </h2>
            <p class="mt-0.5 text-xs text-gray-500">Últimos 6 meses</p>
          </div>
          <ChartBarIcon class="size-5 text-gray-300" />
        </div>
        <div class="mt-5">
          <BarChart :data="monthlySeries" :height="210" />
        </div>
      </div>

      <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-sm font-semibold text-gray-900">
              Gastos por categoría
            </h2>
            <p class="mt-0.5 text-xs capitalize text-gray-500">
              {{ monthLabel }}
            </p>
          </div>
          <ChartPieIcon class="size-5 text-gray-300" />
        </div>
        <div class="mt-5">
          <DonutChart
            :data="expenseSegments"
            :size="170"
            :thickness="20"
            :center-value="formatCompactCurrency(totals.expense)"
            center-label="Gastos del mes"
          />
        </div>
      </div>
    </div>

    <!-- Presupuestos y cartera -->
    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <div
        class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2"
      >
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-semibold text-gray-900">Presupuestos</h2>
            <p class="mt-0.5 text-xs text-gray-500">
              {{ formatCurrency(budgetsStore.totals.spent) }} de
              {{ formatCurrency(budgetsStore.totals.budgeted) }} utilizados
            </p>
          </div>
          <RouterLink
            to="/budgets"
            class="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Ver todos
          </RouterLink>
        </div>

        <div v-if="budgetProgress.length" class="mt-4 space-y-1">
          <RouterLink
            v-for="budget in budgetProgress"
            :key="budget.id"
            to="/budgets"
            class="block rounded-xl px-3 py-3 transition-colors hover:bg-white/4"
          >
            <div class="flex items-center gap-3">
              <CategoryIcon
                v-if="budget.category"
                :category="budget.category"
                size="sm"
              />
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <p class="truncate text-sm font-medium text-gray-800">
                    {{ budget.category?.name ?? "Categoría" }}
                  </p>
                  <p class="shrink-0 text-xs text-gray-500">
                    {{ formatCurrency(budget.spent) }} /
                    {{ formatCurrency(budget.amount) }}
                  </p>
                </div>
                <div class="mt-2">
                  <ProgressBar :value="budget.percent" size="sm" />
                </div>
              </div>
              <span
                class="w-12 shrink-0 text-right text-xs font-semibold"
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
          </RouterLink>
        </div>

        <EmptyState
          v-else
          title="Sin presupuestos este mes"
          description="Crea presupuestos por categoría para controlar mejor tus gastos."
          :icon="BanknotesIcon"
        >
          <template #action>
            <RouterLink
              to="/budgets?new=1"
              class="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Crear presupuesto
            </RouterLink>
          </template>
        </EmptyState>
      </div>

      <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-semibold text-gray-900">Cartera</h2>
            <p class="mt-0.5 text-xs text-gray-500">Distribución actual</p>
          </div>
          <RouterLink
            to="/investments"
            class="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Ver detalle
          </RouterLink>
        </div>

        <div v-if="portfolio.positions" class="mt-5">
          <DonutChart
            :data="investmentsStore.allocation"
            :size="150"
            :thickness="18"
            :show-legend="false"
            :center-value="formatCompactCurrency(portfolio.value)"
            center-label="Valor"
          />
          <ul class="mt-5 space-y-2.5">
            <li
              v-for="segment in investmentsStore.allocation"
              :key="segment.label"
              class="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-white/4"
            >
              <span class="flex items-center gap-2 text-gray-600">
                <span
                  class="size-2.5 rounded-full"
                  :style="{ backgroundColor: segment.color }"
                />
                {{ segment.label }}
              </span>
              <span class="font-medium text-gray-900">{{
                formatCurrency(segment.value)
              }}</span>
            </li>
          </ul>
          <div
            class="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm"
          >
            <span class="text-gray-500">Rentabilidad</span>
            <span
              class="inline-flex items-center gap-1 font-semibold"
              :class="portfolioPositive ? 'text-emerald-600' : 'text-rose-600'"
            >
              <ArrowTrendingUpIcon v-if="portfolioPositive" class="size-4" />
              <ArrowTrendingDownIcon v-else class="size-4" />
              {{ formatCurrency(portfolio.profitLoss) }}
              ({{ formatPercent(portfolio.profitLossPercent, true) }})
            </span>
          </div>
        </div>

        <EmptyState
          v-else
          title="Sin inversiones"
          description="Añade tus posiciones para ver aquí el valor de tu cartera."
          :icon="CurrencyDollarIcon"
        >
          <template #action>
            <RouterLink
              to="/investments?new=1"
              class="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Añadir posición
            </RouterLink>
          </template>
        </EmptyState>
      </div>
    </div>

    <!-- Últimos movimientos -->
    <div class="mt-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div class="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 class="text-sm font-semibold text-gray-900">
            Últimos movimientos
          </h2>
          <p class="mt-0.5 text-xs text-gray-500">
            Los movimientos más recientes del mes
          </p>
        </div>
        <RouterLink
          to="/transactions"
          class="text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          Ver todos
        </RouterLink>
      </div>

      <ul v-if="recentView.length">
        <li
          v-for="{ transaction, category } in recentView"
          :key="transaction.id"
          class="flex items-center gap-3 px-5 py-3.5 border-t border-gray-100 transition-colors hover:bg-white/4"
        >
          <CategoryIcon v-if="category" :category="category" size="md" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-gray-900">
              {{ transaction.description }}
            </p>
            <p class="mt-0.5 text-xs text-gray-500">
              {{ category?.name ?? "Sin categoría" }}
              · {{ formatDateShort(transaction.date) }}
            </p>
          </div>
          <p
            class="shrink-0 text-sm font-semibold"
            :class="
              transaction.type === 'income'
                ? 'text-emerald-600'
                : 'text-rose-600'
            "
          >
            {{ transaction.type === "income" ? "+" : "−"
            }}{{ formatCurrency(transaction.amount) }}
          </p>
        </li>
      </ul>

      <EmptyState
        v-else
        title="Sin movimientos este mes"
        description="Registra tu primer ingreso o gasto para empezar a ver tus estadísticas."
        :icon="BanknotesIcon"
      >
        <template #action>
          <RouterLink
            to="/transactions?new=1"
            class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <PlusIcon class="size-4" />
            Nueva transacción
          </RouterLink>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
