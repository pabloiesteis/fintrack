<script setup lang="ts">
import { onBeforeUnmount, watch } from "vue";
import { XMarkIcon } from "@heroicons/vue/24/outline";

type Size = "sm" | "md" | "lg" | "xl";

const open = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    size?: Size;
    closeOnBackdrop?: boolean;
  }>(),
  {
    description: "",
    size: "md",
    closeOnBackdrop: true,
  },
);

const sizeClasses: Record<Size, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

function close() {
  open.value = false;
}

function onBackdrop() {
  if (props.closeOnBackdrop) close();
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && open.value) close();
}

watch(
  open,
  (isOpen) => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) {
      window.addEventListener("keydown", onKeydown);
    } else {
      window.removeEventListener("keydown", onKeydown);
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="dark-app fixed inset-0 z-50 flex items-end justify-center p-5 sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div
          class="absolute inset-0 bg-black/65 backdrop-blur-sm"
          @click="onBackdrop"
        />

        <div
          class="modal-panel relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#141420] text-zinc-200 shadow-2xl sm:rounded-2xl"
          :class="sizeClasses[size]"
        >
          <div
            class="flex items-start justify-between gap-4 border-b border-white/8 bg-white/2 px-5 py-4 sm:px-6"
          >
            <div>
              <h2 class="text-base font-semibold text-zinc-100">{{ title }}</h2>
              <p v-if="description" class="mt-0.5 text-sm text-zinc-400">
                {{ description }}
              </p>
            </div>
            <button
              type="button"
              class="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200"
              aria-label="Cerrar"
              @click="close"
            >
              <XMarkIcon class="size-5" />
            </button>
          </div>

          <div class="overflow-y-auto px-5 py-5 sm:px-6">
            <slot />
          </div>

          <div
            v-if="$slots.footer"
            class="flex flex-col-reverse gap-2 border-t border-white/8 bg-white/2 px-5 py-4 sm:flex-row sm:justify-end sm:px-6"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-panel,
.modal-leave-active .modal-panel {
  transition: transform 0.2s ease;
}

.modal-enter-from .modal-panel,
.modal-leave-to .modal-panel {
  transform: translateY(16px) scale(0.98);
}
</style>
