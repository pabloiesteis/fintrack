import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { api, getErrorMessage } from "@/services";
import type {
  ChartSegment,
  Investment,
  InvestmentInput,
  InvestmentType,
  PortfolioTotals,
} from "@/types";

const TYPE_LABELS: Record<InvestmentType, string> = {
  stock: "Acciones",
  etf: "ETFs",
  crypto: "Criptomonedas",
};

const TYPE_COLORS: Record<InvestmentType, string> = {
  stock: "#4f46e5",
  etf: "#0ea5e9",
  crypto: "#f59e0b",
};

function sortByValue(items: Investment[]): Investment[] {
  return [...items].sort(
    (a, b) => b.quantity * b.currentPrice - a.quantity * a.currentPrice,
  );
}

export const useInvestmentsStore = defineStore("investments", () => {
  const items = ref<Investment[]>([]);
  const loading = ref(false);
  const saving = ref(false);
  const refreshing = ref(false);
  const error = ref<string | null>(null);
  const loaded = ref(false);

  const totals = computed<PortfolioTotals>(() => {
    const invested = items.value.reduce(
      (sum, item) => sum + item.quantity * item.buyPrice,
      0,
    );
    const value = items.value.reduce(
      (sum, item) => sum + item.quantity * item.currentPrice,
      0,
    );
    const profitLoss = value - invested;
    return {
      invested,
      value,
      profitLoss,
      profitLossPercent: invested > 0 ? (profitLoss / invested) * 100 : 0,
      positions: items.value.length,
    };
  });

  const allocation = computed<ChartSegment[]>(() =>
    (Object.keys(TYPE_LABELS) as InvestmentType[])
      .map((type) => ({
        label: TYPE_LABELS[type],
        color: TYPE_COLORS[type],
        value: items.value
          .filter((item) => item.type === type)
          .reduce((sum, item) => sum + item.quantity * item.currentPrice, 0),
      }))
      .filter((segment) => segment.value > 0),
  );

  function byId(id: number): Investment | undefined {
    return items.value.find((item) => item.id === id);
  }

  async function fetchAll(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      items.value = sortByValue(await api.investments.list());
      loaded.value = true;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo cargar la cartera");
    } finally {
      loading.value = false;
    }
  }

  async function create(input: InvestmentInput): Promise<Investment> {
    saving.value = true;
    error.value = null;
    try {
      const investment = await api.investments.create(input);
      items.value = sortByValue([...items.value, investment]);
      return investment;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo crear la posición");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function update(
    id: number,
    input: InvestmentInput,
  ): Promise<Investment> {
    saving.value = true;
    error.value = null;
    try {
      const investment = await api.investments.update(id, input);
      items.value = sortByValue(
        items.value.map((item) => (item.id === id ? investment : item)),
      );
      return investment;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo actualizar la posición");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function remove(id: number): Promise<void> {
    saving.value = true;
    error.value = null;
    try {
      await api.investments.remove(id);
      items.value = items.value.filter((item) => item.id !== id);
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo eliminar la posición");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function refreshQuotes(): Promise<void> {
    refreshing.value = true;
    error.value = null;
    try {
      items.value = sortByValue(await api.investments.refreshQuotes());
    } catch (err) {
      error.value = getErrorMessage(
        err,
        "No se pudieron actualizar las cotizaciones",
      );
      throw err;
    } finally {
      refreshing.value = false;
    }
  }

  function reset(): void {
    items.value = [];
    loaded.value = false;
    error.value = null;
  }

  return {
    items,
    loading,
    saving,
    refreshing,
    error,
    loaded,
    totals,
    allocation,
    byId,
    fetchAll,
    create,
    update,
    remove,
    refreshQuotes,
    reset,
  };
});
