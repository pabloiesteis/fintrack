<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ExclamationTriangleIcon } from "@heroicons/vue/24/outline";
import AppButton from "@/components/ui/AppButton.vue";
import AppInput from "@/components/ui/AppInput.vue";
import AppModal from "@/components/ui/AppModal.vue";
import AppSelect from "@/components/ui/AppSelect.vue";
import { useToast } from "@/composables/useToast";
import { getErrorMessage } from "@/services";
import { useInvestmentsStore } from "@/stores/investments";
import type { Investment, InvestmentType } from "@/types";

const open = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    investment?: Investment | null;
  }>(),
  { investment: null },
);

const investmentsStore = useInvestmentsStore();
const toast = useToast();

const form = reactive({
  symbol: "",
  name: "",
  type: "stock" as InvestmentType,
  quantity: "",
  buyPrice: "",
  currentPrice: "",
});

const errors = reactive({
  symbol: "",
  name: "",
  quantity: "",
  buyPrice: "",
  currentPrice: "",
});

const submitError = ref("");

const typeOptions = computed(() => [
  { value: "stock", label: "Acción" },
  { value: "etf", label: "ETF / Fondo indexado" },
  { value: "crypto", label: "Criptomoneda" },
]);

function resetErrors() {
  errors.symbol = "";
  errors.name = "";
  errors.quantity = "";
  errors.buyPrice = "";
  errors.currentPrice = "";
  submitError.value = "";
}

function initialize() {
  resetErrors();

  if (props.investment) {
    form.symbol = props.investment.symbol;
    form.name = props.investment.name;
    form.type = props.investment.type;
    form.quantity = String(props.investment.quantity);
    form.buyPrice = String(props.investment.buyPrice);
    form.currentPrice = String(props.investment.currentPrice);
  } else {
    form.symbol = "";
    form.name = "";
    form.type = "stock";
    form.quantity = "";
    form.buyPrice = "";
    form.currentPrice = "";
  }
}

watch(open, (isOpen) => {
  if (isOpen) initialize();
});

function validate(): boolean {
  resetErrors();
  const quantity = Number(form.quantity);
  const buyPrice = Number(form.buyPrice);
  const currentPrice = form.currentPrice ? Number(form.currentPrice) : null;

  if (!form.symbol.trim()) errors.symbol = "Indica el símbolo o ticker";
  if (!form.name.trim()) errors.name = "Indica el nombre del activo";
  if (!Number.isFinite(quantity) || quantity <= 0) {
    errors.quantity = "La cantidad debe ser mayor que cero";
  }
  if (!Number.isFinite(buyPrice) || buyPrice <= 0) {
    errors.buyPrice = "El precio de compra debe ser mayor que cero";
  }
  if (currentPrice !== null && (!Number.isFinite(currentPrice) || currentPrice <= 0)) {
    errors.currentPrice = "El precio actual debe ser mayor que cero";
  }

  return (
    !errors.symbol &&
    !errors.name &&
    !errors.quantity &&
    !errors.buyPrice &&
    !errors.currentPrice
  );
}

async function submit() {
  if (!validate()) return;

  try {
    const input = {
      symbol: form.symbol.trim().toUpperCase(),
      name: form.name.trim(),
      type: form.type,
      quantity: Number(form.quantity),
      buyPrice: Number(form.buyPrice),
      currentPrice: form.currentPrice ? Number(form.currentPrice) : undefined,
      currency: "EUR",
    };

    if (props.investment) {
      await investmentsStore.update(props.investment.id, input);
      toast.success("Posición actualizada");
    } else {
      await investmentsStore.create(input);
      toast.success("Posición añadida a la cartera");
    }

    open.value = false;
  } catch (err) {
    submitError.value = getErrorMessage(err, "No se pudo guardar la posición");
  }
}
</script>

<template>
  <AppModal
    v-model="open"
    :title="props.investment ? 'Editar posición' : 'Nueva posición'"
    description="Registra una compra y sigue su rentabilidad."
    size="md"
  >
    <form id="investment-form" class="space-y-4" @submit.prevent="submit">
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput
          v-model="form.symbol"
          label="Símbolo"
          placeholder="Ej. AAPL, VWCE, BTC"
          required
          :maxlength="12"
          :error="errors.symbol"
        />
        <AppSelect
          v-model="form.type"
          label="Tipo de activo"
          :options="typeOptions"
          placeholder="Selecciona un tipo"
        />
      </div>

      <AppInput
        v-model="form.name"
        label="Nombre del activo"
        placeholder="Ej. Apple Inc., Bitcoin..."
        required
        :maxlength="80"
        :error="errors.name"
      />

      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput
          v-model="form.quantity"
          label="Cantidad"
          type="number"
          min="0.00000001"
          step="any"
          inputmode="decimal"
          placeholder="0"
          required
          :error="errors.quantity"
        />
        <AppInput
          v-model="form.buyPrice"
          label="Precio de compra (€)"
          type="number"
          min="0.01"
          step="0.01"
          inputmode="decimal"
          placeholder="0,00"
          required
          :error="errors.buyPrice"
        />
      </div>

      <AppInput
        v-model="form.currentPrice"
        label="Precio actual (€)"
        type="number"
        min="0.01"
        step="0.01"
        inputmode="decimal"
        placeholder="Opcional"
        hint="Si lo dejas vacío se usará el precio de compra o la última cotización."
        :error="errors.currentPrice"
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
        :disabled="investmentsStore.saving"
        @click="open = false"
      >
        Cancelar
      </AppButton>
      <AppButton type="submit" form="investment-form" :loading="investmentsStore.saving">
        {{ props.investment ? "Guardar cambios" : "Añadir posición" }}
      </AppButton>
    </template>
  </AppModal>
</template>
