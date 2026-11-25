<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ExclamationTriangleIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/vue/24/outline";
import AuthLayout from "@/components/layout/AuthLayout.vue";
import AppButton from "@/components/ui/AppButton.vue";
import { useAuthStore } from "@/stores/auth";
import { getErrorMessage } from "@/services";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const email = ref("");
const password = ref("");
const error = ref("");
const showPassword = ref(false);

function fillDemo() {
  email.value = "demo@fintrack.app";
  password.value = "demo123";
  error.value = "";
}

async function handleLogin() {
  error.value = "";
  try {
    await authStore.login(email.value, password.value);
    const redirect = route.query.redirect;
    await router.push(
      typeof redirect === "string" ? redirect : { name: "dashboard" },
    );
  } catch (err) {
    error.value = getErrorMessage(err, "No se pudo iniciar sesión");
  }
}
</script>

<template>
  <AuthLayout title="Iniciar sesión" subtitle="Accede a tu cuenta de FinTrack">
    <div
      class="mb-5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-sm"
    >
      <div class="flex items-start gap-2.5">
        <div class="min-w-0 flex-1">
          <p class="font-medium text-indigo-900">Cuenta de demostración</p>
          <p class="mt-0.5 text-xs text-indigo-700">
            demo@fintrack.app · demo123
          </p>
        </div>
        <button
          type="button"
          class="shrink-0 text-xs font-semibold text-indigo-700 underline-offset-2 hover:underline"
          @click="fillDemo"
        >
          Rellenar
        </button>
      </div>
    </div>

    <form class="space-y-4" @submit.prevent="handleLogin">
      <div>
        <label
          for="login-email"
          class="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Email
        </label>
        <input
          id="login-email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          placeholder="tu@email.com"
          class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div>
        <label
          for="login-password"
          class="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Contraseña
        </label>
        <div class="relative">
          <input
            id="login-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            required
            minlength="6"
            autocomplete="current-password"
            placeholder="Tu contraseña"
            class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            :aria-label="
              showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
            "
            @click="showPassword = !showPassword"
          >
            <EyeSlashIcon v-if="showPassword" class="size-4" />
            <EyeIcon v-else class="size-4" />
          </button>
        </div>
      </div>

      <div
        v-if="error"
        class="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        role="alert"
      >
        <ExclamationTriangleIcon class="mt-0.5 size-4 shrink-0" />
        {{ error }}
      </div>

      <AppButton type="submit" block :loading="authStore.loading">
        {{ authStore.loading ? "Entrando..." : "Iniciar sesión" }}
      </AppButton>
    </form>

    <p class="mt-6 text-center text-sm text-gray-500">
      ¿No tienes cuenta?
      <RouterLink
        to="/register"
        class="font-medium text-indigo-600 hover:text-indigo-700"
      >
        Regístrate
      </RouterLink>
    </p>
  </AuthLayout>
</template>
