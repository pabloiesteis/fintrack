# FinTrack Frontend

Interfaz web de FinTrack para controlar finanzas personales: autenticación, dashboard,
transacciones (incluyendo importación CSV), presupuestos e inversiones.

## Stack

Vue 3 + TypeScript + Vite + Tailwind CSS 4 + Pinia + Vue Router + ApexCharts + PapaParse.
Requiere Node `^22.18.0 || >=24.12.0`.

## Puesta en marcha

Asegúrate de tener el backend NestJS (`../backend`) arrancado en `http://localhost:3000`
(o configura `VITE_API_URL` en `.env.local` a partir de `.env.example`).

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`). En desarrollo,
las llamadas a `/api` se redirigen automáticamente al backend mediante el proxy de Vite.

### Scripts

| Script               | Descripción                                             |
| -------------------- | ------------------------------------------------------- |
| `npm run dev`        | Servidor de desarrollo con recarga en caliente          |
| `npm run build`      | Type-check (`vue-tsc`) + build de producción en `dist/` |
| `npm run build-only` | Solo build, sin type-check                              |
| `npm run preview`    | Sirve `dist/` localmente                                |
| `npm run type-check` | Solo comprobación de tipos                              |

## Funcionalidad

- **Dashboard**: KPIs del mes, evolución ingresos/gastos, distribución por categoría,
  presupuestos activos y resumen de cartera.
- **Transacciones**: filtros por mes, tipo, categoría y texto; tabla, paginación, alta,
  edición, borrado con confirmación e importación masiva desde archivos CSV con
  previsualización y plantilla descargable.
- **Presupuestos**: selección de mes, totales, progreso por categoría y estados
  (normal / aviso / excedido).
- **Inversiones**: posiciones, valor actual, plusvalías/minusvalías, distribución por
  tipo y actualización de cotizaciones cripto desde el backend.
- Diseño responsive con barra lateral plegable, feedback de carga/éxito/error y
  formularios validados.
