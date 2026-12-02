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
  <div class="flex h-screen overflow-hidden bg-[#09090f] text-zinc-100">
    <AppSidebar :is-open="isSidebarOpen" @close="closeSidebar" />

    <div
      v-if="isSidebarOpen"
      class="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
      aria-hidden="true"
      @click="closeSidebar"
    />

    <div
      class="flex min-w-0 flex-1 flex-col overflow-hidden bg-[radial-gradient(circle_at_top,rgba(129,140,248,0.08),transparent_35%),linear-gradient(180deg,#0b0b12_0%,#09090f_100%)]"
    >
      <AppNavbar @toggle-sidebar="toggleSidebar" />

      <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div class="mx-auto w-full lg:w-[80%] lg:max-w-full">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
