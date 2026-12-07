import { computed, reactive, ref, watch } from "vue";
import { defineStore } from "pinia";
import { api, getErrorMessage } from "@/services";
import type {
  Transaction,
  TransactionFilters,
  TransactionInput,
  TransactionType,
} from "@/types";
import { currentMonth, monthFromDate } from "@/utils/date";

const PAGE_SIZE = 8;

export const useTransactionsStore = defineStore("transactions", () => {
  const items = ref<Transaction[]>([]);
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);
  const loaded = ref(false);

  const filters = reactive<TransactionFilters>({
    search: "",
    type: "all",
    categoryId: null,
    month: currentMonth(),
  });

  const page = ref(1);

  const sorted = computed(() =>
    [...items.value].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
  );

  const filtered = computed(() => {
    const search = filters.search.trim().toLowerCase();
    return sorted.value.filter((transaction) => {
      if (filters.month && !transaction.date.startsWith(filters.month)) return false;
      if (filters.type !== "all" && transaction.type !== filters.type) return false;
      if (filters.categoryId && transaction.categoryId !== filters.categoryId) {
        return false;
      }
      if (
        search &&
        !`${transaction.description} ${transaction.notes ?? ""}`
          .toLowerCase()
          .includes(search)
      ) {
        return false;
      }
      return true;
    });
  });

  const summary = computed(() => {
    let income = 0;
    let expense = 0;
    for (const transaction of filtered.value) {
      if (transaction.type === "income") income += transaction.amount;
      else expense += transaction.amount;
    }
    return {
      count: filtered.value.length,
      income,
      expense,
      balance: income - expense,
    };
  });

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)),
  );

  const paginated = computed(() => {
    const start = (page.value - 1) * PAGE_SIZE;
    return filtered.value.slice(start, start + PAGE_SIZE);
  });

  watch(filters, () => {
    page.value = 1;
  });

  watch(totalPages, (total) => {
    if (page.value > total) page.value = total;
  });

  function resetFilters(): void {
    filters.search = "";
    filters.type = "all";
    filters.categoryId = null;
    filters.month = currentMonth();
  }

  function forMonth(month: string): Transaction[] {
    return sorted.value.filter((transaction) => monthFromDate(transaction.date) === month);
  }

  function totalsForMonth(month: string): {
    income: number;
    expense: number;
    balance: number;
  } {
    let income = 0;
    let expense = 0;
    for (const transaction of forMonth(month)) {
      if (transaction.type === "income") income += transaction.amount;
      else expense += transaction.amount;
    }
    return { income, expense, balance: income - expense };
  }

  function totalByType(month: string, type: TransactionType): number {
    return forMonth(month)
      .filter((transaction) => transaction.type === type)
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }

  async function fetchAll(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      items.value = await api.transactions.list();
      loaded.value = true;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudieron cargar las transacciones");
    } finally {
      loading.value = false;
    }
  }

  async function create(input: TransactionInput): Promise<Transaction> {
    saving.value = true;
    error.value = null;
    try {
      const transaction = await api.transactions.create(input);
      items.value.push(transaction);
      return transaction;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo crear la transacción");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function importBulk(inputs: TransactionInput[]): Promise<Transaction[]> {
    saving.value = true;
    error.value = null;
    try {
      const created = await api.transactions.importBulk(inputs);
      items.value.push(...created);
      return created;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudieron importar las transacciones");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function update(id: number, input: TransactionInput): Promise<Transaction> {
    saving.value = true;
    error.value = null;
    try {
      const transaction = await api.transactions.update(id, input);
      const index = items.value.findIndex((item) => item.id === id);
      if (index !== -1) items.value[index] = transaction;
      return transaction;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo actualizar la transacción");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function remove(id: number): Promise<void> {
    saving.value = true;
    error.value = null;
    try {
      await api.transactions.remove(id);
      items.value = items.value.filter((item) => item.id !== id);
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo eliminar la transacción");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  function reset(): void {
    items.value = [];
    loaded.value = false;
    error.value = null;
    resetFilters();
    page.value = 1;
  }

  return {
    items,
    sorted,
    loading,
    saving,
    error,
    loaded,
    filters,
    page,
    pageSize: PAGE_SIZE,
    filtered,
    paginated,
    totalPages,
    summary,
    resetFilters,
    forMonth,
    totalsForMonth,
    totalByType,
    fetchAll,
    create,
    importBulk,
    update,
    remove,
    reset,
  };
});
