<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Bars3Icon, BellIcon } from "@heroicons/vue/24/outline";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

const emit = defineEmits<{
  (e: "toggle-sidebar"): void;
}>();

const route = useRoute();

const pageTitle = computed(() => {
  return (route.meta.title as string) || "FinTrack";
});
</script>

<template>
  <header
    class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6"
  >
    <div class="flex items-center gap-4">
      <button
        @click="emit('toggle-sidebar')"
        class="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
      >
        <Bars3Icon class="w-5 h-5" />
      </button>
      <h1 class="text-lg font-semibold text-gray-800">{{ pageTitle }}</h1>
    </div>

    <div class="flex items-center gap-4">
      <button class="p-2 rounded-lg hover:bg-gray-100 text-gray-600 relative">
        <BellIcon class="w-5 h-5" />
        <span
          class="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"
        ></span>
      </button>

      <div class="flex items-center gap-3">
        <div
          class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium text-sm"
        >
          {{ authStore.user?.name?.charAt(0).toUpperCase() || "U" }}
        </div>
        <div class="hidden sm:block">
          <p class="text-sm font-medium text-gray-800">
            {{ authStore.user?.name }}
          </p>
          <p class="text-xs text-gray-500">{{ authStore.user?.email }}</p>
        </div>
      </div>
    </div>
  </header>
</template>
