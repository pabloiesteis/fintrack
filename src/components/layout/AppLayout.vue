<script setup lang="ts">
import { ref } from "vue";
import { RouterView } from "vue-router";
import AppSidebar from "./AppSidebar.vue";
import AppNavbar from "./AppNavbar.vue";

const isSidebarOpen = ref(false);

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};
</script>

<template>
  <div class="flex h-screen bg-gray-50 text-gray-800">
    <!-- Sidebar -->
    <AppSidebar :is-open="isSidebarOpen" />

    <!-- Contenido principal -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <AppNavbar @toggle-sidebar="toggleSidebar" />

      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
