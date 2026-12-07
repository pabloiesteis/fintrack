# FinTrack Backend

API REST de **FinTrack** construida con **NestJS**, **TypeORM**, **SQLite** y autenticación **JWT**.

## Stack

- NestJS 11 + TypeScript
- TypeORM + SQLite (`better-sqlite3`, sin necesidad de servidor de base de datos externo)
- Passport + JWT + bcryptjs
- Validación de DTOs con `class-validator` y `class-transformer`
- Consulta de cotizaciones de criptomonedas mediante la API pública de CoinGecko

## Puesta en marcha

```bash
cd backend
npm install
cp .env.example .env # (opcional, ya existe un .env para desarrollo local)
npm run start:dev
```

El servidor quedará escuchando en `http://localhost:3000/api` y creará automáticamente
el archivo SQLite en `data/fintrack.sqlite` junto con las 13 categorías por defecto.

### Scripts

| Script               | Descripción                                          |
| -------------------- | ---------------------------------------------------- |
| `npm run start:dev`  | Servidor en modo desarrollo con recarga automática   |
| `npm run build`      | Compila TypeScript a `dist/`                         |
| `npm run start:prod` | Ejecuta el build compilado (`node dist/main`)        |
| `npm run seed`       | Carga el usuario de prueba `fintrack@test.com` y datos de los últimos 6 meses |
| `npm run type-check` | Comprobación de tipos con `tsc --noEmit`             |

## Endpoints

Prefijo global: `/api`. Todos los endpoints salvo `/auth/register` y `/auth/login`
requieren cabecera `Authorization: Bearer <token>`.

### Autenticación
- `POST /api/auth/register` — Registro de usuario (`name`, `email`, `password`)
- `POST /api/auth/login` — Inicio de sesión (`email`, `password`)
- `GET /api/auth/me` — Usuario autenticado

### Categorías
- `GET /api/categories` — Listado de categorías de ingreso y gasto

### Transacciones
- `GET /api/transactions` — Listado con filtros opcionales (`month`, `type`, `categoryId`, `search`, `from`, `to`)
- `POST /api/transactions` — Crear transacción
- `POST /api/transactions/import` — Importación masiva atómica de transacciones (usada por la carga CSV)
- `PATCH /api/transactions/:id` — Actualizar transacción
- `DELETE /api/transactions/:id` — Eliminar transacción (`204`)

### Presupuestos
- `GET /api/budgets?month=YYYY-MM` — Listado de presupuestos por mes
- `POST /api/budgets` — Crear presupuesto (único por categoría y mes)
- `PATCH /api/budgets/:id` — Actualizar presupuesto
- `DELETE /api/budgets/:id` — Eliminar presupuesto (`204`)

### Inversiones
- `GET /api/investments` — Cartera del usuario ordenada por valor actual
- `POST /api/investments` — Añadir posición
- `PATCH /api/investments/:id` — Actualizar posición
- `DELETE /api/investments/:id` — Eliminar posición (`204`)
- `POST /api/investments/quotes/refresh` — Actualiza cotizaciones cripto desde CoinGecko y devuelve la cartera
