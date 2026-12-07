<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ExclamationTriangleIcon } from "@heroicons/vue/24/outline";
import AppButton from "@/components/ui/AppButton.vue";
import AppInput from "@/components/ui/AppInput.vue";
import AppModal from "@/components/ui/AppModal.vue";
import AppSelect from "@/components/ui/AppSelect.vue";
import AppTextarea from "@/components/ui/AppTextarea.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage } from "@/services";
import { useCategoriesStore } from "@/stores/categories";
import { useTransactionsStore } from "@/stores/transactions";
import type { Transaction, TransactionType } from "@/types";
import { todayISO } from "@/utils/date";

const open = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    transaction?: Transaction | null;
  }>(),
  { transaction: null },
);

const categoriesStore = useCategoriesStore();
const transactionsStore = useTransactionsStore();
const toast = useToast();

const form = reactive({
  type: "expense" as TransactionType,
  amount: "",
  description: "",
  date: todayISO(),
  categoryId: null as number | null,
  notes: "",
});

const errors = reactive({
  amount: "",
  description: "",
  date: "",
  categoryId: "",
});

const submitError = ref("");

const categoryOptions = computed(() => {
  const source =
    form.type === "income"
      ? categoriesStore.incomeCategories
      : categoriesStore.expenseCategories;
  return source.map((category) => ({
    value: category.id,
    label: category.name,
  }));
});

function resetErrors() {
  errors.amount = "";
  errors.description = "";
  errors.date = "";
  errors.categoryId = "";
  submitError.value = "";
}

function initialize() {
  resetErrors();
  void categoriesStore.fetchAll();

  if (props.transaction) {
    form.type = props.transaction.type;
    form.amount = String(props.transaction.amount);
    form.description = props.transaction.description;
    form.date = props.transaction.date;
    form.categoryId = props.transaction.categoryId;
    form.notes = props.transaction.notes ?? "";
  } else {
    form.type = "expense";
    form.amount = "";
    form.description = "";
    form.date = todayISO();
    form.categoryId = null;
    form.notes = "";
  }
}

watch(open, (isOpen) => {
  if (isOpen) initialize();
});

watch(
  () => form.type,
  () => {
    if (!form.categoryId) return;
    const category = categoriesStore.byId(form.categoryId);
    if (!category || category.type !== form.type) form.categoryId = null;
  },
);

function validate(): boolean {
  resetErrors();
  const amount = Number(form.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Introduce un importe mayor que cero";
  }
  if (!form.description.trim()) {
    errors.description = "La descripción es obligatoria";
  }
  if (!form.date) {
    errors.date = "Selecciona una fecha";
  }
  if (!form.categoryId) {
    errors.categoryId = "Selecciona una categoría";
  }

  return (
    !errors.amount && !errors.description && !errors.date && !errors.categoryId
  );
}

async function submit() {
  if (!validate()) return;

  try {
    const input = {
      type: form.type,
      amount: Number(form.amount),
      description: form.description.trim(),
      date: form.date,
      categoryId: form.categoryId as number,
      notes: form.notes.trim() || null,
    };

    if (props.transaction) {
      await transactionsStore.update(props.transaction.id, input);
      toast.success("Transacción actualizada");
    } else {
      await transactionsStore.create(input);
      toast.success("Transacción creada");
    }

    open.value = false;
  } catch (err) {
    submitError.value = getErrorMessage(
      err,
      "No se pudo guardar la transacción",
    );
  }
}
</script>

<template>
  <AppModal
    v-model="open"
    :title="props.transaction ? 'Editar transacción' : 'Nueva transacción'"
    :description="
      props.transaction
        ? 'Modifica los datos del movimiento.'
        : 'Registra un ingreso o un gasto.'
    "
    size="md"
  >
    <form id="transaction-form" class="space-y-4" @submit.prevent="submit">
      <!-- Tipo -->
      <div>
        <p class="mb-1.5 text-sm font-medium text-zinc-300">Tipo</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
            :class="
              form.type === 'expense'
                ? 'border-rose-400/40 bg-rose-500/10 text-rose-200'
                : 'border-white/10 bg-white/2 text-zinc-400 hover:bg-white/6 hover:text-zinc-200'
            "
            @click="form.type = 'expense'"
          >
            Gasto
          </button>
          <button
            type="button"
            class="rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
            :class="
              form.type === 'income'
                ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                : 'border-white/10 bg-white/2 text-zinc-400 hover:bg-white/6 hover:text-zinc-200'
            "
            @click="form.type = 'income'"
          >
            Ingreso
          </button>
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput
          v-model="form.amount"
          label="Importe (€)"
          type="number"
          min="0.01"
          step="0.01"
          inputmode="decimal"
          placeholder="0,00"
          required
          :error="errors.amount"
        />
        <AppInput
          v-model="form.date"
          label="Fecha"
          type="date"
          required
          :max="todayISO()"
          :error="errors.date"
        />
      </div>

      <AppInput
        v-model="form.description"
        label="Descripción"
        placeholder="Ej. Supermercado, nómina, alquiler..."
        required
        :maxlength="120"
        :error="errors.description"
      />

      <AppSelect
        v-model="form.categoryId"
        label="Categoría"
        :options="categoryOptions"
        placeholder="Selecciona una categoría"
        required
        :error="errors.categoryId"
      />

      <AppTextarea
        v-model="form.notes"
        label="Notas (opcional)"
        placeholder="Información adicional sobre el movimiento"
        :maxlength="300"
      />

      <div
        v-if="submitError"
        class="flex items-start gap-2 rounded-lg border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
        role="alert"
      >
        <ExclamationTriangleIcon class="mt-0.5 size-4 shrink-0" />
        {{ submitError }}
      </div>
    </form>

    <template #footer>
      <AppButton
        variant="secondary"
        :disabled="transactionsStore.saving"
        @click="open = false"
      >
        Cancelar
      </AppButton>
      <AppButton
        type="submit"
        form="transaction-form"
        :loading="transactionsStore.saving"
      >
        {{ props.transaction ? "Guardar cambios" : "Crear transacción" }}
      </AppButton>
    </template>
  </AppModal>
</template>
