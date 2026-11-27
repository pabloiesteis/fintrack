# FinTrack: resumen del desarrollo desde el scaffold inicial

**Documento de seguimiento entregado el 22 de noviembre de 2026.**
Explica qué se entregó como base, qué se ha construido encima, por qué se hizo cada
parte y cómo se comprueba. Compleméntalo con `README.md` (uso) y `API_CONTRACT.md`
(paso al backend).

---

## 1. Resumen ejecutivo

El punto de partida era un **scaffold de Vue 3 + TypeScript + Vite + Tailwind**
con la navegación y el layout dibujados, un login simulado y cuatro vistas vacías
idénticas. No existía modelo de datos, capa de API, CRUD, gráficos ni feedback de
operaciones.

Sobre esa base se ha construido un **frontend completo y funcional** con:

- Autenticación (login y registro) con sesión persistente y guard de rutas.
- Dashboard con KPIs, gráfico de barras de 6 meses, gráfico de dona por categoría,
  presupuestos activos y resumen de cartera.
- Transacciones con filtros, paginación, alta, edición y borrado.
- Presupuestos por mes con seguimiento del porcentaje de cumplimiento.
- Inversiones con posiciones, valor actual, plusvalías/minusvalías y refresco de
  cotizaciones.
- Diseño responsive con indigo `#4F46E5`, sidebar colapsable y barra superior,
  formularios validados y estados de carga/error/éxito.
- Una capa de servicios con **un solo contrato `Api` y dos implementaciones**:
  datos mock en `localStorage` y HTTP contra NestJS. Cambiar de una a otra solo
  requiere dos variables de entorno.

El backend aún no existe: su trabajo se ha delineado en `API_CONTRACT.md`. El
frontend arranca y se usa íntegro en modo mock.

### Magnitud del trabajo

| Concepto | Dato |
| --- | --- |
| Archivos modificados respecto al scaffold | 20 |
| Líneas añadidas / eliminadas en esos archivos | +2.098 / -351 |
| Archivos nuevos en `src/` | 34 |
| Documentos nuevos | `API_CONTRACT.md`, `.env.example`, `RESUMEN_DESARROLLO.md` |
| Resultado de `npm run build` | Correcto (type-check + build) |

---

## 2. Punto de partida: lo que ya habías entregado

El estado inicial está en el commit `3b3eba5` (*Arreglar errores*). El scaffold
aportaba una estructura correcta pero todavía no una aplicación:

| Parte | Estado en la base |
| --- | --- |
| `package.json` | Vue 3, TypeScript, Vite, Tailwind, Pinia, Vue Router y Heroicons ya instalados. |
| `src/router/index.ts` | Rutas `/login`, `/register` y layout con hijos `dashboard`, `transactions`, `budgets`, `investments`. Guard que redirigía a login. |
| `src/components/layout/AppLayout.vue` | Estructura flex con sidebar + navbar + `<RouterView />`. |
| `AppSidebar.vue` / `AppNavbar.vue` | Sidebar colapsable con iconos y enlaces; navbar con botón de menú. |
| `src/stores/auth.ts` | Login y registro **simulados** con `setTimeout`, usuario inventado a partir del email y token falso. Llamaba a `router.push()` dentro del store. |
| `src/views/auth/LoginView.vue` / `RegisterView.vue` | Formularios simples con validación mínima (`password.length >= 6`) y manejo local de `loading`/`error`. |
| `src/views/DashboardView.vue` | Un `<h1>Dashboard</h1>` y un párrafo. |
| `TransactionsView.vue`, `BudgetsView.vue`, `InvestmentsView.vue` | Las tres eran copias del dashboard: mismo título y párrafo. |
| `src/assets/styles/` | Variables de color, estilos base y utilidades de Tailwind. |
| Otros | `stores/counter.ts`, `AppSidebar(obsoleto).vue`, `imagen.png` y el PDF de la memoria. |

**Limitaciones claras de la base:** no había tipos de dominio, ni llamadas HTTP,
ni datos de demostración, ni forma de crear/editar/borrar nada, ni gráficos, ni
notificaciones, ni cálculo de presupuestos o plusvalías. Los botones "Nueva
transacción" no existían.

> `imagen.png` aparece borrada y el PDF `Memoria_FinTrack_EntregaParcial.pdf`
> aparece sin versionar en `git status` desde antes de empezar. No los he
> modificado; el PDF solo se ha leído para extraer los requisitos.

---

## 3. Requisitos tomados de la memoria del proyecto

Del PDF se extrajeron estos requisitos, que han guiado toda la implementación:

- **Módulo de finanzas personales**: registro de ingresos y gastos,
  categorización, presupuestos mensuales y visualización de resúmenes y gráficos.
- **Módulo de inversiones**: el usuario introduce manualmente posiciones (activo,
  cantidad, precio de compra); la aplicación consulta precios y calcula valor de
  cartera, plusvalías y minusvalías.
- **Alcance**: autenticación, CRUD completo de los elementos principales,
  dashboard con KPIs, integración con API de precios e interfaz responsive.
- **Stack previsto**: Vue 3 + TypeScript + Vite en frontend; NestJS + PostgreSQL
  + Prisma y JWT en backend; Tailwind para estilos; CoinGecko para cotizaciones.
- **Diseño**: color principal indigo `#4F46E5`, grises neutros, sidebar
  colapsable + barra superior, contraste y tamaños legibles, formularios claros y
  feedback visual inmediato de carga/error/éxito.
- **Fuera de alcance**: Open Banking, compra/venta real y apps móviles nativas.

La memoria menciona ApexCharts o Chart.js como "pendiente de desarrollo". Se
decidió no añadir dependencias y dibujar los gráficos con SVG/CSS propio, dejando
la puerta abierta a cambiarlos después.

---

## 4. Decisiones de arquitectura

Estas decisiones son la clave para entender el código:

1. **Un contrato, dos implementaciones.** Todas las stores importan `api` desde
   `src/services/index.ts`. Ese objeto cumple la interfaz `Api` y puede ser
   `mockApi` o `httpApi`. Ninguna vista sabe de dónde vienen los datos.
2. **Mock por defecto, API real por configuración.** `VITE_USE_MOCKS` solo se
   desactiva cuando vale exactamente `"false"`. Con `VITE_API_URL` se apunta al
   backend (por defecto `/api`). No hay `if` de entorno repartidos por la app.
3. **Persistencia local.** El mock guarda su "base de datos" en
   `fintrack:mock-db:v1` y la sesión en `token` y `user`. Así se puede recargar la
   página sin perder altas, ediciones ni borrados.
4. **Datos sembrados relativos a la fecha actual.** Transacciones y presupuestos
   se generan para los últimos 6 meses; por eso el dashboard siempre tiene
   información aunque se abra en otro mes.
5. **El frontend calcula los derivados.** Gastos por categoría, porcentajes de
   presupuesto (`ok` < 80 %, `warning` ≥ 80 %, `over` ≥ 100 %), balance, tasa de
   ahorro, invested/value/profit-loss y su porcentaje se calculan en `computed`.
   El backend solo entrega datos brutos.
6. **Gráficos sin dependencias nuevas.** `DonutChart` y `BarChart` son componentes
   SVG con CSS, ligeros y suficientes para la memoria.
7. **Acciones rápidas con query string.** Los enlaces "Nueva transacción",
   "Nuevo presupuesto" y "Nueva posición" usan `?new=1`. La vista correspondiente
   abre el modal al montar y limpia la query.
8. **El store de auth no navega.** Antes hacía `router.push()`; ahora solo
   gestiona sesión. La navegación la hace el componente o el guard de rutas, lo
   que evita acoplamiento y funciona incluso fuera de componentes.

Esquema de flujo de datos:

```text
Vista (Vue)  ->  Store (Pinia)  ->  api (services/index.ts)
                                      |-- mock.ts  -> localStorage
                                      `-- http.ts  -> NestJS REST (/api)
```

---

## 5. Trabajo realizado, parte por parte

### Parte 1. Modelo de dominio y utilidades

**Archivos nuevos:** `src/types/index.ts`, `src/utils/format.ts`,
`src/utils/date.ts`.

Se definieron los tipos compartidos que después ha usado todo el proyecto:

- `User`, `AuthResponse`, `Category`, `Transaction`, `TransactionInput`,
  `TransactionQuery`, `Budget`, `BudgetInput`, `Investment`, `InvestmentInput`.
- Tipos derivados de interfaz: `BudgetWithProgress`, `PortfolioTotals`,
  `ChartSegment`, `MonthlySeriesPoint`, `TransactionFilters`.
- Uniones literales: `TransactionType = "income" | "expense"` e
  `InvestmentType = "stock" | "etf" | "crypto"`.

Esto eliminó el `any` del scaffold y permitió que el contrato de API, las stores
y los formularios hablen el mismo lenguaje. Las utilidades centralizan formato de
moneda/porcentaje/fechas, `currentMonth()`, `addMonths()`, `lastMonths()`,
`monthFromDate()` y `todayISO()`.

### Parte 2. Capa de servicios (la pieza central)

**Archivos nuevos:** `src/services/api.ts`, `errors.ts`, `mock.ts`, `http.ts`,
`index.ts`.

`api.ts` declara la interfaz que consume la aplicación:

```ts
interface Api {
  auth: { login; register; me };
  categories: { list };
  transactions: { list; create; update; remove };
  budgets: { list; create; update; remove };
  investments: { list; create; update; remove; refreshQuotes };
}
```

`errors.ts` define `ApiError` (con `status`) y `getErrorMessage(err, fallback)`,
de modo que cualquier vista muestra un mensaje legible sin importar si el error
viene del mock, de `fetch` o de NestJS.

`mock.ts` implementa todo el contrato contra `localStorage`:

- Usuario demo `demo@fintrack.app` / `demo123`.
- 13 categorías (9 de gasto, 4 de ingreso) con color e icono.
- Transacciones generadas para los últimos 6 meses (83 en la ejecución de prueba).
- 8 presupuestos por mes durante esos 6 meses.
- 5 posiciones: BTC, ETH, AAPL, VWCE y TSLA.
- Validaciones reales: importe > 0, fechas `YYYY-MM-DD`, categoría coherente con
  el tipo, mes `YYYY-MM`, duplicados de email y de presupuesto categoría/mes.
- Latencia simulada de 180-400 ms para que se vean los estados de carga.
- `refreshQuotes()` aplica una variación aleatoria pequeña al precio actual.
- Token con formato `mock.<userId>.<timestamp>` y `auth/me` que valida la sesión.

`http.ts` implementa los mismos métodos con `fetch`, añade
`Authorization: Bearer <token>`, serializa los filtros como query string, parsea
`{ message }` o `message[]` y convierte fallos de red en un `ApiError` con
mensaje en español.

`index.ts` decide la implementación activa y exporta `api`, `isMockMode`,
`ApiError` y `getErrorMessage`.

### Parte 3. Stores de Pinia

**Archivos nuevos:** `stores/categories.ts`, `transactions.ts`, `budgets.ts`,
`investments.ts`; **rehecho:** `stores/auth.ts`.

| Store | Estado y cálculos | Acciones |
| --- | --- | --- |
| `auth` | `user`, `token`, `isAuthenticated`, `loading`, `error` | `login`, `register`, `logout`, `me`, `init` |
| `categories` | `items`, `expenseCategories`, `incomeCategories`, `byId` | `fetchAll` (con caché) |
| `transactions` | `filters`, `page`, `sorted`, `filtered`, `summary`, `paginated`, `totalPages`, `totalsForMonth`, `totalByType` | `fetchAll`, `create`, `update`, `remove`, `resetFilters` |
| `budgets` | `month`, `withProgress`, `totals`, `availableCategories` | `fetchMonth`, `create`, `update`, `remove` |
| `investments` | `totals`, `allocation`, `byId`, `loaded` | `fetchAll`, `create`, `update`, `remove`, `refreshQuotes` |

Detalles importantes:

- Las transacciones se filtran y paginan **en cliente** (8 por página); el
  backend debe devolver el listado completo cuando no recibe query.
- Los presupuestos cruzan `budgets` con `transactions` y `categories` para
  sacar `spent`, `remaining`, `percent` y `status`.
- La cartera calcula `invested = Σ cantidad × precio de compra`,
  `value = Σ cantidad × precio actual` y la plusvalía resultante.
- Cada store expone `loading`, `saving` y `error` para que las vistas puedan
  mostrar feedback sin lógica duplicada.

### Parte 4. Componentes de interfaz reutilizables

**Archivos nuevos en `src/components/ui/` y `src/composables/`:**

| Componente | Función |
| --- | --- |
| `AppButton` | Botón con variantes, `loading`, `block` y soporte de `RouterLink`. |
| `AppInput`, `AppSelect`, `AppTextarea` | Campos con etiqueta, error, `v-model` y estilos coherentes. |
| `AppModal` | Modal accesible con `role="dialog"`, cierre por overlay/Esc y cabecera/pie. |
| `ConfirmDialog` | Confirmación antes de borrar. |
| `StatCard` | KPI con icono, tono de color y trend (arriba/abajo/neutro). |
| `DonutChart` | Gráfico de dona SVG + leyenda vertical. |
| `BarChart` | Barras de ingresos/gastos por mes en SVG. |
| `ProgressBar` | Barra de cumplimiento con colores por estado. |
| `CategoryIcon` | Icono Heroicons según el `icon` de cada categoría. |
| `EmptyState`, `PageHeader` | Estados vacíos y cabecera de página con acciones. |
| `ToastContainer` + `useToast.ts` | Notificaciones de éxito/error/error global. |

### Parte 5. Modales y tarjetas de cada módulo

**Archivos nuevos:** `TransactionFormModal.vue`, `BudgetFormModal.vue`,
`InvestmentFormModal.vue`, `BudgetCard.vue`.

- `TransactionFormModal`: tipo (gasto/ingreso), importe, fecha, descripción,
  categoría filtrada por tipo y notas. Valida antes de llamar a la store y muestra
  el error devuelto por la API.
- `BudgetFormModal`: categoría de gasto todavía sin presupuesto en ese mes,
  importe y mes. Reutilizable para alta y edición.
- `InvestmentFormModal`: símbolo, nombre, tipo, cantidad, precio de compra y
  precio actual opcional.
- `BudgetCard`: muestra categoría, presupuestado, gastado, restante, barra de
  progreso, porcentaje y acciones de editar/eliminar.

Los tres modales siguen el mismo patrón: reciben `open` y un elemento opcional,
emiten `close` / `saved`, usan `saving` de la store y cierran solo tras éxito.

### Parte 6. Vistas funcionales

**`LoginView.vue` y `RegisterView.vue`:** rehechas con `AuthLayout.vue`
compartido, botón "Rellenar" con las credenciales demo, toggle de contraseña,
confirmación de contraseña en registro, validación y mensajes de error. El login
respeta `?redirect=` para volver a la ruta solicitada tras autenticarse.

**`DashboardView.vue`:** selector de mes, KPIs de ingresos, gastos, balance y
tasa de ahorro con comparativa vs. mes anterior, gráfico de barras de 6 meses,
dona de gastos por categoría con leyenda, últimos movimientos, progreso de los
5 presupuestos más avanzados y resumen de cartera con plusvalía/minusvalía.
Todo se deriva de las stores; no hay datos "de adorno".

**`TransactionsView.vue`:** filtros por mes, tipo, categoría y texto libre;
resumen del filtrado, tabla responsive que se convierte en tarjetas en móvil,
paginación, alta/edición con modal y borrado con confirmación. Los enlaces
rápidos abren el modal con `?new=1`.

**`BudgetsView.vue`:** selector de mes, totales presupuestados/gastados/restante,
barra global, tarjetas por categoría ordenadas por porcentaje, alta/edición y
borrado con confirmación.

**`InvestmentsView.vue`:** KPIs de invertido, valor actual, plusvalía/minusvalía
y número de posiciones; distribución por tipo; tabla con símbolo, nombre, tipo,
cantidad, precios, valor y resultado; columna `Invertido` oculta hasta `2xl`;
botón "Actualizar cotizaciones" y CRUD completo.

### Parte 7. Layout, navegación y `App.vue`

- `AppLayout.vue`: sidebar fijo en escritorio y panel deslizante con overlay en
  móvil; `main` con scroll propio; cierra el menú al cambiar de ruta.
- `AppSidebar.vue`: indicador de ruta activa, logo, menú, perfil del usuario y
  logout. El logout llama a `authStore.logout()` y después
  `router.push({ name: "login" })`.
- `AppNavbar.vue`: botón de menú, título de la ruta, fecha legible, indicador
  "Modo demo" cuando `isMockMode`, avatar y acceso rápido al logout.
- `AuthLayout.vue`: fondo y tarjeta compartidos por login y registro.
- `App.vue`: limpio, solo `<RouterView />`.
- `router/index.ts`: guard con `redirect: to.fullPath`, `scrollBehavior`,
  `afterEach` para el título del documento y ruta comodín que redirige a `/`.

### Parte 8. Estilos y configuración

- `variables.css`: paleta indigo, grises y sombras; `base.css`: reset, tipografía
  y estilos de campos/scrollbar; `main.css`: importa Tailwind y las capas.
- `index.html`: idioma `es`, título "FinTrack · Finanzas personales" y meta
  descripción; favicon propio.
- `env.d.ts`: tipado de `VITE_API_URL` y `VITE_USE_MOCKS`.
- `.gitignore`: ignora `.env` y `.env.*` excepto `.env.example`.
- `.env.example`, `README.md` y `API_CONTRACT.md`: documentación de uso y entrega.
- `public/__seed.html` y `.test-mock.mjs` fueron auxiliares de prueba y se
  eliminaron al terminar.

### Parte 9. Documentación de handoff

`API_CONTRACT.md` recoge para el equipo de backend:

- Convenciones: base URL, JSON, JWT, errores, formatos de fecha y CORS.
- Códigos de estado esperados (200/201/204, 400/401/404/409).
- Todos los DTOs en TypeScript y ejemplos JSON.
- Los 14 endpoints con parámetros y validaciones.
- La advertencia de que `GET /transactions` debe devolver todo si no hay query.
- Los cálculos que el frontend hace y que el backend **no** necesita devolver.
- Comandos `curl` de comprobación y los datos del modo demo.

---

## 6. Cómo se conecta todo: flujos concretos

**Carga del dashboard**

1. `onMounted` lanza en paralelo `fetchAll()` de categorías, transacciones,
   inversiones y `fetchMonth()` de presupuestos.
2. Cada store llama a `api.*`, que apunta al mock o a HTTP según entorno.
3. Los `computed` derivan totales, series, segmentos y progresos.
4. Los componentes solo renderizan esos `computed`; no consultan `localStorage`.

**Alta de una transacción desde el dashboard**

1. El enlace `/transactions?new=1` navega; si no hay sesión, el guard guarda el
   `redirect` y lleva a login.
2. Tras login, vuelve a `/transactions?new=1`.
3. `TransactionsView` detecta la query, abre el modal y borra `new` de la URL.
4. El modal valida y llama a `transactionsStore.create(input)`.
5. La store llama a `api.transactions.create`, actualiza `items`, cierra el modal
   y muestra un toast de éxito.

**Login**

1. `LoginView` llama a `authStore.login`.
2. La store usa `api.auth.login` y guarda `token`/`user` en `localStorage`.
3. El componente decide hacia dónde navegar (`redirect` o dashboard).
4. `init()` al arrancar recupera la sesión; el guard respeta rutas públicas.

**Cotizaciones**

1. El botón de inversiones llama a `investmentsStore.refreshQuotes()`.
2. En mock, se aplica una variación aleatoria; en real, se llamará a
   `POST /investments/quotes/refresh`.
3. El backend será el único que hable con CoinGecko; la store recibe la cartera
   actualizada y recalcula KPIs y distribución.

---

## 7. Endpoints preparados para NestJS

| Método | Ruta | Uso desde el frontend |
| --- | --- | --- |
| `POST` | `/auth/login` | Login |
| `POST` | `/auth/register` | Registro (devuelve sesión iniciada) |
| `GET` | `/auth/me` | Validar sesión |
| `GET` | `/categories` | Cargar categorías |
| `GET` | `/transactions` | Listado completo / con filtros |
| `POST` | `/transactions` | Alta |
| `PATCH` | `/transactions/:id` | Edición |
| `DELETE` | `/transactions/:id` | Borrado |
| `GET` | `/budgets?month=YYYY-MM` | Presupuestos del mes |
| `POST` | `/budgets` | Alta |
| `PATCH` | `/budgets/:id` | Edición |
| `DELETE` | `/budgets/:id` | Borrado |
| `GET` | `/investments` | Posiciones |
| `POST` | `/investments` | Alta |
| `PATCH` | `/investments/:id` | Edición |
| `DELETE` | `/investments/:id` | Borrado |
| `POST` | `/investments/quotes/refresh` | Actualizar precios (CoinGecko en backend) |

Para activarlos:

```env
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:3000/api
```

---

## 8. Verificación realizada

- **Prueba funcional del mock** mediante script SSR con `localStorage` en
  memoria: login correcto, 13 categorías, 83 transacciones, 8 presupuestos del
  mes, 5 inversiones, alta/edición/borrado de transacción y presupuesto, refresco
  de cotizaciones, registro de usuario y rechazo de email duplicado. Resultado:
  `MOCK API OK`.
- **Type-check:** `npm run type-check` sin errores.
- **Build:** `npm run build` correcto; bundles generados en `dist/`.
- **Revisión visual en Firefox headless** sobre `http://127.0.0.1:4173`:
  pantalla de login, dashboard con datos, filtros y tabla de transacciones,
  tarjetas de presupuestos y tabla de inversiones, sin errores de renderizado.
- **Comprobación final de navegación:** una visita anónima a
  `/transactions?new=1` redirige a `/login?redirect=/transactions?new=1`; tras
  login se abre el modal "Nueva transacción" (`role="dialog"`) y las rutas `/`,
  `/budgets` e `/investments` muestran sus cabeceras y datos.
- **Limpieza:** servidor Vite y Firefox detenidos; archivos temporales eliminados.

---

## 9. Estado final y pendientes

**Estado:** las mejoras están en el árbol de trabajo y **sin commitear**. Hay 20
archivos modificados, 34 archivos nuevos bajo `src/`, 3 documentos nuevos y el
borrado preexistente de `imagen.png`.

**Pendiente para arrancar el backend:**

1. Implementar los endpoints de `API_CONTRACT.md` con NestJS + Prisma/PostgreSQL.
2. Emitir y validar JWT, devolver `{ message }` en errores y habilitar CORS si el
   origen difiere.
3. Integrar CoinGecko en `POST /investments/quotes/refresh`.
4. Cambiar `.env.local` a `VITE_USE_MOCKS=false` y apuntar `VITE_API_URL`.
5. Opcional: sustituir los gráficos SVG por ApexCharts/Chart.js y añadir capturas
   reales al apartado 6 de la memoria.

**Opcional antes de entregar:** crear el commit con todos estos cambios.

---

## 10. Cómo arrancar y comprobar

```bash
npm install
npm run dev
```

Abrir la URL de Vite y entrar con:

- Email: `demo@fintrack.app`
- Contraseña: `demo123`

Para verificar la compilación:

```bash
npm run build
```

Para reiniciar los datos demo, borrar en `localStorage` las claves
`fintrack:mock-db:v1`, `token` y `user`, y recargar.

---

## Apéndice A. Mapa de archivos final de `src/`

```text
src/
├── App.vue
├── main.ts
├── router/index.ts
├── types/index.ts
├── utils/{date,format}.ts
├── services/{api,errors,http,index,mock}.ts
├── stores/{auth,categories,transactions,budgets,investments}.ts
├── stores/counter.ts                    (del scaffold, sin uso)
├── composables/useToast.ts
├── assets/styles/{base,main,utilities,variables}.css
├── components/
│   ├── ui/{AppButton,AppInput,AppModal,AppSelect,AppTextarea,
│   │        ConfirmDialog,StatCard,DonutChart,BarChart,ProgressBar,
│   │        CategoryIcon,EmptyState,PageHeader,ToastContainer}.vue
│   ├── layout/{AppLayout,AppSidebar,AppNavbar,AuthLayout}.vue
│   ├── layout/AppSidebar(obsoleto).vue  (del scaffold, sin uso)
│   ├── transactions/TransactionFormModal.vue
│   ├── budgets/{BudgetCard,BudgetFormModal}.vue
│   └── investments/InvestmentFormModal.vue
└── views/
    ├── DashboardView.vue
    ├── auth/{LoginView,RegisterView}.vue
    ├── transactions/TransactionsView.vue
    ├── budgets/BudgetsView.vue
    └── investments/InvestmentsView.vue
```

## Apéndice B. Preguntas frecuentes

**¿Por qué mock por defecto?** Para que puedas abrir la app y probarla ahora,
sin esperar al backend. El cambio a real es solo configuración.

**¿Por qué filtrar en cliente?** Porque reduces llamadas y haces que los filtros
sean instantáneos con los datos demo. Con volúmenes grandes de datos reales se
podría mover al backend usando los mismos query params ya previstos.

**¿Por qué no añadí una librería de gráficos?** La memoria la daba como opcional;
SVG cubre los dos gráficos necesarios y evita dependencias y peso extra.

**¿Qué pasa si la API real está caída?** `http.ts` lanza un `ApiError` con el
mensaje "No se pudo conectar con el servidor..." y las vistas lo muestran en su
bloque de error o en un toast; no se queda en blanco.

**¿Dónde está la lógica de negocio?** Repartida de forma deliberada: validaciones
de entrada en services/mock y formularios, cálculos derivados en stores y
presentación en componentes. El backend deberá repetir las validaciones por
seguridad.
