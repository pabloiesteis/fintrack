<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Bars3Icon } from "@heroicons/vue/24/outline";
import { useAuthStore } from "@/stores/auth";
import { isMockMode } from "@/services";
import { initials } from "@/utils/format";

const emit = defineEmits<{ "toggle-sidebar": [] }>();

const authStore = useAuthStore();
const route = useRoute();

const pageTitle = computed(() => (route.meta.title as string) || "FinTrack");

const today = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
</script>

<template>
  <header
    class="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/8 bg-[#0d0d14]/70 px-4 backdrop-blur-xl sm:px-6"
  >
    <div class="flex min-w-0 items-center gap-3">
      <button
        type="button"
        class="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100"
        aria-label="Mostrar u ocultar menú"
        @click="emit('toggle-sidebar')"
      >
        <Bars3Icon class="size-5" />
      </button>
      <h1 class="truncate text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
        {{ pageTitle }}
      </h1>
    </div>

    <div class="flex shrink-0 items-center gap-3 sm:gap-4">
      <span
        v-if="isMockMode"
        class="hidden rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-inset ring-amber-400/20 sm:inline-flex"
        title="Los datos son locales hasta conectar la API"
      >
        Modo demo
      </span>

      <span class="hidden text-xs capitalize text-zinc-500 lg:block">{{ today }}</span>

      <div class="flex items-center gap-2.5">
        <span
          class="flex size-8 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-semibold text-indigo-300 ring-1 ring-inset ring-indigo-400/20"
        >
          {{ initials(authStore.user?.name) }}
        </span>
        <div class="hidden min-w-0 sm:block">
          <p class="max-w-40 truncate text-sm font-medium text-zinc-200">
            {{ authStore.user?.name }}
          </p>
          <p class="max-w-40 truncate text-xs text-zinc-500">
            {{ authStore.user?.email }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
