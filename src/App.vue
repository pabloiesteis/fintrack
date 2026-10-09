<script setup lang="ts">
import AppSidebar from "./components/layout/AppSidebar.vue";
import AppNavbar from "./components/layout/AppNavbar.vue";
import AppLayout from "./components/layout/AppLayout.vue";
</script>

<template>
  <RouterView />
</template>

<style scoped>
.app {
  max-width: auto;
  margin: 0 auto;
  font-family: var(--font-sans);
  color: var(--color-text);
}
</style>
