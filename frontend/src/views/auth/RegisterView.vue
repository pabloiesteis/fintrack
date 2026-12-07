<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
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
const authStore = useAuthStore();

const name = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const error = ref("");
const showPassword = ref(false);

async function handleRegister() {
  error.value = "";

  if (password.value !== confirmPassword.value) {
    error.value = "Las contraseñas no coinciden";
    return;
  }

  try {
    await authStore.register(name.value, email.value, password.value);
    await router.push({ name: "dashboard" });
  } catch (err) {
    error.value = getErrorMessage(err, "No se pudo crear la cuenta");
  }
}
</script>

<template>
  <AuthLayout title="Crear cuenta" subtitle="Empieza a gestionar tus finanzas">
    <form class="space-y-4" @submit.prevent="handleRegister">
      <div>
        <label for="register-name" class="mb-1.5 block text-sm font-medium text-zinc-300">
          Nombre
        </label>
        <input
          id="register-name"
          v-model="name"
          type="text"
          required
          autocomplete="name"
          placeholder="Tu nombre"
          class="w-full rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <div>
        <label for="register-email" class="mb-1.5 block text-sm font-medium text-zinc-300">
          Email
        </label>
        <input
          id="register-email"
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
          for="register-password"
          class="mb-1.5 block text-sm font-medium text-zinc-300"
        >
          Contraseña
        </label>
        <div class="relative">
          <input
            id="register-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            required
            minlength="6"
            autocomplete="new-password"
            placeholder="Mínimo 6 caracteres"
            class="w-full rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 pr-11 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-300"
            :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            @click="showPassword = !showPassword"
          >
            <EyeSlashIcon v-if="showPassword" class="size-4" />
            <EyeIcon v-else class="size-4" />
          </button>
        </div>
      </div>

      <div>
        <label
          for="register-confirm"
          class="mb-1.5 block text-sm font-medium text-zinc-300"
        >
          Repetir contraseña
        </label>
        <input
          id="register-confirm"
          v-model="confirmPassword"
          :type="showPassword ? 'text' : 'password'"
          required
          minlength="6"
          autocomplete="new-password"
          placeholder="Repite la contraseña"
          class="w-full rounded-lg border border-white/10 bg-[#0f0f17] px-3.5 py-2.5 text-sm text-zinc-100 shadow-sm outline-none transition placeholder:text-zinc-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
        />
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
        {{ authStore.loading ? "Creando cuenta..." : "Crear cuenta" }}
      </AppButton>
    </form>

    <p class="mt-6 text-center text-sm text-zinc-400">
      ¿Ya tienes cuenta?
      <RouterLink to="/login" class="font-medium text-indigo-300 hover:text-indigo-200">
        Inicia sesión
      </RouterLink>
    </p>
  </AuthLayout>
</template>
