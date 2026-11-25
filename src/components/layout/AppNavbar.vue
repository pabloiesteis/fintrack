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
    class="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6"
  >
    <div class="flex min-w-0 items-center gap-3">
      <button
        type="button"
        class="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100"
        aria-label="Mostrar u ocultar menú"
        @click="emit('toggle-sidebar')"
      >
        <Bars3Icon class="size-5" />
      </button>
      <h1 class="truncate text-base font-semibold text-gray-800 sm:text-lg">
        {{ pageTitle }}
      </h1>
    </div>

    <div class="flex shrink-0 items-center gap-3 sm:gap-4">
      <span
        v-if="isMockMode"
        class="hidden rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200 sm:inline-flex"
        title="Los datos son locales hasta conectar la API"
      >
        Modo demo
      </span>

      <span class="hidden text-xs capitalize text-gray-400 lg:block">{{
        today
      }}</span>

      <div class="flex items-center gap-2.5">
        <span
          class="flex size-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700"
        >
          {{ initials(authStore.user?.name) }}
        </span>
        <div class="hidden min-w-0 sm:block">
          <p class="max-w-40 truncate text-sm font-medium text-gray-800">
            {{ authStore.user?.name }}
          </p>
          <p class="max-w-40 truncate text-xs text-gray-500">
            {{ authStore.user?.email }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
