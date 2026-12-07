# FinTrack

Aplicación web full-stack para gestionar **finanzas personales** (ingresos, gastos, presupuestos e importación CSV) y realizar el seguimiento de una **cartera de inversiones** (acciones, ETFs y criptomonedas) sin necesidad de conectar cuentas bancarias.

## Estructura del monorepo

```text
.
├── frontend/   # Aplicación web (Vue 3 + TypeScript + Vite + Tailwind CSS 4 + Pinia + ApexCharts)
├── backend/    # API REST (NestJS 11 + TypeORM + SQLite + Passport JWT + CoinGecko)
└── package.json
```

## Funcionalidades principales

- **Autenticación JWT**: registro, inicio de sesión, protección de rutas y aislamiento de datos por usuario.
- **Dashboard**: KPIs mensuales con comparativa frente al mes anterior, tasa de ahorro, evolución de ingresos/gastos (6 meses), distribución por categoría, presupuestos activos y resumen de cartera.
- **Transacciones**: CRUD completo, filtros combinados (mes, tipo, categoría y búsqueda), paginación e **importación masiva desde CSV** con PapaParse (previsualización, ajuste de categorías y plantilla descargable).
- **Presupuestos**: límites mensuales por categoría de gasto con cálculo automático de progreso y estados (`normal`, `aviso`, `excedido`).
- **Inversiones**: seguimiento de posiciones (acciones, ETFs, criptomonedas), cálculo de plusvalías/minusvalías, gráfico de distribución y actualización de cotizaciones cripto mediante la API pública de CoinGecko.

## Requisitos

- Node.js `^22.18.0 || >=24.12.0`
- npm

## Puesta en marcha

1. **Instalar dependencias** (frontend y backend):
   ```bash
   npm run install:all
   ```

2. **Configurar variables de entorno del backend** (opcional; hay valores por defecto de desarrollo):
   ```bash
   cp backend/.env.example backend/.env
   ```

3. *(Opcional)* **Cargar datos de prueba** (`fintrack@test.com` / `fintrack123` con 6 meses de movimientos, presupuestos e inversiones):
   ```bash
   npm run seed
   ```

4. **Arrancar backend y frontend** en dos terminales:
   ```bash
   # Terminal 1 — API NestJS en http://localhost:3000/api
   npm run dev:backend

   # Terminal 2 — Frontend Vue en http://localhost:5173 (con proxy /api -> :3000)
   npm run dev:frontend
   ```

## Scripts disponibles en la raíz

| Script                 | Descripción                                               |
| ---------------------- | --------------------------------------------------------- |
| `npm run install:all`  | Instala dependencias en `frontend/` y `backend/`          |
| `npm run dev:backend`  | Arranca la API NestJS en modo desarrollo (`--watch`)      |
| `npm run dev:frontend` | Arranca el servidor de desarrollo de Vite                 |
| `npm run seed`         | Carga el usuario de prueba y 6 meses de datos en SQLite   |
| `npm run build`        | Compila backend y frontend para producción                |
| `npm run type-check`   | Ejecuta la comprobación de tipos en backend y frontend    |

## Documentación por paquete

- [Documentación del Frontend](frontend/README.md)
- [Documentación del Backend y Endpoints](backend/README.md)
