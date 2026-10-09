<script setup lang="ts">
import { useRoute } from "vue-router";
import {
  HomeIcon,
  BanknotesIcon,
  ChartPieIcon,
  CurrencyDollarIcon,
  ArrowLeftOnRectangleIcon,
} from "@heroicons/vue/24/outline";

defineProps<{
  isOpen: boolean;
}>();

const route = useRoute();

const menuItems = [
  { name: "Dashboard", path: "/", icon: HomeIcon },
  { name: "Transacciones", path: "/transactions", icon: BanknotesIcon },
  { name: "Presupuestos", path: "/budgets", icon: ChartPieIcon },
  { name: "Inversiones", path: "/investments", icon: CurrencyDollarIcon },
];
</script>

<template>
  <aside
    class="bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out"
    :class="isOpen ? 'w-44' : 'w-20'"
  >
    <!-- Logo -->
    <div
      class="h-16 flex items-center border-b gap-4.5 border-gray-200 overflow-hidden px-6"
    >
      <div
        class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0"
      >
        F
      </div>

      <!-- Texto que aparece solo cuando está abierta -->
      <span
        class="font-semibold text-lg tracking-tight whitespace-nowrap transition-all duration-150 ease-in-out"
        :class="
          isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
        "
      >
        FinTrack
      </span>
    </div>

    <!-- Navegación -->
    <nav class="flex-1 py-6 px-4 space-y-1">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors"
        :class="[
          route.path === item.path
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
        ]"
      >
        <component :is="item.icon" class="size-5 shrink-0" />
        <span
          class="whitespace-nowrap transition-all duration-150 ease-in-out"
          :class="
            isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
          "
          >{{ item.name }}</span
        >
      </router-link>
    </nav>

    <!-- Footer del sidebar -->
    <div class="flex overflow-hidden px-4 border-t border-gray-200">
      <button
        class="flex items-center gap-3 py-4 px-3.5 whitespace-nowrap rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
      >
        <ArrowLeftOnRectangleIcon class="w-5 h-5 shrink-0" />
        <span
          class="whitespace-nowrap transition-all duration-150 ease-in-out"
          :class="
            isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
          "
          >Cerrar sesión</span
        >
      </button>
    </div>
  </aside>
</template>
<style scoped>
.items-enter-active,
.items-leave-active {
  transition: all 0.5s cubic-bezier(0.55, 0, 0.1, 1);
}
.items-enter-from,
.items-leave-to {
  opacity: 0;
  transform: scaleY(0.01) translate(30px, 0);
}
.items-leave-active {
  position: absolute;
}
</style>
