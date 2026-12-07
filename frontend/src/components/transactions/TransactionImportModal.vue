<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  XCircleIcon,
} from "@heroicons/vue/24/outline";
import AppButton from "@/components/ui/AppButton.vue";
import AppModal from "@/components/ui/AppModal.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage } from "@/services";
import { useCategoriesStore } from "@/stores/categories";
import { useTransactionsStore } from "@/stores/transactions";
import type { Category, TransactionType } from "@/types";
import {
  buildCsvTemplate,
  parseTransactionsCsv,
  type CsvParsedRow,
} from "@/utils/csvTransactions";
import { formatDate } from "@/utils/date";
import { formatCurrency } from "@/utils/format";

const open = defineModel<boolean>({ default: false });

const categoriesStore = useCategoriesStore();
const transactionsStore = useTransactionsStore();
const toast = useToast();

const fileInput = ref<HTMLInputElement | null>(null);
const dragging = ref(false);
const parsing = ref(false);
const fileName = ref("");
const detectedDelimiter = ref(",");
const fatalError = ref("");
const submitError = ref("");
const rows = ref<CsvParsedRow[]>([]);

const validRows = computed(() => rows.value.filter((row) => row.valid));
const invalidRows = computed(() => rows.value.filter((row) => !row.valid));

const previewTotals = computed(() => {
  let income = 0;
  let expense = 0;
  for (const row of validRows.value) {
    if (row.data.type === "income") income += row.data.amount;
    else expense += row.data.amount;
  }
  return { income, expense };
});

function categoriesForType(type: TransactionType): Category[] {
  return type === "income"
    ? categoriesStore.incomeCategories
    : categoriesStore.expenseCategories;
}

function resetState() {
  dragging.value = false;
  parsing.value = false;
  fileName.value = "";
  detectedDelimiter.value = ",";
  fatalError.value = "";
  submitError.value = "";
  rows.value = [];
  if (fileInput.value) fileInput.value.value = "";
}

watch(open, (isOpen) => {
  if (isOpen) {
    resetState();
    void categoriesStore.fetchAll();
  }
});

async function handleFile(file: File | undefined) {
  if (!file) return;
  fatalError.value = "";
  submitError.value = "";

  if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
    fatalError.value = "Selecciona un archivo con extensión .csv.";
    return;
  }

  parsing.value = true;
  fileName.value = file.name;
  try {
    await categoriesStore.fetchAll();
    const result = await parseTransactionsCsv(file, categoriesStore.items);
    detectedDelimiter.value = result.delimiter;
    fatalError.value = result.fatalError ?? "";
    rows.value = result.rows;
  } finally {
    parsing.value = false;
  }
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  void handleFile(input.files?.[0]);
}

function onDrop(event: DragEvent) {
  dragging.value = false;
  void handleFile(event.dataTransfer?.files?.[0]);
}

function openPicker() {
  fileInput.value?.click();
}

function removeRow(rowNumber: number) {
  rows.value = rows.value.filter((row) => row.rowNumber !== rowNumber);
}

function onCategoryChange(row: CsvParsedRow, categoryId: number) {
  row.data.categoryId = categoryId;
  row.categoryAutoAssigned = false;
}

function downloadTemplate() {
  const csv = "\uFEFF" + buildCsvTemplate();
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "plantilla-transacciones-fintrack.csv";
  link.click();
  URL.revokeObjectURL(url);
}

async function confirmImport() {
  if (!validRows.value.length) return;
  submitError.value = "";

  try {
    const created = await transactionsStore.importBulk(
      validRows.value.map((row) => ({ ...row.data })),
    );
    toast.success(
      created.length === 1
        ? "Se importó 1 transacción"
        : `Se importaron ${created.length} transacciones`,
    );
    open.value = false;
  } catch (err) {
    submitError.value = getErrorMessage(
      err,
      "No se pudieron importar las transacciones",
    );
  }
}
</script>

<template>
  <AppModal
    v-model="open"
    title="Importar transacciones desde CSV"
    description="Sube un archivo CSV, revisa las filas detectadas y añádelas a tu historial."
    size="xl"
  >
    <div class="space-y-5">
      <!-- Zona de carga -->
      <div
        class="rounded-xl border border-dashed p-5 transition-colors"
        :class="
          dragging
            ? 'border-indigo-400 bg-indigo-500/10'
            : 'border-white/15 bg-white/2 hover:border-white/25'
        "
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="onDrop"
      >
        <input
          ref="fileInput"
          type="file"
          accept=".csv,text/csv"
          class="hidden"
          @change="onFileChange"
        />

        <div
          class="flex flex-col items-center justify-between gap-4 sm:flex-row"
        >
          <div class="flex items-center gap-3.5 text-center sm:text-left">
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/20"
            >
              <ArrowUpTrayIcon class="size-5" />
            </span>
            <div>
              <p class="text-sm font-medium text-zinc-100">
                <template v-if="fileName">
                  Archivo cargado:
                  <span class="text-indigo-300">{{ fileName }}</span>
                </template>
                <template v-else>
                  Arrastra un archivo CSV aquí o selecciónalo desde tu equipo
                </template>
              </p>
              <p class="mt-0.5 text-xs text-zinc-400">
                Columnas admitidas:
                <code class="text-zinc-300">fecha</code>,
                <code class="text-zinc-300">tipo</code> (opcional),
                <code class="text-zinc-300">importe</code>,
                <code class="text-zinc-300">descripcion</code>,
                <code class="text-zinc-300">categoria</code> y
                <code class="text-zinc-300">notas</code>. Separador automático
                (<code>,</code> o <code>;</code>).
              </p>
            </div>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-2">
            <AppButton
              variant="secondary"
              size="sm"
              type="button"
              @click="downloadTemplate"
            >
              <ArrowDownTrayIcon class="size-4" />
              Plantilla CSV
            </AppButton>
            <AppButton
              size="sm"
              type="button"
              :loading="parsing"
              @click="openPicker"
            >
              <DocumentTextIcon class="size-4" />
              {{ fileName ? "Cambiar archivo" : "Seleccionar CSV" }}
            </AppButton>
          </div>
        </div>
      </div>

      <!-- Error fatal de lectura / cabeceras -->
      <div
        v-if="fatalError"
        class="flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        role="alert"
      >
        <ExclamationTriangleIcon class="mt-0.5 size-4 shrink-0" />
        <span>{{ fatalError }}</span>
      </div>

      <!-- Resumen y previsualización -->
      <template v-if="rows.length">
        <div class="grid gap-3 sm:grid-cols-4">
          <div
            class="rounded-xl border border-white/8 bg-white/3 px-3.5 py-2.5"
          >
            <p class="text-xs text-zinc-400">Filas detectadas</p>
            <p class="mt-0.5 text-lg font-semibold text-zinc-100">
              {{ rows.length }}
            </p>
          </div>
          <div
            class="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-2.5"
          >
            <p class="text-xs text-emerald-300/80">Válidas para importar</p>
            <p class="mt-0.5 text-lg font-semibold text-emerald-300">
              {{ validRows.length }}
            </p>
          </div>
          <div
            class="rounded-xl border px-3.5 py-2.5"
            :class="
              invalidRows.length
                ? 'border-rose-400/25 bg-rose-500/10'
                : 'border-white/8 bg-white/3'
            "
          >
            <p
              class="text-xs"
              :class="invalidRows.length ? 'text-rose-300/80' : 'text-zinc-400'"
            >
              Con errores (se omiten)
            </p>
            <p
              class="mt-0.5 text-lg font-semibold"
              :class="invalidRows.length ? 'text-rose-300' : 'text-zinc-300'"
            >
              {{ invalidRows.length }}
            </p>
          </div>
          <div
            class="rounded-xl border border-white/8 bg-white/3 px-3.5 py-2.5"
          >
            <p class="text-xs text-zinc-400">Balance a importar</p>
            <p class="mt-0.5 text-sm font-semibold text-zinc-100">
              <span class="text-emerald-300">
                +{{ formatCurrency(previewTotals.income) }}
              </span>
              <span class="mx-1 text-zinc-500">/</span>
              <span class="text-rose-300">
                −{{ formatCurrency(previewTotals.expense) }}
              </span>
            </p>
          </div>
        </div>

        <div
          class="overflow-hidden rounded-xl border border-white/10 bg-[#0f0f17]"
        >
          <div class="max-h-72 overflow-auto">
            <table class="min-w-full divide-y divide-white/8 text-left text-xs">
              <thead
                class="sticky top-0 z-10 bg-[#171724] text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
              >
                <tr>
                  <th class="px-3 py-2.5">Fila</th>
                  <th class="px-3 py-2.5">Fecha</th>
                  <th class="px-3 py-2.5">Tipo</th>
                  <th class="px-3 py-2.5">Descripción</th>
                  <th class="px-3 py-2.5">Categoría</th>
                  <th class="px-3 py-2.5 text-right">Importe</th>
                  <th class="px-3 py-2.5">Estado</th>
                  <th class="px-2 py-2.5" />
                </tr>
              </thead>
              <tbody class="divide-y divide-white/6">
                <tr
                  v-for="row in rows"
                  :key="row.rowNumber"
                  :class="row.valid ? 'hover:bg-white/3' : 'bg-rose-500/8'"
                >
                  <td class="whitespace-nowrap px-3 py-2 font-mono text-zinc-500">
                    #{{ row.rowNumber }}
                  </td>
                  <td class="whitespace-nowrap px-3 py-2 text-zinc-300">
                    {{ row.data.date ? formatDate(row.data.date) : row.rawDate || "—" }}
                  </td>
                  <td class="whitespace-nowrap px-3 py-2">
                    <span
                      class="inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium"
                      :class="
                        row.data.type === 'income'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      "
                    >
                      {{ row.data.type === "income" ? "Ingreso" : "Gasto" }}
                    </span>
                  </td>
                  <td class="max-w-52 px-3 py-2">
                    <p class="truncate font-medium text-zinc-100">
                      {{ row.data.description || "—" }}
                    </p>
                    <p
                      v-if="row.data.notes"
                      class="truncate text-[11px] text-zinc-500"
                    >
                      {{ row.data.notes }}
                    </p>
                  </td>
                  <td class="px-3 py-2">
                    <select
                      v-if="row.valid"
                      :value="row.data.categoryId"
                      class="max-w-36 rounded-md border bg-[#141420] px-2 py-1 text-xs text-zinc-200 outline-none focus:border-indigo-400"
                      :class="
                        row.categoryAutoAssigned
                          ? 'border-amber-400/40'
                          : 'border-white/10'
                      "
                      :title="
                        row.categoryAutoAssigned
                          ? 'Categoría asignada automáticamente; puedes cambiarla'
                          : undefined
                      "
                      @change="
                        onCategoryChange(
                          row,
                          Number(($event.target as HTMLSelectElement).value),
                        )
                      "
                    >
                      <option
                        v-for="cat in categoriesForType(row.data.type)"
                        :key="cat.id"
                        :value="cat.id"
                      >
                        {{ cat.name }}
                      </option>
                    </select>
                    <span v-else class="text-zinc-500">
                      {{ row.rawCategory || "—" }}
                    </span>
                  </td>
                  <td
                    class="whitespace-nowrap px-3 py-2 text-right font-semibold"
                    :class="
                      row.valid
                        ? row.data.type === 'income'
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                        : 'text-zinc-400'
                    "
                  >
                    <template v-if="row.data.amount > 0">
                      {{ row.data.type === "income" ? "+" : "−"
                      }}{{ formatCurrency(row.data.amount) }}
                    </template>
                    <template v-else>{{ row.rawAmount || "—" }}</template>
                  </td>
                  <td class="px-3 py-2">
                    <span
                      v-if="row.valid"
                      class="inline-flex items-center gap-1 text-emerald-300"
                    >
                      <CheckCircleIcon class="size-4 shrink-0" />
                      {{ row.categoryAutoAssigned ? "OK (cat. auto)" : "OK" }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-start gap-1 text-rose-300"
                      :title="row.errors.join(' · ')"
                    >
                      <XCircleIcon class="mt-0.5 size-4 shrink-0" />
                      <span class="max-w-44 truncate">
                        {{ row.errors.join(" · ") }}
                      </span>
                    </span>
                  </td>
                  <td class="px-2 py-2 text-right">
                    <button
                      type="button"
                      class="rounded-md p-1 text-zinc-500 transition-colors hover:bg-white/5 hover:text-rose-300"
                      title="Quitar fila"
                      @click="removeRow(row.rowNumber)"
                    >
                      <TrashIcon class="size-4" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p class="text-xs text-zinc-500">
          Delimitador detectado:
          <code class="text-zinc-300">{{ detectedDelimiter }}</code>. Si alguna
          categoría aparece marcada en ámbar, se asignó por defecto y puedes
          ajustarla directamente antes de confirmar.
        </p>
      </template>

      <div
        v-if="submitError"
        class="flex items-start gap-2 rounded-lg border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
        role="alert"
      >
        <ExclamationTriangleIcon class="mt-0.5 size-4 shrink-0" />
        {{ submitError }}
      </div>
    </div>

    <template #footer>
      <AppButton
        variant="secondary"
        :disabled="transactionsStore.saving"
        @click="open = false"
      >
        Cancelar
      </AppButton>
      <AppButton
        :disabled="!validRows.length || parsing"
        :loading="transactionsStore.saving"
        @click="confirmImport"
      >
        Importar
        {{
          validRows.length === 1
            ? "1 transacción"
            : `${validRows.length} transacciones`
        }}
      </AppButton>
    </template>
  </AppModal>
</template>
