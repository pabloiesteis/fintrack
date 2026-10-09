<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const authStore = useAuthStore();

const name = ref("");
const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

async function handleRegister() {
  error.value = "";
  loading.value = true;

  try {
    await authStore.register(name.value, email.value, password.value);
    router.push({ name: "dashboard" });
  } catch (err: any) {
    error.value = err.message || "Error al registrarse";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div
      class="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-8"
    >
      <div class="text-center mb-8">
        <div
          class="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl mx-auto"
        >
          F
        </div>
        <h1 class="mt-4 text-2xl font-bold text-gray-900">Crear cuenta</h1>
        <p class="mt-1 text-sm text-gray-500">
          Empieza a gestionar tus finanzas
        </p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5"
            >Nombre</label
          >
          <input
            v-model="name"
            type="text"
            required
            class="w-full px-3.5 py-2.5 rounded-lg border text-black border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="Tu nombre"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5"
            >Email</label
          >
          <input
            v-model="email"
            type="email"
            required
            class="w-full px-3.5 py-2.5 rounded-lg border text-black border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="Introduce tu email"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5"
            >Contraseña</label
          >
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            class="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-black focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="Introduce tu contraseña (Mínimo 6 caracteres)"
          />
        </div>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ loading ? "Creando cuenta..." : "Registrarse" }}
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-gray-500">
        ¿Ya tienes cuenta?
        <router-link
          to="/login"
          class="text-indigo-600 hover:text-indigo-700 font-medium"
        >
          Inicia sesión
        </router-link>
      </p>
    </div>
  </div>
</template>
