import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { api, getErrorMessage } from "@/services";
import type { Category } from "@/types";

export const useCategoriesStore = defineStore("categories", () => {
  const items = ref<Category[]>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref<string | null>(null);

  const expenseCategories = computed(() =>
    items.value.filter((category) => category.type === "expense"),
  );
  const incomeCategories = computed(() =>
    items.value.filter((category) => category.type === "income"),
  );

  function byId(id: number): Category | undefined {
    return items.value.find((category) => category.id === id);
  }

  async function fetchAll(force = false): Promise<void> {
    if (loaded.value && !force) return;
    loading.value = true;
    error.value = null;
    try {
      items.value = await api.categories.list();
      loaded.value = true;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudieron cargar las categorías");
    } finally {
      loading.value = false;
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
    loaded,
    error,
    expenseCategories,
    incomeCategories,
    byId,
    fetchAll,
    reset,
  };
});
