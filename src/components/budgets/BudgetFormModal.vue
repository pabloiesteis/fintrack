<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ExclamationTriangleIcon } from "@heroicons/vue/24/outline";
import AppButton from "@/components/ui/AppButton.vue";
import AppInput from "@/components/ui/AppInput.vue";
import AppModal from "@/components/ui/AppModal.vue";
import AppSelect from "@/components/ui/AppSelect.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage } from "@/services";
import { useBudgetsStore } from "@/stores/budgets";
import { useCategoriesStore } from "@/stores/categories";
import type { Budget } from "@/types";

const open = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    budget?: Budget | null;
    month: string;
  }>(),
  { budget: null },
);

const budgetsStore = useBudgetsStore();
const categoriesStore = useCategoriesStore();
const toast = useToast();

const form = reactive({
  categoryId: null as number | null,
  amount: "",
  month: props.month,
});

const errors = reactive({ categoryId: "", amount: "", month: "" });
const submitError = ref("");

const categoryOptions = computed(() =>
  categoriesStore.expenseCategories.map((category) => ({
    value: category.id,
    label: category.name,
  })),
);

function resetErrors() {
  errors.categoryId = "";
  errors.amount = "";
  errors.month = "";
  submitError.value = "";
}

function initialize() {
  resetErrors();
  void categoriesStore.fetchAll();

  if (props.budget) {
    form.categoryId = props.budget.categoryId;
    form.amount = String(props.budget.amount);
    form.month = props.budget.month;
  } else {
    form.categoryId = null;
    form.amount = "";
    form.month = props.month;
  }
}

watch(open, (isOpen) => {
  if (isOpen) initialize();
});

function validate(): boolean {
  resetErrors();
  const amount = Number(form.amount);

  if (!form.categoryId) errors.categoryId = "Selecciona una categoría";
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Introduce un importe mayor que cero";
  }
  if (!/^\d{4}-\d{2}$/.test(form.month)) errors.month = "Selecciona un mes";

  return !errors.categoryId && !errors.amount && !errors.month;
}

async function submit() {
  if (!validate()) return;

  try {
    const input = {
      categoryId: form.categoryId as number,
      amount: Number(form.amount),
      month: form.month,
    };

    const saved = props.budget
      ? await budgetsStore.update(props.budget.id, input)
      : await budgetsStore.create(input);

    if (saved.month !== budgetsStore.month) {
      await budgetsStore.fetchMonth(saved.month);
    }

    toast.success(
      props.budget ? "Presupuesto actualizado" : "Presupuesto creado",
    );
    open.value = false;
  } catch (err) {
    submitError.value = getErrorMessage(
      err,
      "No se pudo guardar el presupuesto",
    );
  }
}
</script>

<template>
  <AppModal
    v-model="open"
    :title="props.budget ? 'Editar presupuesto' : 'Nuevo presupuesto'"
    description="Define un límite de gasto mensual para una categoría."
    size="md"
  >
    <form id="budget-form" class="space-y-4" @submit.prevent="submit">
      <AppSelect
        v-model="form.categoryId"
        label="Categoría"
        :options="categoryOptions"
        placeholder="Selecciona una categoría de gasto"
        required
        :error="errors.categoryId"
      />

      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput
          v-model="form.amount"
          label="Límite mensual (€)"
          type="number"
          min="0.01"
          step="0.01"
          inputmode="decimal"
          placeholder="0,00"
          required
          :error="errors.amount"
        />
        <AppInput
          v-model="form.month"
          label="Mes"
          type="month"
          required
          :error="errors.month"
        />
      </div>

      <p
        class="rounded-lg border border-white/8 bg-white/3 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-400"
      >
        El gasto se calcula automáticamente a partir de las transacciones de esa
        categoría y mes.
      </p>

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
        :disabled="budgetsStore.saving"
        @click="open = false"
      >
        Cancelar
      </AppButton>
      <AppButton
        type="submit"
        form="budget-form"
        :loading="budgetsStore.saving"
      >
        {{ props.budget ? "Guardar cambios" : "Crear presupuesto" }}
      </AppButton>
    </template>
  </AppModal>
</template>
