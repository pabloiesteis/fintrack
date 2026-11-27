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
    <label
      v-if="label"
      :for="uid"
      class="mb-1.5 block text-sm font-medium text-zinc-300"
    >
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
      class="w-full rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:ring-2 disabled:cursor-not-allowed disabled:bg-white/3 disabled:text-zinc-500"
      :class="
        error
          ? 'border-red-400/40 focus:border-red-400 focus:ring-red-400/20'
          : 'focus:border-indigo-400/60 focus:ring-indigo-400/20'
      "
    />
    <p v-if="error" :id="`${uid}-help`" class="mt-1.5 text-xs text-red-300">
      {{ error }}
    </p>
    <p
      v-else-if="hint"
      :id="`${uid}-help`"
      class="mt-1.5 text-xs text-zinc-500"
    >
      {{ hint }}
    </p>
  </div>
</template>
