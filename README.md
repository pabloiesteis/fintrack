# FinTrack — frontend

Interfaz web de FinTrack para controlar finanzas personales: autenticación, dashboard,
transacciones, presupuestos e inversiones. Está lista para funcionar sin backend usando
datos mock y para conectarse a NestJS cambiando solo dos variables de entorno.

## Stack

Vue 3 + TypeScript + Vite + Tailwind CSS 4 + Pinia + Vue Router. Gráficos SVG propios
(sin dependencias extra). Requiere Node `^22.18.0 || >=24.12.0`.

## Puesta en marcha

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`).

### Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Type-check (`vue-tsc`) + build de producción en `dist/` |
| `npm run build-only` | Solo build, sin type-check |
| `npm run preview` | Sirve `dist/` localmente |
| `npm run type-check` | Solo comprobación de tipos |

## Modo mock / API real

Por defecto `VITE_USE_MOCKS` no está definido y la app usa `mock.ts`, un backend en
`localStorage` con datos realistas:

- Usuario demo: **demo@fintrack.app** / **demo123**
- Categorías, ~80 transacciones de 6 meses, presupuestos mensuales y 5 posiciones.
- Todo lo que crees/edites se conserva al recargar. Para reiniciar, borra en
  `localStorage` las claves `fintrack:mock-db:v1`, `token` y `user`.

Para usar el backend NestJS:

```bash
cp .env.example .env.local
```

y en `.env.local`:

```env
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:3000/api
```

No hay que modificar stores ni vistas: todas consumen la interfaz `Api` desde
`src/services/index.ts`. El contrato completo de endpoints, DTOs, códigos de estado y
cálculos está en [`API_CONTRACT.md`](./API_CONTRACT.md).

Para entender el desarrollo completo desde el scaffold inicial, consulta
[`RESUMEN_DESARROLLO.md`](./RESUMEN_DESARROLLO.md) o su versión imprimible
[`RESUMEN_DESARROLLO.pdf`](./RESUMEN_DESARROLLO.pdf).

Si vas a empezar el backend sin experiencia previa, sigue la
[`GUIA_BACKEND.md`](./GUIA_BACKEND.md): primeros comandos, orden de trabajo y plan
para compaginarlo con la memoria.

## Estructura

```text
src/
├── services/        # Contrato Api, implementaciones mock/http y errores
├── stores/          # Pinia: auth, categorías, transacciones, presupuestos, inversiones
├── types/           # Modelos de dominio compartidos con el backend
├── utils/           # Formato de moneda/fechas
├── components/
│   ├── ui/          # Botones, modales, inputs, tablas, gráficos, toasts...
│   ├── layout/      # Sidebar, navbar, layout responsive y layout de auth
│   ├── transactions/# Filtros, tabla y formulario de transacciones
│   ├── budgets/     # Tarjetas de presupuesto y formulario
│   └── investments/ # Formulario de posiciones
└── views/           # Login, registro, dashboard y módulos principales
```

## Funcionalidad

- **Dashboard**: KPIs del mes, evolución ingresos/gastos, distribución por categoría,
  presupuestos activos y resumen de cartera.
- **Transacciones**: filtros por mes, tipo, categoría y texto; tabla, paginación, alta,
  edición y borrado con confirmación.
- **Presupuestos**: selección de mes, totales, progreso por categoría y estados
  (normal / aviso / excedido).
- **Inversiones**: posiciones, valor actual, plusvalías/minusvalías, distribución por
  tipo y actualización de cotizaciones (CoinGecko se integrará en el backend).
- Diseño responsive con barra lateral plegable, feedback de carga/éxito/error y
  formularios validados.

## Recomendaciones de entorno

[VS Code](https://code.visualstudio.com/) + extensión
[Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar),
desactivando Vetur. Para depurar en navegador, instala
[Vue Devtools](https://devtools.vuejs.org/guide/installation.html).
