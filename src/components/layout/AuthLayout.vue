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
    class="relative flex min-h-dvh w-full overflow-hidden bg-[#09090f] p-4 text-zinc-100 sm:p-8 lg:p-12"
  >
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.22),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(16,185,129,0.08),transparent_22%),linear-gradient(180deg,#10101a_0%,#09090f_55%,#07070c_100%)]"
    />
    <div
      class="pointer-events-none absolute inset-0 opacity-[0.08] [bg-[linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)]),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:32px_32px]"
    />

    <div
      class="relative mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#11111a]/70 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl lg:grid-cols-2"
    >
      <!-- Panel principal de marca -->
      <div
        class="flex flex-col justify-between border-b border-white/8 p-8 sm:p-10 lg:border-b-0 lg:border-r lg:p-12"
      >
        <div>
          <div class="mb-12 flex items-center gap-4">
            <div
              class="flex size-14 items-center justify-center rounded-2xl bg-indigo-500/10 ring-1 ring-inset ring-indigo-400/25"
            >
              <img
                src="/src/assets/img/fintrack-logo-notext.png"
                alt="FinTrack"
                class="size-9 object-contain"
              />
            </div>
            <div>
              <p class="text-3xl font-semibold tracking-[0.22em] text-white">
                FINTRACK
              </p>
              <p
                class="mt-1 text-xs uppercase tracking-[0.24em] text-indigo-300/70"
              >
                Personal finance terminal
              </p>
            </div>
          </div>

          <div class="max-w-md">
            <p
              class="mb-4 inline-flex rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-indigo-300"
            >
              Control financiero
            </p>
            <h1
              class="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Tus finanzas personales, en orden.
            </h1>
            <p
              class="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base"
            >
              Una visión clara de tus cuentas y de tu cartera de inversión, sin
              conectar tus datos bancarios.
            </p>

            <ul class="mt-8 space-y-3">
              <li
                v-for="feature in features"
                :key="feature.text"
                class="flex items-center gap-3 rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3 text-sm text-zinc-300"
              >
                <span
                  class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/12 text-indigo-300 ring-1 ring-inset ring-indigo-400/20"
                >
                  <component :is="feature.icon" class="size-4" />
                </span>
                {{ feature.text }}
              </li>
            </ul>
          </div>
        </div>

        <div
          class="mt-10 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-zinc-500"
        >
          <span class="size-1.5 rounded-full bg-emerald-400"></span>
          Privacidad por diseño · Sin Open Banking obligatorio
        </div>
      </div>

      <!-- Formulario -->
      <div class="flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div class="w-full max-w-md">
          <div
            class="rounded-2xl border border-white/10 bg-[#141420]/90 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_20px_50px_rgba(0,0,0,0.45)] sm:p-8"
          >
            <div class="mb-6">
              <p
                class="mb-2 text-[11px] uppercase tracking-[0.2em] text-indigo-300/80"
              >
                Acceso seguro
              </p>
              <h2 class="text-2xl font-semibold tracking-tight text-white">
                {{ title }}
              </h2>
              <p v-if="subtitle" class="mt-1 text-sm text-zinc-400">
                {{ subtitle }}
              </p>
            </div>

            <slot />
          </div>

          <p class="mt-5 text-center text-xs text-zinc-500">
            FinTrack · Proyecto académico · IES de Teis
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
