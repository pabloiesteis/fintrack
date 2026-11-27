# Reporte técnico de FinTrack (estado actual pre-backend)

## 1. Resumen ejecutivo

FinTrack es una SPA de finanzas personales e inversiones construida con **Vue 3 + TypeScript + Vite + Pinia + Vue Router + Tailwind CSS 4**. El frontend está funcional en **modo mock** (datos persistidos en `localStorage`) y preparado para conectarse a un backend NestJS mediante un **contrato único de servicios (`Api`)** conmutado por variables de entorno.

- **Objetivo actual**: gestionar autenticación, transacciones, presupuestos e inversiones sin backend real.
- **Persistencia actual**: `localStorage` (`fintrack:mock-db:v1`, `token`, `user`).
- **Conmutación mock/HTTP**: `src/services/index.ts` selecciona `mockApi` o `httpApi` según `VITE_USE_MOCKS`.
- **Estado**: UI, routing protegido, stores Pinia, validaciones, cálculos derivados, toasts, gráficos SVG y documentación de contrato backend implementados.
- **Backend**: no incluido en este repo; el contrato esperado está en `API_CONTRACT.md` y la guía en `GUIA_BACKEND.md`.

## 2. Estructura del proyecto

```text
fintrack/
├─ .env.example                  # Configuración mock/API
├─ API_CONTRACT.md               # Contrato REST esperado para NestJS
├─ GUIA_BACKEND.md               # Guía para implementar backend
├─ README.md / RESUMEN_DESARROLLO.md
├─ package.json                  # Scripts y dependencias
├─ vite.config.ts                # Vite + Vue + Tailwind + alias @
├─ tsconfig*.json                # Configuración TypeScript
├─ index.html                    # Entry HTML
├─ public/
└─ src/
   ├─ main.ts                    # Bootstrap app, Pinia, Router, init auth
   ├─ App.vue                    # Root: RouterView + ToastContainer
   ├─ router/index.ts            # Rutas, guards, títulos
   ├─ types/index.ts             # Modelos de dominio y tipos derivados
   ├─ services/                  # Contrato Api, mock, http, errores, selector
   ├─ stores/                    # Pinia: auth, categories, transactions, budgets, investments
   ├─ composables/useToast.ts    # Notificaciones globales
   ├─ utils/{date,format}.ts     # Utilidades de fecha y formato
   ├─ assets/styles/             # Tailwind + variables/base/utilities
   ├─ components/
   │  ├─ layout/                 # AppLayout, AppSidebar, AppNavbar, AuthLayout
   │  ├─ ui/                     # Componentes reutilizables (inputs, modal, charts...)
   │  ├─ transactions/           # TransactionFormModal
   │  ├─ budgets/                # BudgetCard, BudgetFormModal
   │  └─ investments/            # InvestmentFormModal
   └─ views/                     # Dashboard, auth, transacciones, presupuestos, inversiones
```

**Notas**:
- `src/stores/counter.ts` y `src/components/layout/AppSidebar(obsoleto).vue` son restos del scaffold/no usados en el flujo principal.
- `src/assets/styles/utilities.css` contiene utilidades heredadas de un proyecto anterior (no centrales al flujo actual).

## 3. Stack, configuración y arranque

### 3.1 Dependencias (`package.json`)
- **Runtime**: `vue`, `vue-router`, `pinia`, `@heroicons/vue`, `tailwindcss`, `@tailwindcss/vite`.
- **Build/dev**: `vite`, `@vitejs/plugin-vue`, `vite-plugin-vue-devtools`, `typescript`, `vue-tsc`, `npm-run-all2`.
- **Scripts**:
  - `npm run dev`: desarrollo.
  - `npm run build`: `vue-tsc --build` + `vite build`.
  - `npm run type-check`: comprobación de tipos.
  - `npm run preview`: servir build.

### 3.2 Vite (`vite.config.ts`)
- Plugins: Vue, Vue DevTools, Tailwind.
- Alias: `@` → `src`.

### 3.3 Variables de entorno (`.env.example`, `src/env.d.ts`)
- `VITE_USE_MOCKS=true` por defecto (si no se define o no es `"false"`).
- `VITE_API_URL=http://localhost:3000/api` para backend real.
- Tipado en `env.d.ts`: `ImportMetaEnv` / `ImportMeta`.

### 3.4 Bootstrap (`src/main.ts`)
1. Crea la app Vue.
2. Instala Pinia y Router.
3. Llama `useAuthStore().init()` para restaurar sesión desde `localStorage`.
4. Monta en `#app`.

## 4. Modelo de dominio (`src/types/index.ts`)

### 4.1 Entidades base
| Tipo | Campos clave | Uso |
|---|---|---|
| `User` | `id, name, email, createdAt?` | Sesión/usuario |
| `AuthResponse` | `token, user` | Login/registro |
| `Category` | `id, name, type, color, icon` | Clasificación ingresos/gastos |
| `Transaction` | `id, type, amount, description, date, categoryId, notes?` | Movimientos |
| `Budget` | `id, categoryId, amount, month` | Límite mensual por categoría |
| `Investment` | `id, symbol, name, type, quantity, buyPrice, currentPrice, currency` | Posición de cartera |

### 4.2 Inputs/queries
- `TransactionInput`, `BudgetInput`, `InvestmentInput`: DTOs de alta/edición.
- `TransactionQuery`: `month, type, categoryId, search, from, to` (soportado por contrato/mock).

### 4.3 Tipos derivados para UI
- `BudgetWithProgress`: añade `category, spent, remaining, percent, status`.
- `PortfolioTotals`: `invested, value, profitLoss, profitLossPercent, positions`.
- `ChartSegment`, `MonthlySeriesPoint`, `TransactionFilters`.

## 5. Capa de servicios (núcleo de desacoplamiento)

```mermaid
flowchart LR
  UI[Views / Components] --> ST[Pinia Stores]
  ST --> API[services/index.ts\nexport api: Api]
  API -->|VITE_USE_MOCKS != 'false'| MOCK[mock.ts\nlocalStorage + seed + validaciones]
  API -->|VITE_USE_MOCKS == 'false'| HTTP[http.ts\nfetch REST]
  MOCK --> LS[(localStorage)]
  HTTP --> BE[(NestJS /api)]
```

### 5.1 Contrato (`src/services/api.ts`)
Interfaz `Api` consumida por todas las stores. Garantiza que la UI no dependa de la implementación.

### 5.2 Selector (`src/services/index.ts`)
- `isMockMode = (VITE_USE_MOCKS ?? "true") !== "false"`.
- Exporta `api`, `isMockMode`, `ApiError`, `getErrorMessage`.
- Permite migrar a backend sin tocar stores/vistas.

### 5.3 Manejo de errores (`src/services/errors.ts`)
- `ApiError(message, status)`.
- `getErrorMessage(err, fallback)`: normaliza errores para mostrar mensajes consistentes.

### 5.4 Cliente HTTP (`src/services/http.ts`)
- `BASE_URL = VITE_API_URL || "/api"`, sin slash final.
- Añade `Authorization: Bearer <token>` si existe en `localStorage`.
- Serializa JSON, parsea respuestas texto/JSON, maneja `204`.
- Convierte fallos de red en `ApiError` claro.
- Endpoints implementados: auth, categories, transactions CRUD, budgets CRUD, investments CRUD + `refreshQuotes`.

### 5.5 Mock API (`src/services/mock.ts`)
Simula backend con latencia, validaciones y persistencia.

**Persistencia y semilla**:
- Clave DB: `fintrack:mock-db:v1`.
- Seed inicial: usuario demo (`demo@fintrack.app` / `demo123`), 13 categorías, transacciones de 6 meses, presupuestos por mes, 5 inversiones.
- `nextIds` para autoincrementos.

**Validaciones/reglas**:
- Auth: email válido, password >= 6, email único (409), credenciales inválidas (401), token inválido (401).
- Transacciones: descripción obligatoria, `amount > 0`, fecha `YYYY-MM-DD`, categoría existente y del mismo tipo.
- Presupuestos: `amount > 0`, mes `YYYY-MM`, categoría existente, único por categoría+mes (409).
- Inversiones: símbolo/nombre obligatorios, `quantity > 0`, `buyPrice > 0`, `currentPrice` opcional (fallback a buy/current).

**Comportamiento**:
- Listados ordenados (transacciones por fecha desc; inversiones por valor actual desc).
- `refreshQuotes()` aplica variación aleatoria pequeña y persiste.
- Latencia simulada (`180-400ms`) para estados de carga reales.

## 6. Estado global (Pinia stores)

### 6.1 `auth.ts`
- **Estado**: `user`, `token`, `loading`, `error`.
- **Persistencia sesión**: `token` y `user` en `localStorage`.
- **Acciones**: `login`, `register`, `logout`, `init`.
- **Diseño**: la store no navega; el router/vistas deciden redirecciones.

### 6.2 `categories.ts`
- Carga y cachea categorías (`loaded` evita recargas innecesarias).
- Getters: `expenseCategories`, `incomeCategories`, `byId`.

### 6.3 `transactions.ts`
- **Estado**: items, loading/saving/error, filtros reactivos, paginación (`PAGE_SIZE=8`).
- **Filtros**: búsqueda, tipo, categoría, mes.
- **Derivados**: `sorted`, `filtered`, `summary` (income/expense/balance/count), `paginated`, `totalPages`.
- **Helpers**: `forMonth`, `totalsForMonth`, `totalByType`.
- **CRUD**: llama a `api.transactions.*` y actualiza estado local.
- **Nota**: filtrado/paginación se hacen en cliente sobre el dataset cargado.

### 6.4 `budgets.ts`
- Carga presupuestos por mes (`fetchMonth`).
- `withProgress`: cruza presupuestos + transacciones de gasto del mes + categoría.
  - `spent = Σ transacciones expense de categoría/mes`.
  - `percent = spent/amount*100`.
  - `status`: `over >=100`, `warning >=80`, `ok`.
- `totals`: agregados globales del mes.
- `availableCategories`: gasto sin presupuesto en el mes actual (útil para formularios).

### 6.5 `investments.ts`
- CRUD + `refreshQuotes`.
- `totals`: invertido, valor, P/L, P/L %, posiciones.
- `allocation`: distribución por tipo (`stock/etf/crypto`) para donut chart.
- Ordena por valor actual (`quantity * currentPrice`).

## 7. Routing y control de acceso (`src/router/index.ts`)

```mermaid
flowchart TD
  A[Navegación a ruta] --> B{requiresAuth != false?}
  B -->|Sí| C{isAuthenticated?}
  C -->|No| D[Redirect /login?redirect=fullPath]
  C -->|Sí| E[Permitir]
  B -->|No /login /register| F{isAuthenticated?}
  F -->|Sí| G[Redirect /dashboard]
  F -->|No| E
```

- **Rutas públicas**: `/login`, `/register`.
- **Rutas protegidas** bajo `AppLayout`: `/`, `/transactions`, `/budgets`, `/investments`.
- **Guard global**: protege rutas y evita que usuario autenticado vuelva a login/register.
- **Post-guard**: actualiza `document.title` con `meta.title`.
- **Scroll**: siempre al top.
- **Catch-all**: redirige a `/`.

## 8. Composición UI y layouts

### 8.1 Root
- `App.vue`: renderiza `<RouterView />` y `<ToastContainer />` global.

### 8.2 Layout autenticado (`AppLayout.vue`)
- Sidebar fijo en desktop, drawer en móvil con overlay.
- Navbar superior con toggle sidebar.
- `<main>` con `RouterView` para vistas protegidas.

### 8.3 Navegación (`AppSidebar.vue`, `AppNavbar.vue`)
- Sidebar: menú, estado activo por ruta, perfil usuario, logout.
- Navbar: título de ruta (`meta.title`), fecha actual, badge "Modo demo" si `isMockMode`, avatar/iniciales.

### 8.4 Layout auth (`AuthLayout.vue`)
- Panel de marca + formulario; usado por Login/Register.

## 9. Vistas y flujos funcionales

### 9.1 Login / Register
- **Login** (`LoginView.vue`): valida credenciales vía `authStore.login`, respeta `redirect`, muestra errores, botón rellenar demo.
- **Register** (`RegisterView.vue`): valida confirmación de contraseña, crea cuenta vía store, redirige a dashboard.

### 9.2 Dashboard (`DashboardView.vue`)
**Carga inicial**: `fetchAll()` de categorías, transacciones, inversiones y `fetchMonth()` de presupuestos.

**Muestra**:
- KPIs: ingresos, gastos, balance, valor cartera; con deltas/tendencias.
- Gráfico barras 6 meses (ingresos vs gastos).
- Donut gastos por categoría del mes.
- Top presupuestos con progreso.
- Resumen cartera y distribución por tipo.
- Últimos movimientos del mes.

**Cálculos clave**:
- Totales mensuales desde `transactionsStore.totalsForMonth`.
- Ahorro: `balance / income * 100`.
- Delta vs mes anterior: `(actual-anterior)/anterior*100`.

### 9.3 Transacciones (`TransactionsView.vue`)
- Filtros: búsqueda, tipo, categoría, mes; botón limpiar.
- Resumen de filtrado (ingresos/gastos/balance/count).
- Tabla desktop / tarjetas móvil.
- Paginación cliente.
- CRUD con `TransactionFormModal` + `ConfirmDialog`.
- Soporta deep-link `?new=1` para abrir modal de alta.

### 9.4 Presupuestos (`BudgetsView.vue`)
- Selector de mes (dispara `fetchMonth`).
- KPIs: presupuestado, gastado, disponible, uso global.
- Barra de progreso global.
- Grid de `BudgetCard` con estado (`ok/warning/over`).
- CRUD con `BudgetFormModal` + confirmación borrado.
- Deep-link `?new=1`.

### 9.5 Inversiones (`InvestmentsView.vue`)
- KPIs de cartera: invertido, valor actual, P/L, posiciones.
- Tabla/tarjetas por posición con P/L absoluto y %.
- Distribución por tipo (donut) y resumen.
- Refresh de cotizaciones (`refreshQuotes`) con toast.
- CRUD con `InvestmentFormModal` + confirmación borrado.
- Banner en mock indicando cotizaciones simuladas.
- Deep-link `?new=1`.

## 10. Componentes UI y utilidades transversales

### 10.1 UI base
- `AppButton`: variantes, tamaños, loading, disabled, block.
- `AppInput/AppSelect/AppTextarea`: labels, errores, hints, accesibilidad básica (`aria-*`).
- `AppModal`: Teleport, bloqueo scroll body, Escape/backdrop close, footer slot.
- `ConfirmDialog`: confirmación de acciones destructivas.
- `StatCard`, `ProgressBar`, `CategoryIcon`, `EmptyState`, `PageHeader`.

### 10.2 Visualización
- `DonutChart.vue`: SVG con segmentos calculados por proporción; leyenda y centro.
- `BarChart.vue`: barras ingresos/gastos por mes, tooltip simple por hover.

### 10.3 Toasts
- `useToast.ts`: estado global singleton (refs a nivel módulo), auto-dismiss.
- `ToastContainer.vue`: renderiza toasts success/error/info.

### 10.4 Formato y fechas (`utils/`)
- `format.ts`: EUR, compact EUR, números, porcentajes con signo, iniciales.
- `date.ts`: `todayISO`, `currentMonth`, `addMonths`, `lastMonths`, `formatMonth/Date`, parseo seguro.

## 11. Estilos y diseño

- `main.css` importa Tailwind v4 + `variables.css`, `base.css`, `utilities.css`.
- `variables.css`: tokens de color/radio/fuente/espaciado (alineados con indigo).
- `base.css`: reset ligero, tipografía, focus visible, scrollbar.
- Tailwind se usa directamente en componentes para layout/responsive.
- Responsive: sidebar drawer en móvil, tablas pasan a tarjetas, grids adaptativos.

## 12. Flujos end-to-end representativos

### 12.1 Arranque y restauración de sesión
1. `main.ts` crea Pinia/Router y llama `auth.init()`.
2. `auth.init()` lee `token/user` de `localStorage`.
3. Al navegar, `router.beforeEach` aplica guard de autenticación.

### 12.2 Alta de transacción
1. Usuario abre modal (botón o `?new=1`).
2. `TransactionFormModal` valida campos y coherencia tipo-categoría.
3. Llama `transactionsStore.create`.
4. Store usa `api.transactions.create` (mock/http).
5. Store actualiza `items`; vista recalcula resúmenes/filtros; toast éxito.

### 12.3 Progreso de presupuesto
1. `budgetsStore.fetchMonth(month)` obtiene presupuestos.
2. `withProgress` calcula gasto cruzando transacciones expense del mismo mes/categoría.
3. UI muestra barra, porcentaje y estado semántico.

### 12.4 Refresh de cotizaciones
1. Usuario pulsa "Actualizar cotizaciones".
2. `investmentsStore.refreshQuotes()` llama API.
3. Mock muta precios con variación aleatoria; HTTP llamaría endpoint backend.
4. Store reemplaza items ordenados; KPIs/donut se recalculan.

## 13. Contrato backend y preparación para integración

`API_CONTRACT.md` define el contrato para NestJS. Puntos clave:
- **Base URL**: `VITE_API_URL` (`/api` por defecto).
- **Auth**: Bearer JWT en rutas protegidas.
- **Errores**: `{ message: string | string[] }`.
- **Fechas**: `YYYY-MM-DD`, meses `YYYY-MM`, montos en EUR.
- **Endpoints**: auth, categories, transactions CRUD, budgets CRUD, investments CRUD + quotes refresh.
- **Responsabilidad backend**: validación, persistencia, cálculo cotizaciones reales (CoinGecko), auth real.
- **Responsabilidad frontend**: cálculos derivados de UI (progreso presupuesto, KPIs agregados, distribución charts).

**Para conectar backend real**:
1. Implementar endpoints según contrato.
2. Configurar `.env.local` con `VITE_USE_MOCKS=false` y `VITE_API_URL`.
3. Mantener formato de respuestas/errores.

## 14. Observaciones técnicas y riesgos actuales

- **Filtrado/paginación en cliente**: adecuado para mock/demo; con muchos datos debería moverse a backend.
- **Seguridad mock**: token/usuario en `localStorage` y passwords en mock DB; solo válido para desarrollo/demo.
- **Auth `me()` no se revalida al iniciar**: `init()` restaura sesión local; si token caduca en backend real, habrá que validar `/auth/me` al bootstrap o en interceptor 401.
- **Sin tests automatizados**: no hay suites unit/e2e en scripts; verificación manual/build/type-check.
- **Archivos legacy**: `counter.ts`, sidebar obsoleto y utilidades CSS antiguas pueden limpiar para reducir ruido.
- **Moneda fija EUR**: modelo permite `currency`, pero UI/formato asume EUR.
- **Accesibilidad**: base razonable (labels, aria en modal/inputs), pero faltaría auditoría completa.

## 15. Mapa rápido de archivos clave

| Área | Archivos |
|---|---|
| Bootstrap/config | `src/main.ts`, `vite.config.ts`, `tsconfig.app.json`, `.env.example` |
| Routing | `src/router/index.ts` |
| Tipos | `src/types/index.ts` |
| Servicios | `src/services/api.ts`, `src/services/index.ts`, `src/services/mock.ts`, `src/services/http.ts`, `src/services/errors.ts` |
| Stores | `src/stores/auth.ts`, `categories.ts`, `transactions.ts`, `budgets.ts`, `investments.ts` |
| Layout | `src/components/layout/AppLayout.vue`, `AppSidebar.vue`, `AppNavbar.vue`, `AuthLayout.vue` |
| Vistas | `src/views/DashboardView.vue`, `transactions/TransactionsView.vue`, `budgets/BudgetsView.vue`, `investments/InvestmentsView.vue`, `auth/*` |
| UI/Forms | `src/components/ui/*`, `components/transactions/TransactionFormModal.vue`, `components/budgets/*`, `components/investments/*` |
| Utils | `src/utils/date.ts`, `src/utils/format.ts`, `src/composables/useToast.ts` |
| Contrato backend | `API_CONTRACT.md`, `GUIA_BACKEND.md` |

---

**Conclusión**: FinTrack tiene una base frontend sólida y bien desacoplada para un proyecto académico/pre-MVP. La decisión de usar un contrato `Api` con implementación mock y HTTP es el punto arquitectónico más importante: permite desarrollar UX y lógica de presentación sin backend y habilita una migración incremental a NestJS con impacto mínimo en la UI.