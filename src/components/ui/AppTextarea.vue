<script setup lang="ts">
import { useId } from "vue";

const model = defineModel<string>({ default: "" });

withDefaults(
  defineProps<{
    label?: string;
    placeholder?: string;
    error?: string;
    hint?: string;
    rows?: number;
    maxlength?: number;
  }>(),
  {
    label: "",
    placeholder: "",
    error: "",
    hint: "",
    rows: 3,
  },
);

const uid = useId();
</script>

<template>
  <div>
    <label v-if="label" :for="uid" class="mb-1.5 block text-sm font-medium text-gray-700">
      {{ label }}
    </label>
    <textarea
      :id="uid"
      v-model="model"
      :rows="rows"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :aria-invalid="error ? 'true' : undefined"
      class="w-full resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:ring-2"
      :class="
        error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
          : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-100'
      "
    />
    <p v-if="error" class="mt-1.5 text-xs text-red-600">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-gray-500">{{ hint }}</p>
  </div>
</template>
