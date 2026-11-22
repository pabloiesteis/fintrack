<script setup lang="ts">
import {
  CheckCircleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from "@heroicons/vue/24/outline";
import { useToast, type ToastType } from "@/composables/useToast";

const { toasts, dismiss } = useToast();

const styles: Record<ToastType, { wrapper: string; icon: string }> = {
  success: { wrapper: "border-emerald-200 bg-white", icon: "text-emerald-500" },
  error: { wrapper: "border-red-200 bg-white", icon: "text-red-500" },
  info: { wrapper: "border-indigo-200 bg-white", icon: "text-indigo-500" },
};
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-4 top-4 z-[70] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:top-6"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 shadow-lg sm:w-80"
        :class="styles[toast.type].wrapper"
      >
        <CheckCircleIcon
          v-if="toast.type === 'success'"
          class="mt-0.5 size-5 shrink-0"
          :class="styles[toast.type].icon"
        />
        <XCircleIcon
          v-else-if="toast.type === 'error'"
          class="mt-0.5 size-5 shrink-0"
          :class="styles[toast.type].icon"
        />
        <InformationCircleIcon
          v-else
          class="mt-0.5 size-5 shrink-0"
          :class="styles[toast.type].icon"
        />
        <p class="min-w-0 flex-1 text-sm text-gray-700">{{ toast.message }}</p>
        <button
          type="button"
          class="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          aria-label="Cerrar aviso"
          @click="dismiss(toast.id)"
        >
          <XMarkIcon class="size-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.toast-move {
  transition: transform 0.2s ease;
}
</style>
