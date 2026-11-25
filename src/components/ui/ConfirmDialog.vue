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
        class="flex size-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset"
        :class="
          danger
            ? 'bg-red-500/10 text-red-300 ring-red-400/20'
            : 'bg-amber-500/10 text-amber-300 ring-amber-400/20'
        "
      >
        <ExclamationTriangleIcon class="size-5" />
      </span>
      <p class="pt-1.5 text-sm leading-relaxed text-zinc-300">{{ message }}</p>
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
