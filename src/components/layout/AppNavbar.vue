<template>
  <nav class="navbar">
    <RouterLink to="/" class="navbar__brand">FinTrack</RouterLink>
    <div class="navbar__links">
      <RouterLink to="/">Inicio</RouterLink>
      <RouterLink to="/dashboard">Dashboard</RouterLink>
      <RouterLink to="/badges">Presupuestos</RouterLink>
    </div>
  </nav>
</template>
<script lang="ts">
import { RouterLink, RouterView } from "vue-router";
</script>
<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md) var(--space-xl);
  background: var(--color-bg);
  border-bottom: 2px solid var(--color-primary);
}

.navbar__brand {
  font-size: 1.25rem;
  font-weight: bold;
  color: var(--color-primary);
}

.navbar__links {
  display: flex;
  gap: var(--space-lg);
}

.navbar__links a {
  color: var(--color-text-muted);
  transition: color 0.2s;
}

.navbar__links a:hover,
.navbar__links a.router-link-active {
  color: var(--color-primary);
}
</style>
