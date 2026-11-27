# Guía para empezar el backend de FinTrack (desde cero)

Esta guía está pensada para alguien que **nunca ha hecho un backend**. No intentes
hacerlo todo de una vez: ve por "rodajas verticales" (un endpoint real, conectado
al frontend y comprobado) y deja la base de datos para el segundo día si hace falta.

El contrato que debe cumplir el backend está en [`API_CONTRACT.md`](./API_CONTRACT.md).
Tenlo abierto mientras programas.

---

## 0. Antes de empezar (5 min)

1. Confirma que el frontend compila: `npm run build`.
2. **Commitea la reparación de estilos** que acabamos de hacer, para no perderla:

```bash
git add src/assets/styles src/components/layout/AppSidebar.vue
git commit -m "fix: restaurar estilos y sidebar tras conflicto"
```

3. Crea el backend como carpeta hermana del frontend:

```text
practicas/
├── fintrack/          (frontend, donde estás)
└── fintrack-backend/  (el nuevo backend)
```

Tienes Node 24 instalado, que es suficiente.

---

## 1. Crear el proyecto NestJS (10 min)

```bash
cd ..
mkdir fintrack-backend
cd fintrack-backend
npx @nestjs/cli new . --package-manager npm
```

El asistente te preguntará cosas; puedes aceptar los valores por defecto. Cuando
termine:

```bash
npm run start:dev
```

Abre `http://localhost:3000`. Debe responder `Hello World!`. Eso ya es un backend
funcionando.

---

## 2. Configurar el prefijo `/api` y CORS (5 min)

En `src/main.ts` deja algo así:

```ts
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix("api");
  app.enableCors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(3000);
}
bootstrap();
```

Esto explica tres cosas que antes veías solo en el frontend:

- `VITE_API_URL=http://localhost:3000/api` funciona porque el prefijo es `/api`.
- El navegador puede llamar al backend aunque estén en puertos distintos (CORS).
- Los DTOs se validan automáticamente y los errores salen con `message`.

---

## 3. Orden recomendado de trabajo

| Fase | Qué haces | Qué se activa en el frontend |
| --- | --- | --- |
| A | Login/registro/me con usuario fijo y JWT | Puedes entrar con `demo@fintrack.app` / `demo123` |
| B | `GET /categories` | Los formularios muestran categorías reales |
| C | CRUD de transacciones | Altas, ediciones y borrados reales |
| D | CRUD de presupuestos | Progreso mensual real |
| E | CRUD de inversiones + cotizaciones | Cartera y plusvalías reales |
| F | Prisma + PostgreSQL | Persistencia real al reiniciar |
| G | CoinGecko | Precios reales en `quotes/refresh` |

**Consejo importante:** en la fase A-B-C puedes usar arrays en memoria. No pierdas
tiempo montando PostgreSQL antes de tener un endpoint funcionando. Después sustituyes
el array por Prisma y el controlador no cambia.

---

## 4. Fase A: primer endpoint real (login)

Instala JWT:

```bash
npm install @nestjs/jwt
```

Genera el módulo:

```bash
nest g module auth
nest g controller auth
nest g service auth
```

En `auth.service.ts` empieza simple:

```ts
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async login(email: string, password: string) {
    if (email === "demo@fintrack.app" && password === "demo123") {
      const user = { id: 1, name: "Pablo García", email };
      return { token: await this.jwt.signAsync({ sub: user.id, email }), user };
    }
    throw new UnauthorizedException("Email o contraseña incorrectos");
  }

  async me() {
    return { id: 1, name: "Pablo García", email: "demo@fintrack.app" };
  }
}
```

En `auth.controller.ts`:

```ts
import { Body, Controller, Get, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  login(@Body() body: { email: string; password: string }) {
    return this.auth.login(body.email, body.password);
  }

  @Post("register")
  register(@Body() body: { name: string; email: string; password: string }) {
    return this.auth.login(body.email, body.password);
  }

  @Get("me")
  me() {
    return this.auth.me();
  }
}
```

En `app.module.ts` registra `JwtModule`:

```ts
import { JwtModule } from "@nestjs/jwt";

@Module({
  imports: [
    AuthModule,
    JwtModule.register({ secret: "cambia-este-secreto", signOptions: { expiresIn: "1d" } }),
  ],
})
export class AppModule {}
```

Comprueba con `curl`:

```bash
curl -s http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@fintrack.app","password":"demo123"}'
```

---

## 5. DTOs y validación (10 min)

Instala:

```bash
npm install class-validator class-transformer
```

Crea `src/transactions/dto/create-transaction.dto.ts`:

```ts
import { IsEnum, IsNumber, IsPositive, IsString, IsDateString } from "class-validator";

export class CreateTransactionDto {
  @IsEnum(["income", "expense"]) type: "income" | "expense";
  @IsNumber() @IsPositive() amount: number;
  @IsString() description: string;
  @IsDateString() date: string;
  @IsNumber() categoryId: number;
  notes?: string;
}
```

Con el `ValidationPipe` de `main.ts`, un body inválido devuelve automáticamente:

```json
{ "message": ["amount must be a positive number"], "error": "Bad Request", "statusCode": 400 }
```

que es exactamente lo que el frontend sabe mostrar.

---

## 6. Guard JWT (10 min)

Crea `src/auth/jwt-auth.guard.ts`:

```ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const request = ctx.switchToHttp().getRequest();
    const header = request.headers.authorization ?? "";
    const token = header.replace(/^Bearer\s+/i, "");
    if (!token) throw new UnauthorizedException("Token no proporcionado");
    try {
      request.user = this.jwt.verify(token);
      return true;
    } catch {
      throw new UnauthorizedException("Token inválido o caducado");
    }
  }
}
```

Protéelo a nivel de controlador con `@UseGuards(JwtAuthGuard)`.

---

## 7. Generar los otros módulos (20 min)

Nest te crea controlador, servicio, DTOs y módulo:

```bash
nest g resource categories --no-spec
nest g resource transactions --no-spec
nest g resource budgets --no-spec
nest g resource investments --no-spec
```

Ve rellenando los servicios con arrays en memoria:

```ts
private transactions: Transaction[] = [];
private nextId = 1;

create(dto: CreateTransactionDto) {
  const item = { id: this.nextId++, ...dto };
  this.transactions.push(item);
  return item;
}
```

Recuerda los detalles que ya están resueltos en el frontend:

- `GET /transactions` sin query devuelve **todos** los registros.
- `DELETE` devuelve 204 (usa `@HttpCode(204)` y sin `return`).
- `GET /budgets?month=YYYY-MM` filtra por mes.
- `POST /investments/quotes/refresh` devuelve la cartera completa actualizada.

---

## 8. Fase F: Prisma + PostgreSQL (otro día)

Cuando ya tengas los endpoints funcionando:

```bash
npm install prisma @prisma/client
npx prisma init --datasource-provider postgresql
```

Define en `prisma/schema.prisma` los modelos `User`, `Category`, `Transaction`,
`Budget` e `Investment` con los campos de `API_CONTRACT.md`. Luego:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Crea `src/prisma/prisma.service.ts`:

```ts
import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}
```

Sustituye los arrays de los servicios por `this.prisma.transaction.findMany()`,
`create()`, `update()`, `delete()`. La lógica de controladores no cambia.

Si montar PostgreSQL se complica, usa `npx prisma init --datasource-provider sqlite`
para practicar y cambia el proveedor después. La idea es no quedarse atascado.

---

## 9. CoinGecko (al final)

Solo en `POST /investments/quotes/refresh`. Ejemplo mínimo:

```ts
const response = await fetch(
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=eur",
);
const prices = await response.json();
// BTC -> prices.bitcoin.eur, ETH -> prices.ethereum.eur
// AAPL/VWCE/TSLA: mantén currentPrice o deja el precio anterior.
```

Nunca llames a CoinGecko desde el frontend: expón solo el endpoint de tu backend.

---

## 10. Conectar el frontend

En `fintrack/.env.local`:

```env
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:3000/api
```

Reinicia `npm run dev` y entra con el usuario demo. Si algo falla, mira la pestaña
Network del navegador: verás la URL, el código de estado y el `message`.

---

## 11. Compaginar backend y memoria

La memoria ya tiene la estructura; ahora solo necesita **capturas reales** y el
apartado 6 rellenado. Hazlo en bloques cortos, justo después de cada fase backend:

| Bloque | Backend | Memoria (mismo bloque) |
| --- | --- | --- |
| 1 (30 min) | Fase A: login funcional | Captura del login y del register |
| 2 (45 min) | Categorías + listado de transacciones | Captura del listado y de los filtros |
| 3 (45 min) | Alta/edición de transacciones | Captura del formulario y del mensaje de éxito |
| 4 (45 min) | Presupuestos | Captura de tarjetas con progreso |
| 5 (45 min) | Inversiones | Captura de la tabla y de la dona |
| 6 (30 min) | Dashboard conectado | Captura del dashboard y redacta el apartado 6 |
| 7 (30 min) | Prueba final | Exportar PDF desde LibreOffice Writer |

Consejos:

- Usa el PDF [`RESUMEN_DESARROLLO.pdf`](./RESUMEN_DESARROLLO.pdf) como fuente para
  redactar: ya contiene las decisiones y la arquitectura.
- Edita la memoria en LibreOffice Writer (`.odt` o `.docx`) y exporta a PDF al
  final: `Archivo > Exportar como PDF`.
- Pon las capturas a 1440×900 para escritorio y añade una versión móvil de una
  pantalla; eso refuerza el requisito responsive.
- No esperes a terminar el backend para escribir: escribe una frase por fase
  mientras la tienes fresca.

Si quieres, dime en qué punto estás y te ayudo a montar el esqueleto de una fase
concreta o a generar las capturas automáticamente.
