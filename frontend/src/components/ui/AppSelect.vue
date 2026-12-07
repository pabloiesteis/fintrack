<script setup lang="ts">
import { useId } from "vue";
import { ChevronDownIcon } from "@heroicons/vue/24/outline";

export interface SelectOption {
  value: string | number;
  label: string;
}

const model = defineModel<string | number | null>({ default: null });

const props = withDefaults(
  defineProps<{
    label?: string;
    options: SelectOption[];
    placeholder?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    disabled?: boolean;
  }>(),
  {
    label: "",
    placeholder: "Selecciona una opción",
    error: "",
    hint: "",
    required: false,
    disabled: false,
  },
);

const uid = useId();
</script>

<template>
  <div>
    <label
      v-if="label"
      :for="uid"
      class="mb-1.5 block text-sm font-medium text-zinc-300"
    >
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>
    <div class="relative">
      <select
        :id="uid"
        v-model="model"
        :required="required"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : undefined"
        class="w-full appearance-none rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 pr-10 text-sm text-zinc-100 shadow-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-white/2 disabled:text-zinc-500"
        :class="
          error
            ? 'border-red-400/40 focus:border-red-400 focus:ring-red-400/20'
            : 'focus:border-indigo-400/60 focus:ring-indigo-400/20'
        "
      >
        <option :value="null" disabled>{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </option>
      </select>
      <ChevronDownIcon
        class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400"
      />
    </div>
    <p v-if="error" class="mt-1.5 text-xs text-red-300">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-zinc-500">{{ hint }}</p>
  </div>
</template>
