<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowPathIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  CubeIcon,
  CurrencyDollarIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  WalletIcon,
} from "@heroicons/vue/24/outline";
import InvestmentFormModal from "@/components/investments/InvestmentFormModal.vue";
import AppButton from "@/components/ui/AppButton.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import DonutChart from "@/components/ui/DonutChart.vue";
import DonutApexChart from "@/components/ui/DonutApexChart.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import PageHeader from "@/components/ui/PageHeader.vue";
import StatCard from "@/components/ui/StatCard.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage, isMockMode } from "@/services";
import { useInvestmentsStore } from "@/stores/investments";
import type { Investment, InvestmentType } from "@/types";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/utils/format";

const investmentsStore = useInvestmentsStore();
const toast = useToast();
const route = useRoute();
const router = useRouter();

const showForm = ref(false);
const editing = ref<Investment | null>(null);
const showDelete = ref(false);
const deleting = ref<Investment | null>(null);

const typeConfig: Record<InvestmentType, { label: string; classes: string }> = {
  stock: { label: "Acción", classes: "bg-indigo-50 text-indigo-700" },
  etf: { label: "ETF", classes: "bg-sky-50 text-sky-700" },
  crypto: { label: "Cripto", classes: "bg-amber-50 text-amber-700" },
};

const rows = computed(() =>
  investmentsStore.items.map((item) => {
    const invested = item.quantity * item.buyPrice;
    const value = item.quantity * item.currentPrice;
    const profitLoss = value - invested;
    return {
      ...item,
      invested,
      value,
      profitLoss,
      profitLossPercent: invested > 0 ? (profitLoss / invested) * 100 : 0,
    };
  }),
);

const totals = computed(() => investmentsStore.totals);
const isPositive = computed(() => totals.value.profitLoss >= 0);

const deleteMessage = computed(() => {
  if (!deleting.value) return "";
  return `Se eliminará la posición de ${deleting.value.symbol} (${formatNumber(
    deleting.value.quantity,
  )} unidades). Esta acción no se puede deshacer.`;
});

function openCreate() {
  editing.value = null;
  showForm.value = true;
}

function openEdit(investment: Investment) {
  editing.value = investment;
  showForm.value = true;
}

function openDelete(investment: Investment) {
  deleting.value = investment;
  showDelete.value = true;
}

async function handleDelete() {
  if (!deleting.value) return;
  try {
    await investmentsStore.remove(deleting.value.id);
    toast.success("Posición eliminada");
    showDelete.value = false;
    deleting.value = null;
  } catch (err) {
    toast.error(getErrorMessage(err, "No se pudo eliminar la posición"));
  }
}

async function refreshQuotes() {
  try {
    await investmentsStore.refreshQuotes();
    toast.success("Cotizaciones actualizadas");
  } catch (err) {
    toast.error(
      getErrorMessage(err, "No se pudieron actualizar las cotizaciones"),
    );
  }
}

onMounted(async () => {
  await investmentsStore.fetchAll();

  if (route.query.new === "1") {
    openCreate();
    void router.replace({ name: "investments" });
  }
});
</script>

<template>
  <div>
    <PageHeader
      title="Inversiones"
      subtitle="Registra tus posiciones y sigue su rentabilidad."
    >
      <template #actions>
        <AppButton
          variant="secondary"
          :loading="investmentsStore.refreshing"
          @click="refreshQuotes"
        >
          <ArrowPathIcon class="size-4" />
          Actualizar cotizaciones
        </AppButton>
        <AppButton @click="openCreate">
          <PlusIcon class="size-4" />
          Nueva posición
        </AppButton>
      </template>
    </PageHeader>

    <div
      v-if="isMockMode"
      class="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
    >
      Las cotizaciones son simuladas. La integración real con CoinGecko se
      conectará a través del backend.
    </div>

    <div
      v-if="investmentsStore.error"
      class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ investmentsStore.error }}
    </div>

    <!-- Resumen de cartera -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Capital invertido"
        :value="formatCurrency(totals.invested)"
        :hint="`${totals.positions} posiciones`"
        :icon="WalletIcon"
        tone="indigo"
      />
      <StatCard
        label="Valor actual"
        :value="formatCurrency(totals.value)"
        hint="Según la última cotización"
        :icon="CurrencyDollarIcon"
        tone="blue"
      />
      <StatCard
        label="Plusvalía / minusvalía"
        :value="formatCurrency(totals.profitLoss)"
        hint="Sobre el capital invertido"
        :icon="isPositive ? ArrowTrendingUpIcon : ArrowTrendingDownIcon"
        :tone="isPositive ? 'emerald' : 'rose'"
        :trend="isPositive ? 'up' : 'down'"
        :trend-label="formatPercent(totals.profitLossPercent, true)"
      />
      <StatCard
        label="Posiciones"
        :value="String(totals.positions)"
        hint="Activos en cartera"
        :icon="CubeIcon"
        tone="violet"
      />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <!-- Posiciones -->
      <div
        class="overflow-hidden rounded-2xl border border-gray-200 shadow-sm xl:col-span-2"
      >
        <div
          class="flex items-center justify-between border-b border-gray-200 px-5 py-4"
        >
          <h2 class="text-sm font-semibold text-gray-900">Posiciones</h2>
          <span class="text-xs text-gray-500">{{ rows.length }} activos</span>
        </div>

        <div
          v-if="investmentsStore.loading"
          class="flex items-center justify-center gap-2 px-6 py-16 text-sm text-gray-500"
        >
          <ArrowPathIcon class="size-5 animate-spin text-indigo-500" />
          Cargando cartera...
        </div>

        <template v-else-if="rows.length">
          <div class="hidden overflow-x-auto md:block">
            <table class="min-w-full divide-y divide-white/8">
              <thead class="bg-gray-50/70">
                <tr>
                  <th
                    class="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Activo
                  </th>
                  <th
                    class="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Cantidad
                  </th>
                  <th
                    class="hidden px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 lg:table-cell"
                  >
                    Compra
                  </th>
                  <th
                    class="hidden px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 lg:table-cell"
                  >
                    Actual
                  </th>
                  <th
                    class="hidden px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 2xl:table-cell"
                  >
                    Invertido
                  </th>
                  <th
                    class="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Valor
                  </th>
                  <th
                    class="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                  >
                    P/L
                  </th>
                  <th
                    class="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/8">
                <tr
                  v-for="item in rows"
                  :key="item.id"
                  class="transition-colors hover:bg-white/4 border-t border-gray-100"
                >
                  <td class="px-5 py-3.5">
                    <div class="flex items-center gap-3">
                      <span
                        class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-[11px] font-bold text-white"
                      >
                        {{ item.symbol.slice(0, 4) }}
                      </span>
                      <div class="min-w-0">
                        <p class="text-sm font-medium text-gray-900">
                          {{ item.symbol }}
                        </p>
                        <p class="max-w-40 truncate text-xs text-gray-500">
                          {{ item.name }}
                        </p>
                      </div>
                      <span
                        class="ml-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                        :class="typeConfig[item.type].classes"
                      >
                        {{ typeConfig[item.type].label }}
                      </span>
                    </div>
                  </td>
                  <td
                    class="whitespace-nowrap px-4 py-3.5 text-right text-sm text-gray-700"
                  >
                    {{ formatNumber(item.quantity) }}
                  </td>
                  <td
                    class="hidden whitespace-nowrap px-4 py-3.5 text-right text-sm text-gray-700 lg:table-cell"
                  >
                    {{ formatCurrency(item.buyPrice) }}
                  </td>
                  <td
                    class="hidden whitespace-nowrap px-4 py-3.5 text-right text-sm text-gray-700 lg:table-cell"
                  >
                    {{ formatCurrency(item.currentPrice) }}
                  </td>
                  <td
                    class="hidden whitespace-nowrap px-4 py-3.5 text-right text-sm text-gray-700 2xl:table-cell"
                  >
                    {{ formatCurrency(item.invested) }}
                  </td>
                  <td
                    class="whitespace-nowrap px-4 py-3.5 text-right text-sm font-medium text-gray-900"
                  >
                    {{ formatCurrency(item.value) }}
                  </td>
                  <td class="whitespace-nowrap px-4 py-3.5 text-right">
                    <p
                      class="text-sm font-semibold"
                      :class="
                        item.profitLoss >= 0
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                      "
                    >
                      {{ formatCurrency(item.profitLoss) }}
                    </p>
                    <p
                      class="text-[11px]"
                      :class="
                        item.profitLoss >= 0
                          ? 'text-emerald-500'
                          : 'text-rose-500'
                      "
                    >
                      {{ formatPercent(item.profitLossPercent, true) }}
                    </p>
                  </td>
                  <td class="whitespace-nowrap px-4 py-3.5 text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                        title="Editar"
                        @click="openEdit(item)"
                      >
                        <PencilSquareIcon class="size-4" />
                      </button>
                      <button
                        type="button"
                        class="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        title="Eliminar"
                        @click="openDelete(item)"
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
          <ul class="divide-y divide-white/8 md:hidden">
            <li
              v-for="item in rows"
              :key="item.id"
              class="px-4 py-4 transition-colors hover:bg-white/4"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="flex min-w-0 items-center gap-3">
                  <span
                    class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-[11px] font-bold text-white"
                  >
                    {{ item.symbol.slice(0, 4) }}
                  </span>
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-gray-900">
                      {{ item.symbol }}
                    </p>
                    <p class="truncate text-xs text-gray-500">
                      {{ item.name }}
                    </p>
                  </div>
                </div>
                <span
                  class="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  :class="typeConfig[item.type].classes"
                >
                  {{ typeConfig[item.type].label }}
                </span>
              </div>

              <div class="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p class="text-gray-500">Cantidad</p>
                  <p class="font-medium text-gray-800">
                    {{ formatNumber(item.quantity) }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-gray-500">Valor actual</p>
                  <p class="font-medium text-gray-800">
                    {{ formatCurrency(item.value) }}
                  </p>
                </div>
                <div>
                  <p class="text-gray-500">Precio compra</p>
                  <p class="font-medium text-gray-800">
                    {{ formatCurrency(item.buyPrice) }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-gray-500">P/L</p>
                  <p
                    class="font-semibold"
                    :class="
                      item.profitLoss >= 0
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    "
                  >
                    {{ formatCurrency(item.profitLoss) }}
                    ({{ formatPercent(item.profitLossPercent, true) }})
                  </p>
                </div>
              </div>

              <div class="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                  @click="openEdit(item)"
                >
                  <PencilSquareIcon class="size-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  @click="openDelete(item)"
                >
                  <TrashIcon class="size-3.5" />
                  Eliminar
                </button>
              </div>
            </li>
          </ul>
        </template>

        <EmptyState
          v-else
          title="Tu cartera está vacía"
          description="Añade tu primera posición para empezar a calcular su valor y rentabilidad."
          :icon="CurrencyDollarIcon"
        >
          <template #action>
            <AppButton @click="openCreate">
              <PlusIcon class="size-4" />
              Añadir posición
            </AppButton>
          </template>
        </EmptyState>
      </div>

      <!-- Distribución -->
      <div class="space-y-4">
        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 class="text-sm font-semibold text-gray-900">
            Distribución de la cartera
          </h2>
          <p class="mt-0.5 text-xs text-gray-500">Por tipo de activo</p>
          <div class="mt-5">
            <DonutChart
              v-if="true"
              :data="investmentsStore.allocation"
              :size="170"
              :thickness="20"
              :center-value="formatCompactCurrency(totals.value)"
              center-label="Valor cartera"
            />
            <DonutApexChart
              v-show="true"
              :data="investmentsStore.allocation"
              :size="280"
              :thickness="40"
              :center-value="formatCurrency(totals.value)"
              center-label="Valor cartera"
            />
          </div>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 class="text-sm font-semibold text-gray-900">Resumen</h2>
          <dl class="mt-4 space-y-3 text-sm">
            <div class="flex items-center justify-between gap-3">
              <dt class="text-gray-500">Capital invertido</dt>
              <dd class="font-medium text-gray-900">
                {{ formatCurrency(totals.invested) }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-gray-500">Valor actual</dt>
              <dd class="font-medium text-gray-900">
                {{ formatCurrency(totals.value) }}
              </dd>
            </div>
            <div
              class="flex items-center justify-between gap-3 border-t border-gray-100 pt-3"
            >
              <dt class="text-gray-500">Rentabilidad</dt>
              <dd
                class="text-base font-semibold"
                :class="isPositive ? 'text-emerald-600' : 'text-rose-600'"
              >
                {{ formatCurrency(totals.profitLoss) }}
                <span class="text-xs font-medium">
                  ({{ formatPercent(totals.profitLossPercent, true) }})
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>

    <InvestmentFormModal v-model="showForm" :investment="editing" />

    <ConfirmDialog
      v-model="showDelete"
      title="Eliminar posición"
      :message="deleteMessage"
      confirm-label="Eliminar"
      :loading="investmentsStore.saving"
      @confirm="handleDelete"
    />
  </div>
</template>
