<script setup lang="ts">
import {
  BanknotesIcon,
  ChartPieIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
} from "@heroicons/vue/24/outline";

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
  }>(),
  { subtitle: "" },
);

const features = [
  { text: "Controla ingresos y gastos en un solo lugar", icon: BanknotesIcon },
  { text: "Define presupuestos mensuales por categoría", icon: ChartPieIcon },
  { text: "Sigue la rentabilidad de tu cartera", icon: CurrencyDollarIcon },
];
</script>

<template>
  <div class="grid min-h-screen bg-gray-50 lg:grid-cols-2">
    <!-- Panel de marca -->
    <div
      class="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between"
    >
      <div class="absolute -right-24 -top-24 size-72 rounded-full bg-white/10" />
      <div class="absolute -bottom-32 -left-20 size-80 rounded-full bg-white/5" />

      <div class="relative flex items-center gap-3">
        <div
          class="flex size-10 items-center justify-center rounded-xl bg-white/15 font-bold shadow-sm ring-1 ring-white/20"
        >
          F
        </div>
        <span class="text-xl font-semibold tracking-tight">FinTrack</span>
      </div>

      <div class="relative max-w-md">
        <h1 class="text-4xl font-semibold leading-tight tracking-tight">
          Tus finanzas personales, en orden.
        </h1>
        <p class="mt-4 text-base leading-relaxed text-indigo-100">
          Una visión clara de tus cuentas y de tu cartera de inversión, sin
          conectar tus datos bancarios.
        </p>

        <ul class="mt-8 space-y-4">
          <li
            v-for="feature in features"
            :key="feature.text"
            class="flex items-center gap-3 text-sm text-indigo-50"
          >
            <span class="flex size-8 items-center justify-center rounded-lg bg-white/10">
              <component :is="feature.icon" class="size-4" />
            </span>
            {{ feature.text }}
          </li>
        </ul>
      </div>

      <div class="relative flex items-center gap-2 text-xs text-indigo-200">
        <CheckCircleIcon class="size-4" />
        Privacidad por diseño · Sin Open Banking obligatorio
      </div>
    </div>

    <!-- Formulario -->
    <div class="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
      <div class="w-full max-w-md">
        <div class="mb-8 flex items-center gap-3 lg:hidden">
          <div
            class="flex size-10 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white shadow-sm"
          >
            F
          </div>
          <span class="text-xl font-semibold tracking-tight text-gray-900">FinTrack</span>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div class="mb-6">
            <h2 class="text-2xl font-semibold tracking-tight text-gray-900">
              {{ title }}
            </h2>
            <p v-if="subtitle" class="mt-1 text-sm text-gray-500">{{ subtitle }}</p>
          </div>

          <slot />
        </div>

        <p class="mt-6 text-center text-xs text-gray-400">
          FinTrack · Proyecto académico · IES de Teis
        </p>
      </div>
    </div>
  </div>
</template>
