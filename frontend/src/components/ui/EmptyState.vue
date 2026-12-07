<script setup lang="ts">
import { type Component } from "vue";
import { DocumentTextIcon } from "@heroicons/vue/24/outline";

withDefaults(
  defineProps<{
    title: string;
    description?: string;
    icon?: Component;
  }>(),
  { description: "" },
);
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <span class="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
      <component :is="icon ?? DocumentTextIcon" class="size-6" />
    </span>
    <h3 class="mt-4 text-sm font-semibold text-gray-900">{{ title }}</h3>
    <p v-if="description" class="mt-1 max-w-sm text-sm text-gray-500">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-5">
      <slot name="action" />
    </div>
  </div>
</template>
