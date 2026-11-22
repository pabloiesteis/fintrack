# Contrato API de FinTrack (frontend → NestJS)

El frontend consume una única interfaz, `Api`, definida en `src/services/api.ts`.
Existen dos implementaciones:

- `src/services/mock.ts`: datos en `localStorage`, activa por defecto.
- `src/services/http.ts`: llamadas HTTP a NestJS.

Para usar la API real no hay que tocar stores ni vistas:

```env
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:3000/api
```

## Convenciones

- **Base URL**: `VITE_API_URL` (por defecto `/api`). Se eliminan las barras finales.
- **Formato**: JSON en peticiones y respuestas (`Content-Type: application/json`).
- **Autenticación**: todas las rutas salvo `POST /auth/login` y `POST /auth/register`
  esperan `Authorization: Bearer <token>`. Un token ausente/inválido debe devolver `401`.
- **Errores**: responder con un objeto `{ "message": "..." }` o `{ "message": ["..."] }`.
  El frontend normaliza cualquier mensaje (incluido un texto plano) mediante `getErrorMessage`.
- **IDs**: numéricos (`number` en TS). Las fechas son `YYYY-MM-DD` y los meses `YYYY-MM`.
- **Borrados**: responder `204` sin cuerpo (el frontend ignora el contenido).
- **CORS**: si el backend está en otro origen, permitir el método `Authorization` y los
  verbos `GET, POST, PATCH, DELETE`.

### Códigos de estado esperados

| Situación | Código |
| --- | --- |
| Lectura / actualización correcta | `200` |
| Creación correcta | `201` (también se acepta `200`) |
| Eliminación correcta | `204` |
| Validación incorrecta | `400` |
| Token inválido o ausente | `401` |
| Recurso no encontrado | `404` |
| Duplicado (email, presupuesto de categoría/mes) | `409` |

## Modelos

```ts
type TransactionType = "income" | "expense";
type InvestmentType = "stock" | "etf" | "crypto";

interface User {
  id: number;
  name: string;
  email: string;
  createdAt?: string; // ISO 8601
}

interface AuthResponse {
  token: string;      // JWT
  user: User;
}

interface Category {
  id: number;
  name: string;
  type: TransactionType;
  color: string;      // hex, p. ej. "#10b981"
  icon: string;       // identificador usado por el frontend
}

interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;     // positivo; el tipo define signo
  description: string;
  date: string;       // YYYY-MM-DD
  categoryId: number;
  notes?: string | null;
  createdAt?: string;
}

interface TransactionInput {
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  categoryId: number;
  notes?: string | null;
}

interface Budget {
  id: number;
  categoryId: number;
  amount: number;
  month: string;      // YYYY-MM
}

interface BudgetInput {
  categoryId: number;
  amount: number;
  month: string;
}

interface Investment {
  id: number;
  symbol: string;     // mayúsculas, p. ej. "BTC"
  name: string;
  type: InvestmentType;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  currency: string;   // ISO 4217, por defecto "EUR"
  createdAt?: string;
}

interface InvestmentInput {
  symbol: string;
  name: string;
  type: InvestmentType;
  quantity: number;
  buyPrice: number;
  currentPrice?: number; // si falta, se usa buyPrice
  currency?: string;     // si falta, "EUR"
}
```

Los tipos autorizados son la fuente de verdad en `src/types/index.ts`.

## Endpoints

### Autenticación

| Método | Ruta | Descripción | Body | Respuesta |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/login` | Iniciar sesión | `{ email, password }` | `AuthResponse` |
| `POST` | `/auth/register` | Registrarse e iniciar sesión | `{ name, email, password }` | `AuthResponse` |
| `GET` | `/auth/me` | Usuario del token | — | `User` |

```jsonc
// POST /auth/login
// 200
{ "token": "eyJhbGciOi...", "user": { "id": 1, "name": "Pablo García", "email": "demo@fintrack.app" } }
```

Validaciones implementadas en el mock: nombre obligatorio, email con formato válido y
contraseña de al menos 6 caracteres; email duplicado → `409`.

### Categorías

| Método | Ruta | Descripción | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/categories` | Todas las categorías disponibles | `Category[]` |

El frontend espera 13 categorías: 9 de gasto y 4 de ingreso. Los colores y nombres
viajan en la respuesta; el backend puede devolver las suyas sin cambios de código.

### Transacciones

| Método | Ruta | Descripción | Body | Respuesta |
| --- | --- | --- | --- | --- |
| `GET` | `/transactions` | Listado (filtros opcionales) | — | `Transaction[]` |
| `POST` | `/transactions` | Crear | `TransactionInput` | `Transaction` |
| `PATCH` | `/transactions/:id` | Actualizar | `TransactionInput` | `Transaction` |
| `DELETE` | `/transactions/:id` | Eliminar | — | sin cuerpo |

Filtros de `GET /transactions` (todos opcionales):

| Parámetro | Ejemplo | Significado |
| --- | --- | --- |
| `month` | `2026-11` | Prefijo de fecha |
| `type` | `expense` | `income` o `expense` |
| `categoryId` | `1` | ID de categoría |
| `search` | `luz` | Busca en descripción y notas |
| `from` / `to` | `2026-11-01` | Rango de fechas inclusive |

**Importante**: la store llama a `GET /transactions` sin parámetros y filtra/pagina en
el cliente. El backend debe devolver todas las transacciones del usuario cuando no haya
query. Se recomienda ordenar por `date` descendente y luego por `id` descendente.

Validaciones: descripción no vacía, importe > 0, fecha con formato válido y categoría
existente del mismo `type` que la transacción.

```jsonc
// POST /transactions
{
  "type": "expense",
  "amount": 42.5,
  "description": "Factura de luz",
  "date": "2026-11-10",
  "categoryId": 8,
  "notes": "Cuatrimestral"
}
```

### Presupuestos

| Método | Ruta | Descripción | Body | Respuesta |
| --- | --- | --- | --- | --- |
| `GET` | `/budgets?month=YYYY-MM` | Presupuestos de un mes | — | `Budget[]` |
| `POST` | `/budgets` | Crear | `BudgetInput` | `Budget` |
| `PATCH` | `/budgets/:id` | Actualizar | `BudgetInput` | `Budget` |
| `DELETE` | `/budgets/:id` | Eliminar | — | sin cuerpo |

El parámetro `month` es obligatorio en el listado. Validaciones: importe > 0, mes con
formato `YYYY-MM`, categoría existente y no duplicar `(categoryId, month)` → `409`.

El frontend calcula el seguimiento: `spent` = suma de gastos de esa categoría en ese
mes, `percent = spent / amount * 100`, estado `ok` (< 80 %), `warning` (≥ 80 %) u
`over` (≥ 100 %). El backend no necesita devolver estos campos calculados.

### Inversiones

| Método | Ruta | Descripción | Body | Respuesta |
| --- | --- | --- | --- | --- |
| `GET` | `/investments` | Todas las posiciones | — | `Investment[]` |
| `POST` | `/investments` | Crear posición | `InvestmentInput` | `Investment` |
| `PATCH` | `/investments/:id` | Actualizar posición | `InvestmentInput` | `Investment` |
| `DELETE` | `/investments/:id` | Eliminar posición | — | sin cuerpo |
| `POST` | `/investments/quotes/refresh` | Actualizar cotizaciones | — | `Investment[]` |

`quotes/refresh` debe devolver la cartera completa con `currentPrice` actualizado.
Aquí se integrará CoinGecko en el backend; el mock aplica una variación aleatoria
pequeña. El orden de la respuesta no es crítico: la store ordena por valor de mercado.

Validaciones: símbolo y nombre no vacíos, cantidad > 0 y precio de compra > 0.

Cálculos del frontend (no hace falta que los devuelva la API):

```ts
invested = Σ quantity * buyPrice
value    = Σ quantity * currentPrice
profitLoss = value - invested
profitLossPercent = invested > 0 ? profitLoss / invested * 100 : 0
```

## Comprobación rápida

```bash
# Login
curl -s http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@fintrack.app","password":"demo123"}'

# Con el token devuelto
curl -s http://localhost:3000/api/transactions \
  -H 'Authorization: Bearer <token>'
```

## Datos de prueba del modo mock

- Usuario: `demo@fintrack.app` / `demo123`.
- Categorías: 13 (9 gasto, 4 ingreso).
- Transacciones: ~80 repartidas en los últimos 6 meses.
- Presupuestos: 8 por mes durante esos 6 meses.
- Posiciones: BTC, ETH, AAPL, VWCE y TSLA.

Los datos se guardan en `localStorage` bajo `fintrack:mock-db:v1`; la sesión usa las
claves `token` y `user`. Para resetear el modo mock, borrar esas tres claves.
