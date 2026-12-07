<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowDownLeftIcon,
  ArrowPathIcon,
  ArrowUpRightIcon,
  ArrowUpTrayIcon,
  BanknotesIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  ScaleIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/vue/24/outline";
import TransactionFormModal from "@/components/transactions/TransactionFormModal.vue";
import TransactionImportModal from "@/components/transactions/TransactionImportModal.vue";
import AppButton from "@/components/ui/AppButton.vue";
import CategoryIcon from "@/components/ui/CategoryIcon.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import PageHeader from "@/components/ui/PageHeader.vue";
import StatCard from "@/components/ui/StatCard.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage } from "@/services";
import { useCategoriesStore } from "@/stores/categories";
import { useTransactionsStore } from "@/stores/transactions";
import type { Transaction } from "@/types";
import { currentMonth, formatDate } from "@/utils/date";
import { formatCurrency } from "@/utils/format";

const transactionsStore = useTransactionsStore();
const categoriesStore = useCategoriesStore();
const toast = useToast();
const route = useRoute();
const router = useRouter();

const showForm = ref(false);
const showImport = ref(false);
const editing = ref<Transaction | null>(null);
const showDelete = ref(false);
const deleting = ref<Transaction | null>(null);

const categoryFilterOptions = computed(() => {
  if (transactionsStore.filters.type === "income") {
    return categoriesStore.incomeCategories;
  }
  if (transactionsStore.filters.type === "expense") {
    return categoriesStore.expenseCategories;
  }
  return categoriesStore.items;
});

const hasFilters = computed(
  () =>
    Boolean(transactionsStore.filters.search) ||
    transactionsStore.filters.type !== "all" ||
    transactionsStore.filters.categoryId !== null ||
    transactionsStore.filters.month !== currentMonth(),
);

const deleteMessage = computed(() => {
  if (!deleting.value) return "";
  return `Se eliminará «${deleting.value.description}» por ${formatCurrency(
    deleting.value.amount,
  )}. Esta acción no se puede deshacer.`;
});

const paginatedView = computed(() =>
  transactionsStore.paginated.map((transaction) => ({
    transaction,
    category: categoriesStore.byId(transaction.categoryId),
  })),
);

watch(
  () => transactionsStore.filters.type,
  () => {
    if (!transactionsStore.filters.categoryId) return;
    const category = categoriesStore.byId(transactionsStore.filters.categoryId);
    if (
      !category ||
      (transactionsStore.filters.type !== "all" &&
        category.type !== transactionsStore.filters.type)
    ) {
      transactionsStore.filters.categoryId = null;
    }
  },
);

function openCreate() {
  editing.value = null;
  showForm.value = true;
}

function openEdit(transaction: Transaction) {
  editing.value = transaction;
  showForm.value = true;
}

function openDelete(transaction: Transaction) {
  deleting.value = transaction;
  showDelete.value = true;
}

async function handleDelete() {
  if (!deleting.value) return;
  try {
    await transactionsStore.remove(deleting.value.id);
    toast.success("Transacción eliminada");
    showDelete.value = false;
    deleting.value = null;
  } catch (err) {
    toast.error(getErrorMessage(err, "No se pudo eliminar la transacción"));
  }
}

onMounted(async () => {
  await Promise.all([transactionsStore.fetchAll(), categoriesStore.fetchAll()]);

  if (route.query.new === "1") {
    openCreate();
    void router.replace({ name: "transactions" });
  }
});
</script>

<template>
  <div>
    <PageHeader
      title="Transacciones"
      subtitle="Registra y consulta todos tus ingresos y gastos."
    >
      <template #actions>
        <AppButton variant="secondary" @click="showImport = true">
          <ArrowUpTrayIcon class="size-4" />
          Importar CSV
        </AppButton>
        <AppButton @click="openCreate">
          <PlusIcon class="size-4" />
          Nueva transacción
        </AppButton>
      </template>
    </PageHeader>

    <!-- Resumen del filtro actual -->
    <div class="mt-6 grid gap-4 sm:grid-cols-3">
      <StatCard
        label="Ingresos"
        :value="formatCurrency(transactionsStore.summary.income)"
        :hint="`${transactionsStore.summary.count} movimientos`"
        :icon="ArrowDownLeftIcon"
        tone="emerald"
      />
      <StatCard
        label="Gastos"
        :value="formatCurrency(transactionsStore.summary.expense)"
        hint="Según los filtros aplicados"
        :icon="ArrowUpRightIcon"
        tone="rose"
      />
      <StatCard
        label="Balance"
        :value="formatCurrency(transactionsStore.summary.balance)"
        hint="Ingresos − gastos"
        :icon="ScaleIcon"
        tone="indigo"
      />
    </div>

    <!-- Filtros -->
    <div class="mt-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div class="grid sm:grid-cols-4 gap-3">
        <div class="relative w-full">
          <MagnifyingGlassIcon
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
          />
          <input
            v-model="transactionsStore.filters.search"
            type="search"
            placeholder="Buscar por descripción..."
            class="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          v-if="hasFilters"
          type="button"
          class="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          @click="transactionsStore.resetFilters()"
        >
          <XMarkIcon class="size-4" />
          Limpiar
        </button>

        <select
          v-model="transactionsStore.filters.type"
          class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="all">Todos los tipos</option>
          <option value="income">Ingresos</option>
          <option value="expense">Gastos</option>
        </select>

        <select
          v-model="transactionsStore.filters.categoryId"
          class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option :value="null">Todas las categorías</option>
          <option
            v-for="category in categoryFilterOptions"
            :key="category.id"
            :value="category.id"
          >
            {{ category.name }}
          </option>
        </select>

        <input
          v-model="transactionsStore.filters.month"
          type="month"
          class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>
    </div>

    <div
      v-if="transactionsStore.error"
      class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ transactionsStore.error }}
    </div>

    <!-- Listado -->
    <div
      class="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
    >
      <div
        class="flex items-center justify-between border-b border-gray-100 px-5 py-4"
      >
        <h2 class="text-sm font-semibold text-gray-900">Movimientos</h2>
        <span class="text-xs text-gray-500">
          {{ transactionsStore.filtered.length }} resultados
        </span>
      </div>

      <div
        v-if="transactionsStore.loading"
        class="flex items-center justify-center gap-2 px-6 py-16 text-sm text-gray-500"
      >
        <ArrowPathIcon class="size-5 animate-spin text-indigo-500" />
        Cargando transacciones...
      </div>

      <template v-else-if="transactionsStore.filtered.length">
        <!-- Tabla escritorio -->
        <div class="hidden md:block">
          <table class="min-w-full divide-y divide-gray-700">
            <thead class="bg-gray-50/70">
              <tr>
                <th
                  class="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                >
                  Fecha
                </th>
                <th
                  class="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                >
                  Descripción
                </th>
                <th
                  class="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                >
                  Categoría
                </th>
                <th
                  class="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                >
                  Tipo
                </th>
                <th
                  class="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                >
                  Importe
                </th>
                <th
                  class="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                >
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-700">
              <tr
                v-for="{ transaction, category } in paginatedView"
                :key="transaction.id"
                class="transition-colors hover:bg-white/4"
              >
                <td class="whitespace-nowrap px-5 py-3.5 text-sm text-gray-500">
                  {{ formatDate(transaction.date) }}
                </td>
                <td class="px-5 py-3.5">
                  <p class="text-sm font-medium text-gray-900">
                    {{ transaction.description }}
                  </p>
                  <p
                    v-if="transaction.notes"
                    class="mt-0.5 max-w-xs truncate text-xs text-gray-400"
                  >
                    {{ transaction.notes }}
                  </p>
                </td>
                <td class="whitespace-nowrap px-5 py-3.5">
                  <div v-if="category" class="flex items-center gap-2">
                    <CategoryIcon :category="category" size="sm" />
                    <span class="text-sm text-gray-700">
                      {{ category.name }}
                    </span>
                  </div>
                  <span v-else class="text-sm text-gray-400"
                    >Sin categoría</span
                  >
                </td>
                <td class="whitespace-nowrap px-5 py-3.5">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    :class="
                      transaction.type === 'income'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    "
                  >
                    <span
                      class="size-1.5 rounded-full"
                      :class="
                        transaction.type === 'income'
                          ? 'bg-emerald-500'
                          : 'bg-rose-500'
                      "
                    />
                    {{ transaction.type === "income" ? "Ingreso" : "Gasto" }}
                  </span>
                </td>
                <td
                  class="whitespace-nowrap px-5 py-3.5 text-right text-sm font-semibold"
                  :class="
                    transaction.type === 'income'
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  "
                >
                  {{ transaction.type === "income" ? "+" : "−"
                  }}{{ formatCurrency(transaction.amount) }}
                </td>
                <td class="whitespace-nowrap px-5 py-3.5 text-right">
                  <div class="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                      title="Editar"
                      @click="openEdit(transaction)"
                    >
                      <PencilSquareIcon class="size-4" />
                    </button>
                    <button
                      type="button"
                      class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Eliminar"
                      @click="openDelete(transaction)"
                    >
                      <TrashIcon class="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tarjetas móvil -->
        <ul class="divide-y divide-gray-700 md:hidden">
          <li
            v-for="{ transaction, category } in paginatedView"
            :key="transaction.id"
            class="px-4 py-4 transition-colors hover:bg-white/4"
          >
            <div class="flex items-start gap-3">
              <CategoryIcon v-if="category" :category="category" size="md" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-gray-900">
                  {{ transaction.description }}
                </p>
                <p class="mt-0.5 text-xs text-gray-500">
                  {{ category?.name ?? "Sin categoría" }}
                  · {{ formatDate(transaction.date) }}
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
            </div>
            <div class="mt-3 flex justify-end gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                @click="openEdit(transaction)"
              >
                <PencilSquareIcon class="size-3.5" />
                Editar
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                @click="openDelete(transaction)"
              >
                <TrashIcon class="size-3.5" />
                Eliminar
              </button>
            </div>
          </li>
        </ul>

        <!-- Paginación -->
        <div
          class="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-3.5 sm:flex-row"
        >
          <p class="text-xs text-gray-500">
            Página {{ transactionsStore.page }} de
            {{ transactionsStore.totalPages }}
          </p>
          <div class="flex items-center gap-2">
            <AppButton
              variant="secondary"
              size="sm"
              :disabled="transactionsStore.page <= 1"
              @click="transactionsStore.page--"
            >
              Anterior
            </AppButton>
            <AppButton
              variant="secondary"
              size="sm"
              :disabled="transactionsStore.page >= transactionsStore.totalPages"
              @click="transactionsStore.page++"
            >
              Siguiente
            </AppButton>
          </div>
        </div>
      </template>

      <EmptyState
        v-else
        title="No hay transacciones"
        description="No se han encontrado movimientos con los filtros actuales. Crea una transacción o limpia los filtros."
        :icon="BanknotesIcon"
      >
        <template #action>
          <AppButton @click="openCreate">
            <PlusIcon class="size-4" />
            Nueva transacción
          </AppButton>
        </template>
      </EmptyState>
    </div>

    <TransactionFormModal v-model="showForm" :transaction="editing" />

    <TransactionImportModal v-model="showImport" />

    <ConfirmDialog
      v-model="showDelete"
      title="Eliminar transacción"
      :message="deleteMessage"
      confirm-label="Eliminar"
      :loading="transactionsStore.saving"
      @confirm="handleDelete"
    />
  </div>
</template>
