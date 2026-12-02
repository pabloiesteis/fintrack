<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowLeftOnRectangleIcon,
  BanknotesIcon,
  ChartPieIcon,
  CurrencyDollarIcon,
  HomeIcon,
} from "@heroicons/vue/24/outline";
import { useAuthStore } from "@/stores/auth";
import { initials } from "@/utils/format";

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{ close: [] }>();

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const menuItems = [
  { name: "Dashboard", path: "/", icon: HomeIcon },
  { name: "Transacciones", path: "/transactions", icon: BanknotesIcon },
  { name: "Presupuestos", path: "/budgets", icon: ChartPieIcon },
  { name: "Inversiones", path: "/investments", icon: CurrencyDollarIcon },
];

const isActive = computed(
  () => (path: string) =>
    path === "/" ? route.path === "/" : route.path.startsWith(path),
);

function handleLogout() {
  authStore.logout();
  emit("close");
  router.push({ name: "login" });
}
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/8 bg-[#0d0d14]/95 backdrop-blur-xl transition-all duration-300 md:static md:translate-x-0"
    :class="
      props.isOpen ? 'translate-x-0 md:w-60' : '-translate-x-full md:w-20'
    "
  >
    <!-- Logo -->
    <div
      class="flex h-16 shrink-0 items-center gap-3 border-b border-white/8 px-5 text-md font-medium"
    >
      <div class="flex size-10 shrink-0 items-center justify-center">
        <img
          src="/src/assets/img/fintrack-logo-notext.png"
          class="size-6 object-contain"
        />
      </div>
      <span
        class="truncate text-base font-semibold tracking-[0.2em] text-zinc-100 transition-[max-width,opacity] duration-200"
        :class="
          props.isOpen
            ? 'max-w-full opacity-100'
            : 'pointer-events-none max-w-0 opacity-0'
        "
      >
        FINTRACK
      </span>
    </div>

    <!-- Navegación -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-5">
      <p
        v-if="props.isOpen"
        class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500"
      >
        Menú
      </p>
      <RouterLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        :title="props.isOpen ? undefined : item.name"
        class="flex items-center gap-5 rounded-xl px-4.5 py-2.5 text-sm font-medium transition-colors"
        :class="
          isActive(item.path)
            ? 'bg-indigo-500/14 text-indigo-300 ring-1 ring-inset ring-indigo-400/20'
            : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
        "
        @click="emit('close')"
      >
        <component :is="item.icon" class="size-5 shrink-0" />
        <span
          class="truncate whitespace-nowrap transition-[max-width,opacity] duration-200"
          :class="
            props.isOpen
              ? 'max-w-full opacity-100'
              : 'pointer-events-none max-w-0 opacity-0'
          "
        >
          {{ item.name }}
        </span>
      </RouterLink>
    </nav>

    <!-- Usuario / logout -->
    <div class="border-t border-white/8 p-3">
      <div
        v-if="props.isOpen"
        class="mb-2 flex items-center gap-3 rounded-xl bg-white/3 px-3 py-2.5 ring-1 ring-inset ring-white/6"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-semibold text-indigo-300"
        >
          {{ initials(authStore.user?.name) }}
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-zinc-200">
            {{ authStore.user?.name }}
          </p>
          <p class="truncate text-xs text-zinc-500">
            {{ authStore.user?.email }}
          </p>
        </div>
      </div>

      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
        :title="props.isOpen ? undefined : 'Cerrar sesión'"
        @click="handleLogout"
      >
        <ArrowLeftOnRectangleIcon class="size-5 shrink-0" />
        <span
          class="truncate whitespace-nowrap transition-[max-width,opacity] duration-200"
          :class="
            props.isOpen
              ? 'max-w-full opacity-100'
              : 'pointer-events-none max-w-0 opacity-0'
          "
        >
          Cerrar sesión
        </span>
      </button>
    </div>
  </aside>
</template>
