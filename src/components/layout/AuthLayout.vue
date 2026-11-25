<script setup lang="ts">
import {
  BanknotesIcon,
  ChartPieIcon,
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
  <div
    class="flex min-h-dvh w-full bg-linear-to-t from-gray-900 via-gray-800 to-indigo-900 p-10 sm:p-30"
  >
    <div
      class="flex items-center justify-center w-full overflow-hidden shadow-sm"
    >
      <!-- Panel principal de marca -->
      <div class="flex w-1/2 flex-col py-10">
        <div class="flex items-center justify-start mb-10">
          <img
            src="/src/assets/img/fintrack-logo-notext.png"
            alt="FinTrack"
            class="size-30 mb-5 p-4 object-contain"
          />
          <span
            class="text-4xl font-semibold uppercase tracking-wider text-white"
            >FINTRACK</span
          >
        </div>

        <div class="flex flex-col max-w-md gap-2">
          <h1
            class="text-3xl text-white font-semibold leading-tight tracking-tight lg:text-4xl"
          >
            Tus finanzas personales, en orden.
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-indigo-100 lg:text-base">
            Una visión clara de tus cuentas y de tu cartera de inversión, sin
            conectar tus datos bancarios.
          </p>

          <ul class="mt-5 mb-2 space-y-3">
            <li
              v-for="feature in features"
              :key="feature.text"
              class="flex items-center gap-3 text-sm text-indigo-50"
            >
              <span
                class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/10"
              >
                <component :is="feature.icon" class="size-4" />
              </span>
              {{ feature.text }}
            </li>
          </ul>
        </div>

        <div class="flex items-center gap-2 mt-5 text-xs text-indigo-200">
          Privacidad por diseño · Sin Open Banking obligatorio
        </div>
      </div>

      <!-- Formulario -->
      <div class="flex w-1/2 items-center justify-center px-6 py-8">
        <div class="w-full max-w-md">
          <div
            class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div class="mb-5">
              <h2 class="text-2xl font-semibold tracking-tight text-gray-900">
                {{ title }}
              </h2>
              <p v-if="subtitle" class="mt-1 text-sm text-gray-500">
                {{ subtitle }}
              </p>
            </div>

            <slot />
          </div>

          <p class="mt-5 text-center text-xs text-gray-400">
            FinTrack · Proyecto académico · IES de Teis
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
