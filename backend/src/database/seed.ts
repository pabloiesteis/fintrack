import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AppModule } from '../app.module';
import { BudgetEntity } from '../budgets/entities/budget.entity';
import { CategoriesService } from '../categories/categories.service';
import type { TransactionType } from '../categories/entities/category.entity';
import {
  InvestmentEntity,
  type InvestmentType,
} from '../investments/entities/investment.entity';
import { TransactionEntity } from '../transactions/entities/transaction.entity';
import { UserEntity } from '../users/entities/user.entity';

const TEST_USER = {
  name: 'Usuario FinTrack',
  email: 'fintrack@test.com',
  password: 'fintrack123',
};

function formatMonth(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatDate(date: Date): string {
  return `${formatMonth(date)}-${String(date.getDate()).padStart(2, '0')}`;
}

function getLastMonths(reference: Date, count: number): string[] {
  const months: string[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const d = new Date(reference.getFullYear(), reference.getMonth() - offset, 1);
    months.push(formatMonth(d));
  }
  return months;
}

function dateInMonth(month: string, day: number): string {
  return `${month}-${String(day).padStart(2, '0')}`;
}

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const usersRepo = app.get<Repository<UserEntity>>(
      getRepositoryToken(UserEntity),
    );
    const transactionsRepo = app.get<Repository<TransactionEntity>>(
      getRepositoryToken(TransactionEntity),
    );
    const budgetsRepo = app.get<Repository<BudgetEntity>>(
      getRepositoryToken(BudgetEntity),
    );
    const investmentsRepo = app.get<Repository<InvestmentEntity>>(
      getRepositoryToken(InvestmentEntity),
    );
    const categoriesService = app.get(CategoriesService);

    // Asegura que las categorías existan y las mapea por nombre
    const categories = await categoriesService.findAll();
    const categoryByName = new Map(categories.map((c) => [c.name, c]));
    const catId = (name: string): number => {
      const found = categoryByName.get(name);
      if (!found) {
        throw new Error(`Categoría no encontrada en la base de datos: ${name}`);
      }
      return found.id;
    };

    // Crea o actualiza el usuario de prueba
    const passwordHash = await bcrypt.hash(TEST_USER.password, 10);
    let user = await usersRepo.findOne({ where: { email: TEST_USER.email } });
    if (!user) {
      user = usersRepo.create({
        name: TEST_USER.name,
        email: TEST_USER.email,
        passwordHash,
      });
      user = await usersRepo.save(user);
      console.log(`Usuario creado: ${user.email} (id=${user.id})`);
    } else {
      user.name = TEST_USER.name;
      user.passwordHash = passwordHash;
      user = await usersRepo.save(user);
      console.log(`Usuario existente actualizado: ${user.email} (id=${user.id})`);
    }

    // Limpia datos previos del usuario de prueba para que el seed sea idempotente
    await transactionsRepo.delete({ userId: user.id });
    await budgetsRepo.delete({ userId: user.id });
    await investmentsRepo.delete({ userId: user.id });

    const now = new Date();
    const todayIso = formatDate(now);
    const currentMonthStr = formatMonth(now);
    const months = getLastMonths(now, 6);

    // ------------------------------------------------------------------
    // Transacciones para los últimos 6 meses
    // ------------------------------------------------------------------
    const transactionsToCreate: Array<Partial<TransactionEntity>> = [];

    const addTx = (
      month: string,
      day: number,
      type: TransactionType,
      amount: number,
      description: string,
      categoryName: string,
      notes: string | null = null,
    ) => {
      const date = dateInMonth(month, day);
      if (date > todayIso) return;
      transactionsToCreate.push({
        userId: user.id,
        type,
        amount: Number(amount.toFixed(2)),
        description,
        date,
        categoryId: catId(categoryName),
        notes,
      });
    };

    months.forEach((month, index) => {
      const isCurrentMonth = month === currentMonthStr;

      if (isCurrentMonth) {
        // Movimientos en los primeros días del mes actual para que Dashboard,
        // Presupuestos y Transacciones muestren actividad variada desde el día 1.
        const currentDay = now.getDate();
        const d1 = 1;
        const d2 = Math.min(2, currentDay);

        // Ingresos del mes actual
        addTx(month, d1, 'income', 2550, 'Nómina mensual', 'Nómina', 'Transferencia empresa');
        addTx(month, d2, 'income', 460, 'Desarrollo landing cliente', 'Freelance', 'Factura #2026-12');
        addTx(month, d2, 'income', 58.4, 'Dividendos ETF y acciones', 'Rendimientos', 'Reparto trimestral');

        // Gastos del mes actual (con estados ok, aviso y excedido en presupuestos)
        addTx(month, d1, 'expense', 820, 'Alquiler vivienda', 'Vivienda', 'Transferencia mensual');
        addTx(month, d1, 'expense', 96.5, 'Supermercado Mercadona', 'Alimentación', 'Compra principio de mes');
        addTx(month, d2, 'expense', 64.2, 'Frutería y carnicería', 'Alimentación');
        addTx(month, d2, 'expense', 48.0, 'Cena y cine con amigos', 'Ocio', 'Estreno + cena');
        addTx(month, d2, 'expense', 86.5, 'Entradas concierto', 'Ocio', 'Dos entradas pista');
        addTx(month, d1, 'expense', 54.0, 'Abono transporte mensual', 'Transporte');
        addTx(month, d2, 'expense', 62.3, 'Repostaje gasolina', 'Transporte', 'Depósito completo');
        addTx(month, d1, 'expense', 98.4, 'Factura de luz', 'Facturas', 'Periodo anterior');
        addTx(month, d2, 'expense', 42.9, 'Internet fibra y móvil', 'Facturas');
        addTx(month, d1, 'expense', 45.0, 'Cuota gimnasio', 'Salud');
        addTx(month, d2, 'expense', 34.8, 'Farmacia', 'Salud', 'Vitaminas y botiquín');
        addTx(month, d2, 'expense', 59.0, 'Curso avanzado NestJS', 'Educación', 'Plataforma online');
        addTx(month, d2, 'expense', 128.9, 'Zapatillas deportivas', 'Compras', 'Pedido online');
        addTx(month, d2, 'expense', 24.5, 'Regalo cumpleaños', 'Otros gastos');
        return;
      }

      // Meses anteriores completos (días 1 al 28)
      // Ingresos
      addTx(
        month,
        1,
        'income',
        2450 + index * 25,
        'Nómina mensual',
        'Nómina',
        'Ingreso mensual domiciliado',
      );
      addTx(
        month,
        11,
        'income',
        340 + (index % 3) * 115,
        index % 2 === 0 ? 'Proyecto freelance web' : 'Consultoría frontend',
        'Freelance',
        'Pago por transferencia',
      );
      if (index % 2 === 0) {
        addTx(
          month,
          19,
          'income',
          44.5 + index * 6.2,
          'Dividendos cartera',
          'Rendimientos',
          'AAPL / ETFs',
        );
      }
      if (index % 2 === 1) {
        addTx(
          month,
          23,
          'income',
          85 + index * 15,
          'Venta artículos segunda mano',
          'Otros ingresos',
          'Wallapop',
        );
      }

      // Vivienda y facturas fijas
      addTx(month, 2, 'expense', 820, 'Alquiler vivienda', 'Vivienda', 'Transferencia mensual');
      addTx(
        month,
        8,
        'expense',
        86 + (index % 4) * 11.5,
        'Factura de luz',
        'Facturas',
        'Consumo eléctrico',
      );
      addTx(month, 10, 'expense', 42.9, 'Internet fibra y móvil', 'Facturas');
      if (index % 2 === 0) {
        addTx(month, 15, 'expense', 34.6 + index * 2, 'Factura de agua', 'Facturas');
      }

      // Alimentación (4 compras al mes)
      addTx(month, 3, 'expense', 78.4 + index * 4.5, 'Supermercado Mercadona', 'Alimentación', 'Compra semanal');
      addTx(month, 10, 'expense', 66.2 + (index % 3) * 7, 'Supermercado Carrefour', 'Alimentación');
      addTx(month, 17, 'expense', 84.9 + (index % 2) * 9.5, 'Compra semanal', 'Alimentación');
      addTx(month, 24, 'expense', 53.3 + (index % 4) * 6.2, 'Frutería y panadería', 'Alimentación');

      // Transporte
      addTx(month, 4, 'expense', 54.0, 'Abono transporte mensual', 'Transporte');
      addTx(
        month,
        16,
        'expense',
        56.5 + (index % 3) * 12.4,
        index % 2 === 0 ? 'Repostaje gasolina' : 'Gasolina y peaje',
        'Transporte',
      );

      // Ocio
      addTx(month, 6, 'expense', 17.99, 'Suscripciones streaming', 'Ocio', 'Música y series');
      addTx(month, 13, 'expense', 42 + (index % 4) * 14, 'Cena con amigos', 'Ocio');
      addTx(
        month,
        21,
        'expense',
        36 + (index % 3) * 26,
        index % 2 === 0 ? 'Cine y tapas' : 'Escapada fin de semana',
        'Ocio',
      );

      // Salud
      addTx(month, 5, 'expense', 45.0, 'Cuota gimnasio', 'Salud');
      if (index % 2 === 0) {
        addTx(month, 18, 'expense', 26.8 + index * 4.2, 'Farmacia', 'Salud');
      } else {
        addTx(month, 20, 'expense', 55.0, 'Sesión fisioterapia', 'Salud', 'Espalda');
      }

      // Educación
      if (index % 2 === 0) {
        addTx(month, 14, 'expense', 39.9 + index * 5, 'Curso programación online', 'Educación');
      } else {
        addTx(month, 22, 'expense', 32.5, 'Libros técnicos', 'Educación');
      }

      // Compras
      addTx(
        month,
        12,
        'expense',
        64 + (index % 4) * 28.5,
        index % 2 === 0 ? 'Ropa de temporada' : 'Accesorios escritorio',
        'Compras',
        'Pedido online',
      );

      // Otros gastos
      addTx(
        month,
        26,
        'expense',
        22 + (index % 3) * 11,
        index % 2 === 0 ? 'Peluquería' : 'Regalo familiar',
        'Otros gastos',
      );
    });

    await transactionsRepo.save(
      transactionsToCreate.map((tx) => transactionsRepo.create(tx)),
    );

    // ------------------------------------------------------------------
    // Presupuestos para los últimos 6 meses
    // ------------------------------------------------------------------
    const monthlyBudgetsTemplate: Array<[string, number]> = [
      ['Vivienda', 850],
      ['Alimentación', 360],
      ['Facturas', 175],
      ['Transporte', 140],
      ['Ocio', 120],
      ['Compras', 150],
      ['Salud', 100],
      ['Educación', 80],
    ];

    const budgetsToCreate: Array<Partial<BudgetEntity>> = [];
    for (const month of months) {
      for (const [categoryName, amount] of monthlyBudgetsTemplate) {
        budgetsToCreate.push({
          userId: user.id,
          categoryId: catId(categoryName),
          amount,
          month,
        });
      }
    }

    await budgetsRepo.save(budgetsToCreate.map((b) => budgetsRepo.create(b)));

    // ------------------------------------------------------------------
    // Inversiones variadas (cripto, ETFs y acciones)
    // ------------------------------------------------------------------
    const investmentsSeed: Array<{
      symbol: string;
      name: string;
      type: InvestmentType;
      quantity: number;
      buyPrice: number;
      currentPrice: number;
      currency: string;
    }> = [
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        type: 'crypto',
        quantity: 0.065,
        buyPrice: 52400,
        currentPrice: 84200,
        currency: 'EUR',
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        type: 'crypto',
        quantity: 1.15,
        buyPrice: 2380,
        currentPrice: 3120,
        currency: 'EUR',
      },
      {
        symbol: 'SOL',
        name: 'Solana',
        type: 'crypto',
        quantity: 8.5,
        buyPrice: 118,
        currentPrice: 195,
        currency: 'EUR',
      },
      {
        symbol: 'VWCE',
        name: 'Vanguard FTSE All-World UCITS ETF',
        type: 'etf',
        quantity: 24,
        buyPrice: 108.5,
        currentPrice: 132.4,
        currency: 'EUR',
      },
      {
        symbol: 'CSPX',
        name: 'iShares Core S&P 500 UCITS ETF',
        type: 'etf',
        quantity: 5,
        buyPrice: 495,
        currentPrice: 578.2,
        currency: 'EUR',
      },
      {
        symbol: 'AAPL',
        name: 'Apple Inc.',
        type: 'stock',
        quantity: 10,
        buyPrice: 172,
        currentPrice: 214.5,
        currency: 'EUR',
      },
      {
        symbol: 'MSFT',
        name: 'Microsoft Corp.',
        type: 'stock',
        quantity: 4,
        buyPrice: 365,
        currentPrice: 408.3,
        currency: 'EUR',
      },
      {
        symbol: 'TSLA',
        name: 'Tesla Inc.',
        type: 'stock',
        quantity: 5,
        buyPrice: 268,
        currentPrice: 232.4,
        currency: 'EUR',
      },
    ];

    await investmentsRepo.save(
      investmentsSeed.map((inv) =>
        investmentsRepo.create({
          userId: user.id,
          ...inv,
        }),
      ),
    );

    console.log(
      `Seed completado para ${user.email}: ${transactionsToCreate.length} transacciones (${months[0]} a ${months[months.length - 1]}), ${budgetsToCreate.length} presupuestos y ${investmentsSeed.length} inversiones.`,
    );
  } finally {
    await app.close();
  }
}

void seed().catch((error) => {
  console.error('Error ejecutando el seed:', error);
  process.exit(1);
});
