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
      class="mb-5 rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3.5 text-sm"
    >
      <div class="flex items-start gap-2.5">
        <div class="min-w-0 flex-1">
          <p class="font-medium text-indigo-200">Cuenta de demostración</p>
          <p class="mt-0.5 font-mono text-xs text-zinc-400">
            demo@fintrack.app / demo123
          </p>
        </div>
        <button
          type="button"
          class="shrink-0 text-xs font-semibold text-indigo-300 underline-offset-2 hover:text-indigo-200 hover:underline"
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
          class="mb-1.5 block text-sm font-medium text-zinc-300"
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
          class="w-full rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <div>
        <label
          for="login-password"
          class="mb-1.5 block text-sm font-medium text-zinc-300"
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
            class="w-full rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 pr-11 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-300"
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
        class="flex items-start gap-2 rounded-lg border border-red-400/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
        role="alert"
      >
        <ExclamationTriangleIcon class="mt-0.5 size-4 shrink-0" />
        {{ error }}
      </div>

      <AppButton type="submit" block :loading="authStore.loading">
        {{ authStore.loading ? "Entrando..." : "Iniciar sesión" }}
      </AppButton>
    </form>

    <p class="mt-6 text-center text-sm text-zinc-400">
      ¿No tienes cuenta?
      <RouterLink
        to="/register"
        class="font-medium text-indigo-300 hover:text-indigo-200"
      >
        Regístrate
      </RouterLink>
    </p>
  </AuthLayout>
</template>
