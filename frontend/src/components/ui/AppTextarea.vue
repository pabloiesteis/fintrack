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
    <label v-if="label" :for="uid" class="mb-1.5 block text-sm font-medium text-zinc-300">
      {{ label }}
    </label>
    <textarea
      :id="uid"
      v-model="model"
      :rows="rows"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :aria-invalid="error ? 'true' : undefined"
      class="w-full resize-none rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:ring-2"
      :class="
        error
          ? 'border-red-400/40 focus:border-red-400 focus:ring-red-400/20'
          : 'focus:border-indigo-400/60 focus:ring-indigo-400/20'
      "
    />
    <p v-if="error" class="mt-1.5 text-xs text-red-300">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-zinc-500">{{ hint }}</p>
  </div>
</template>
