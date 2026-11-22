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

const route = useRoute();
const authStore = useAuthStore();

const props = defineProps<{
  isOpen: boolean;
}>();

<<<<<<< HEAD
=======
const emit = defineEmits<{ close: [] }>();

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

>>>>>>> 91801b8 (feat: frontend v1)
const menuItems = [
  { name: "Dashboard", path: "/", icon: HomeIcon },
  { name: "Transacciones", path: "/transactions", icon: BanknotesIcon },
  { name: "Presupuestos", path: "/budgets", icon: ChartPieIcon },
  { name: "Inversiones", path: "/investments", icon: CurrencyDollarIcon },
];

const isActive = computed(() => (path: string) =>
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
<<<<<<< HEAD
    class="bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out"
    :class="isOpen ? 'w-44' : 'w-20'"
=======
    class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-all duration-300 md:static md:translate-x-0"
    :class="props.isOpen ? 'translate-x-0 md:w-64' : '-translate-x-full md:w-20'"
>>>>>>> 91801b8 (feat: frontend v1)
  >
    <!-- Logo -->
    <div class="flex h-16 shrink-0 items-center gap-3 border-b border-gray-200 px-5">
      <div
        class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white shadow-sm"
      >
        F
      </div>
      <span
        class="truncate text-lg font-semibold tracking-tight text-gray-900 transition-opacity duration-200"
        :class="props.isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'"
      >
        FinTrack
      </span>
    </div>

    <!-- Navegación -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-5">
      <p
        v-if="props.isOpen"
        class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
      >
        Menú
      </p>
      <RouterLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        :title="props.isOpen ? undefined : item.name"
        class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
        :class="
          isActive(item.path)
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        "
        @click="emit('close')"
      >
        <component :is="item.icon" class="size-5 shrink-0" />
        <span
          class="truncate whitespace-nowrap transition-opacity duration-200"
          :class="props.isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'"
        >
          {{ item.name }}
        </span>
      </RouterLink>
    </nav>

    <!-- Usuario / logout -->
    <div class="border-t border-gray-200 p-3">
      <div
        v-if="props.isOpen"
        class="mb-2 flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700"
        >
          {{ initials(authStore.user?.name) }}
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-gray-800">
            {{ authStore.user?.name }}
          </p>
          <p class="truncate text-xs text-gray-500">{{ authStore.user?.email }}</p>
        </div>
      </div>

      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
        :title="props.isOpen ? undefined : 'Cerrar sesión'"
        @click="handleLogout"
      >
        <ArrowLeftOnRectangleIcon class="size-5 shrink-0" />
        <span
          class="truncate whitespace-nowrap transition-opacity duration-200"
          :class="props.isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'"
        >
          Cerrar sesión
        </span>
      </button>
    </div>
  </aside>
</template>
