<script setup lang="ts">
import { computed, useId } from "vue";

const model = defineModel<string | number>({ default: "" });

const props = withDefaults(
  defineProps<{
    label?: string;
    type?: string;
    placeholder?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    disabled?: boolean;
    autocomplete?: string;
    min?: string | number;
    max?: string | number;
    step?: string | number;
    inputmode?: "text" | "numeric" | "decimal" | "email" | "search";
  }>(),
  {
    label: "",
    type: "text",
    placeholder: "",
    error: "",
    hint: "",
    required: false,
    disabled: false,
    autocomplete: "off",
  },
);

const uid = useId();
const describedBy = computed(() =>
  props.error || props.hint ? `${uid}-help` : undefined,
);
</script>

<template>
  <div>
    <label v-if="label" :for="uid" class="mb-1.5 block text-sm font-medium text-gray-700">
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>
    <input
      :id="uid"
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :autocomplete="autocomplete"
      :min="min"
      :max="max"
      :step="step"
      :inputmode="inputmode"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      class="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
      :class="
        error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
          : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-100'
      "
    />
    <p v-if="error" :id="`${uid}-help`" class="mt-1.5 text-xs text-red-600">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="`${uid}-help`" class="mt-1.5 text-xs text-gray-500">
      {{ hint }}
    </p>
  </div>
</template>
