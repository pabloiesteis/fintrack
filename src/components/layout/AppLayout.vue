<script setup lang="ts">
import { ref } from "vue";
import { RouterView } from "vue-router";
import AppSidebar from "./AppSidebar.vue";
import AppNavbar from "./AppNavbar.vue";

const isSidebarOpen = ref(window.matchMedia("(min-width: 768px)").matches);

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value;
}

function closeSidebar() {
  if (window.innerWidth < 768) {
    isSidebarOpen.value = false;
  }
}
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-gray-50 text-gray-800">
    <AppSidebar :is-open="isSidebarOpen" @close="closeSidebar" />

    <div
      v-if="isSidebarOpen"
      class="fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-[1px] md:hidden"
      aria-hidden="true"
      @click="closeSidebar"
    />

    <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
      <AppNavbar @toggle-sidebar="toggleSidebar" />

      <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div class="mx-auto max-w-7xl">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
