<script setup lang="ts">
import { ExclamationTriangleIcon } from "@heroicons/vue/24/outline";
import AppButton from "./AppButton.vue";
import AppModal from "./AppModal.vue";

const open = defineModel<boolean>({ default: false });

withDefaults(
  defineProps<{
    title: string;
    message: string;
    confirmLabel?: string;
    loading?: boolean;
    danger?: boolean;
  }>(),
  {
    confirmLabel: "Confirmar",
    loading: false,
    danger: true,
  },
);

const emit = defineEmits<{ confirm: [] }>();
</script>

<template>
  <AppModal v-model="open" :title="title" size="sm">
    <div class="flex gap-4">
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-full"
        :class="danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'"
      >
        <ExclamationTriangleIcon class="size-5" />
      </span>
      <p class="pt-1.5 text-sm text-gray-600">{{ message }}</p>
    </div>

    <template #footer>
      <AppButton variant="secondary" :disabled="loading" @click="open = false">
        Cancelar
      </AppButton>
      <AppButton
        :variant="danger ? 'danger' : 'primary'"
        :loading="loading"
        @click="emit('confirm')"
      >
        {{ confirmLabel }}
      </AppButton>
    </template>
  </AppModal>
</template>
