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
    class="bg-white border-r border-gray-200 flex flex-col transition-all duration-300"
    :class="isOpen ? 'w-64' : 'w-20'"
  >
    <!-- Logo -->
    <div class="h-16 flex items-center px-4 border-b border-gray-200">
      <div class="flex items-center gap-3">
        <div
          class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold"
        >
          F
        </div>
        <span v-if="isOpen" class="font-semibold text-lg tracking-tight"
          >FinTrack</span
        >
      </div>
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
        <component :is="item.icon" class="w-5 h-5 shrink-0" />
        <span v-if="isOpen">{{ item.name }}</span>
      </router-link>
    </nav>

    <!-- Footer del sidebar -->
    <div class="p-4 border-t border-gray-200">
      <button
        class="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
      >
        <ArrowLeftOnRectangleIcon class="w-5 h-5" />
        <span v-if="isOpen">Cerrar sesión</span>
      </button>
    </div>
  </aside>
</template>
