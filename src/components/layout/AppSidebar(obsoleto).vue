<template>
  <div>
    <!-- Botón para abrir el Sidebar -->
    <button @click="isOpen = true" class="open-btn">☰ Abrir Menú</button>

    <!-- Fondo oscuro que se muestra al abrir -->
    <div v-if="isOpen" class="backdrop" @click="isOpen = false"></div>

    <!-- Contenedor del Sidebar -->
    <aside :class="['sidebar', { 'sidebar-open': isOpen }]">
      <div class="sidebar-header">
        <h3>Mi Menú</h3>
        <!-- Botón para cerrar -->
        <button @click="isOpen = false" class="close-btn">&times;</button>
      </div>

      <!-- Enlaces o contenido de la vista -->
      <nav class="sidebar-menu">
        <RouterLink to="/" @click="isOpen = false">Inicio</RouterLink>
        <RouterLink to="/dashboard" @click="isOpen = false"
          >Dashboard</RouterLink
        >
        <RouterLink to="/badges" @click="isOpen = false"
          >Presupuestos</RouterLink
        >
        <RouterLink to="/investments" @click="isOpen = false"
          >Inversiones</RouterLink
        >
      </nav>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
// Estado reactivo para controlar si está abierto o cerrado
const isOpen = ref(false);
</script>

<style scoped>
/* Botón de apertura */
.open-btn {
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  background-color: var(--color--primary);
  color: white;
  border: none;
  border-radius: 4px;
}

/* Fondo oscuro translúcido */
.backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 99;
}

/* Estilos base del Sidebar (Oculto por defecto a la izquierda) */
.sidebar {
  position: fixed;
  top: 0;
  left: -300px; /* Ancho del sidebar en negativo para esconderlo */
  width: 300px;
  height: 100vh;
  background-color: #2c3e50;
  color: white;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.3);
  transition: left 0.3s ease-in-out; /* Animación suave */
  z-index: 100;
  display: flex;
  flex-direction: column;
}

/* Clase que se activa cuando isOpen es true */
.sidebar-open {
  left: 0;
}

/* Cabecera del Sidebar */
.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #34495e;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 28px;
  cursor: pointer;
}

/* Enlaces del menú */
.sidebar-menu {
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.sidebar-menu a {
  color: #ecf0f1;
  text-decoration: none;
  padding: 15px 10px;
  font-size: 18px;
  transition: background 0.2s;
}

.sidebar-menu a:hover {
  background-color: #34495e;
  border-radius: 4px;
}
</style>
