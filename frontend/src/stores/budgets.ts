import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { api, getErrorMessage } from "@/services";
import type { Budget, BudgetInput, BudgetWithProgress, Category } from "@/types";
import { currentMonth } from "@/utils/date";
import { useCategoriesStore } from "./categories";
import { useTransactionsStore } from "./transactions";

export const useBudgetsStore = defineStore("budgets", () => {
  const categoriesStore = useCategoriesStore();
  const transactionsStore = useTransactionsStore();

  const items = ref<Budget[]>([]);
  const month = ref(currentMonth());
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);

  const withProgress = computed<BudgetWithProgress[]>(() =>
    items.value
      .map((budget) => {
        const category = categoriesStore.byId(budget.categoryId);
        const spent = transactionsStore.items
          .filter(
            (transaction) =>
              transaction.type === "expense" &&
              transaction.categoryId === budget.categoryId &&
              transaction.date.startsWith(budget.month),
          )
          .reduce((sum, transaction) => sum + transaction.amount, 0);

        const percent = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
        const status: BudgetWithProgress["status"] =
          percent >= 100 ? "over" : percent >= 80 ? "warning" : "ok";

        return {
          ...budget,
          category,
          spent,
          remaining: budget.amount - spent,
          percent,
          status,
        };
      })
      .sort((a, b) => b.percent - a.percent),
  );

  const totals = computed(() => {
    const budgeted = withProgress.value.reduce((sum, budget) => sum + budget.amount, 0);
    const spent = withProgress.value.reduce((sum, budget) => sum + budget.spent, 0);
    return {
      budgeted,
      spent,
      remaining: budgeted - spent,
      percent: budgeted > 0 ? (spent / budgeted) * 100 : 0,
    };
  });

  /** Categorías de gasto que todavía no tienen presupuesto en el mes actual. */
  const availableCategories = computed<Category[]>(() =>
    categoriesStore.expenseCategories.filter(
      (category) => !items.value.some((budget) => budget.categoryId === category.id),
    ),
  );

  function byId(id: number): Budget | undefined {
    return items.value.find((budget) => budget.id === id);
  }

  async function fetchMonth(targetMonth = month.value): Promise<void> {
    month.value = targetMonth;
    loading.value = true;
    error.value = null;
    try {
      items.value = await api.budgets.list(targetMonth);
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudieron cargar los presupuestos");
    } finally {
      loading.value = false;
    }
  }

  async function create(input: BudgetInput): Promise<Budget> {
    saving.value = true;
    error.value = null;
    try {
      const budget = await api.budgets.create(input);
      if (budget.month === month.value) items.value.push(budget);
      return budget;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo crear el presupuesto");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function update(id: number, input: BudgetInput): Promise<Budget> {
    saving.value = true;
    error.value = null;
    try {
      const budget = await api.budgets.update(id, input);
      items.value = items.value.filter((item) => item.id !== id);
      if (budget.month === month.value) items.value.push(budget);
      return budget;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo actualizar el presupuesto");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function remove(id: number): Promise<void> {
    saving.value = true;
    error.value = null;
    try {
      await api.budgets.remove(id);
      items.value = items.value.filter((item) => item.id !== id);
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo eliminar el presupuesto");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  function reset(): void {
    items.value = [];
    month.value = currentMonth();
    error.value = null;
  }

  return {
    items,
    month,
    loading,
    saving,
    error,
    withProgress,
    totals,
    availableCategories,
    byId,
    fetchMonth,
    create,
    update,
    remove,
    reset,
  };
});
