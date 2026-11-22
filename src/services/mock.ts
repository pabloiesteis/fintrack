import type { Api } from "./api";
import { ApiError } from "./errors";
import type {
  AuthResponse,
  Budget,
  BudgetInput,
  Category,
  Investment,
  InvestmentInput,
  Transaction,
  TransactionInput,
  TransactionQuery,
  User,
} from "@/types";
import { currentMonth, lastMonths, todayISO } from "@/utils/date";

const STORAGE_KEY = "fintrack:mock-db:v1";

interface MockUser extends User {
  password: string;
}

interface MockDatabase {
  users: MockUser[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  investments: Investment[];
  nextIds: {
    user: number;
    transaction: number;
    budget: number;
    investment: number;
  };
}

const CATEGORY = {
  food: 1,
  housing: 2,
  transport: 3,
  leisure: 4,
  health: 5,
  education: 6,
  shopping: 7,
  bills: 8,
  otherExpense: 9,
  salary: 10,
  freelance: 11,
  investmentIncome: 12,
  otherIncome: 13,
} as const;

const CATEGORIES: Category[] = [
  { id: 1, name: "Alimentación", type: "expense", color: "#10b981", icon: "cart" },
  { id: 2, name: "Vivienda", type: "expense", color: "#3b82f6", icon: "home" },
  { id: 3, name: "Transporte", type: "expense", color: "#f59e0b", icon: "truck" },
  { id: 4, name: "Ocio", type: "expense", color: "#8b5cf6", icon: "film" },
  { id: 5, name: "Salud", type: "expense", color: "#ef4444", icon: "heart" },
  { id: 6, name: "Educación", type: "expense", color: "#06b6d4", icon: "book" },
  { id: 7, name: "Compras", type: "expense", color: "#ec4899", icon: "bag" },
  { id: 8, name: "Facturas", type: "expense", color: "#f97316", icon: "bolt" },
  { id: 9, name: "Otros gastos", type: "expense", color: "#6b7280", icon: "dots" },
  { id: 10, name: "Nómina", type: "income", color: "#22c55e", icon: "briefcase" },
  { id: 11, name: "Freelance", type: "income", color: "#14b8a6", icon: "laptop" },
  {
    id: 12,
    name: "Rendimientos",
    type: "income",
    color: "#6366f1",
    icon: "trending-up",
  },
  { id: 13, name: "Otros ingresos", type: "income", color: "#94a3b8", icon: "plus" },
];

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const delay = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 180 + Math.random() * 220));

async function respond<T>(fn: () => T): Promise<T> {
  await delay();
  return clone(fn());
}

function dateInMonth(month: string, day: number): string {
  return `${month}-${`${day}`.padStart(2, "0")}`;
}

function buildTransactions(): Transaction[] {
  const transactions: Transaction[] = [];
  let id = 1;

  const add = (
    month: string,
    day: number,
    type: Transaction["type"],
    amount: number,
    description: string,
    categoryId: number,
    notes?: string,
  ) => {
    const date = dateInMonth(month, day);
    if (date > todayISO()) return;
    transactions.push({
      id: id++,
      type,
      amount,
      description,
      date,
      categoryId,
      notes: notes ?? null,
      createdAt: new Date().toISOString(),
    });
  };

  const months = lastMonths(currentMonth(), 6);

  months.forEach((month, index) => {
    // Ingresos
    add(month, 1, "income", 2400, "Nómina mensual", CATEGORY.salary);
    add(
      month,
      12,
      "income",
      380 + index * 20,
      "Proyecto freelance",
      CATEGORY.freelance,
    );
    if (index % 2 === 0) {
      add(month, 20, "income", 120, "Venta de segunda mano", CATEGORY.otherIncome);
    }
    if (index % 3 === 0) {
      add(
        month,
        21,
        "income",
        46 + index * 3,
        "Dividendos de la cartera",
        CATEGORY.investmentIncome,
      );
    }

    // Gastos fijos
    add(month, 2, "expense", 800, "Alquiler", CATEGORY.housing);
    add(
      month,
      10,
      "expense",
      94 + (index % 3) * 7,
      "Factura de luz",
      CATEGORY.bills,
    );
    add(month, 11, "expense", 39, "Internet y móvil", CATEGORY.bills);

    // Alimentación
    add(
      month,
      3,
      "expense",
      68 + index * 3,
      "Supermercado Mercadona",
      CATEGORY.food,
    );
    add(
      month,
      9,
      "expense",
      52 + (index % 2) * 6,
      "Compra semanal",
      CATEGORY.food,
    );
    add(
      month,
      16,
      "expense",
      91 + (index % 3) * 4,
      "Supermercado",
      CATEGORY.food,
    );
    add(month, 23, "expense", 47 + (index % 4) * 5, "Frutería", CATEGORY.food);

    // Variables
    add(
      month,
      5,
      "expense",
      48 + (index % 3) * 6,
      index % 2 === 0 ? "Gasolina" : "Transporte público",
      CATEGORY.transport,
    );
    add(
      month,
      8,
      "expense",
      34 + (index % 4) * 9,
      "Cine y cena",
      CATEGORY.leisure,
    );
    add(
      month,
      14,
      "expense",
      56 + (index % 5) * 11,
      "Compra online",
      CATEGORY.shopping,
    );
    if (index % 2 === 0) {
      add(
        month,
        18,
        "expense",
        28 + (index % 3) * 9,
        "Farmacia",
        CATEGORY.health,
      );
    }
    if (index % 3 === 0) {
      add(month, 22, "expense", 49, "Curso online", CATEGORY.education);
    }
    if (index % 4 === 0) {
      add(month, 24, "expense", 22, "Regalo", CATEGORY.otherExpense);
    }
  });

  return transactions;
}

function buildBudgets(): Budget[] {
  const months = lastMonths(currentMonth(), 6);
  const definitions: Array<[number, number]> = [
    [CATEGORY.food, 350],
    [CATEGORY.housing, 850],
    [CATEGORY.transport, 150],
    [CATEGORY.leisure, 50],
    [CATEGORY.health, 100],
    [CATEGORY.education, 80],
    [CATEGORY.shopping, 120],
    [CATEGORY.bills, 170],
  ];

  const budgets: Budget[] = [];
  let id = 1;
  for (const month of months) {
    for (const [categoryId, amount] of definitions) {
      budgets.push({ id: id++, categoryId, amount, month });
    }
  }
  return budgets;
}

function seedDatabase(): MockDatabase {
  return {
    users: [
      {
        id: 1,
        name: "Pablo García",
        email: "demo@fintrack.app",
        password: "demo123",
        createdAt: new Date().toISOString(),
      },
    ],
    categories: CATEGORIES,
    transactions: buildTransactions(),
    budgets: buildBudgets(),
    investments: [
      {
        id: 1,
        symbol: "BTC",
        name: "Bitcoin",
        type: "crypto",
        quantity: 0.042,
        buyPrice: 38000,
        currentPrice: 61200,
        currency: "EUR",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        symbol: "ETH",
        name: "Ethereum",
        type: "crypto",
        quantity: 0.65,
        buyPrice: 2050,
        currentPrice: 2480,
        currency: "EUR",
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        symbol: "AAPL",
        name: "Apple Inc.",
        type: "stock",
        quantity: 6,
        buyPrice: 158,
        currentPrice: 196,
        currency: "EUR",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        symbol: "VWCE",
        name: "Vanguard FTSE All-World",
        type: "etf",
        quantity: 12,
        buyPrice: 102.4,
        currentPrice: 121.8,
        currency: "EUR",
        createdAt: new Date().toISOString(),
      },
      {
        id: 5,
        symbol: "TSLA",
        name: "Tesla Inc.",
        type: "stock",
        quantity: 3,
        buyPrice: 240,
        currentPrice: 210,
        currency: "EUR",
        createdAt: new Date().toISOString(),
      },
    ],
    nextIds: {
      user: 2,
      transaction: 1,
      budget: 1,
      investment: 6,
    },
  };
}

function loadDatabase(): MockDatabase {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as MockDatabase;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
  const database = seedDatabase();
  database.nextIds.transaction =
    Math.max(0, ...database.transactions.map((item) => item.id)) + 1;
  database.nextIds.budget =
    Math.max(0, ...database.budgets.map((item) => item.id)) + 1;
  saveDatabase(database);
  return database;
}

function saveDatabase(database: MockDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}

function findCategory(database: MockDatabase, categoryId: number): Category {
  const category = database.categories.find((item) => item.id === categoryId);
  if (!category) {
    throw new ApiError("La categoría seleccionada no existe", 400);
  }
  return category;
}

function validateTransaction(database: MockDatabase, input: TransactionInput): void {
  if (!input.description.trim()) {
    throw new ApiError("La descripción es obligatoria", 400);
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new ApiError("El importe debe ser mayor que cero", 400);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    throw new ApiError("La fecha no es válida", 400);
  }
  const category = findCategory(database, input.categoryId);
  if (category.type !== input.type) {
    throw new ApiError("La categoría no corresponde al tipo de transacción", 400);
  }
}

function currentMockUser(database: MockDatabase): MockUser {
  const token = localStorage.getItem("token");
  const userId = token?.startsWith("mock.") ? Number(token.split(".")[1]) : NaN;
  const user = database.users.find((item) => item.id === userId);
  if (!user) {
    throw new ApiError("Sesión no válida o caducada", 401);
  }
  return user;
}

function publicUser(user: MockUser): User {
  const { password: _password, ...rest } = user;
  return rest;
}

function authResponse(user: MockUser): AuthResponse {
  return {
    token: `mock.${user.id}.${Date.now()}`,
    user: publicUser(user),
  };
}

export const mockApi: Api = {
  auth: {
    async login(email, password) {
      const database = loadDatabase();
      const normalizedEmail = email.trim().toLowerCase();
      const user = database.users.find(
        (item) => item.email === normalizedEmail && item.password === password,
      );
      if (!user) {
        await delay();
        throw new ApiError("Email o contraseña incorrectos", 401);
      }
      return respond(() => authResponse(user));
    },

    async register(name, email, password) {
      const database = loadDatabase();
      const normalizedEmail = email.trim().toLowerCase();
      if (!name.trim()) throw new ApiError("El nombre es obligatorio", 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new ApiError("El email no es válido", 400);
      }
      if (password.length < 6) {
        throw new ApiError("La contraseña debe tener al menos 6 caracteres", 400);
      }
      if (database.users.some((item) => item.email === normalizedEmail)) {
        throw new ApiError("Ya existe una cuenta con ese email", 409);
      }

      const user: MockUser = {
        id: database.nextIds.user++,
        name: name.trim(),
        email: normalizedEmail,
        password,
        createdAt: new Date().toISOString(),
      };
      database.users.push(user);
      saveDatabase(database);
      return respond(() => authResponse(user));
    },

    async me() {
      const database = loadDatabase();
      return respond(() => publicUser(currentMockUser(database)));
    },
  },

  categories: {
    list: () => respond(() => loadDatabase().categories),
  },

  transactions: {
    list: (query: TransactionQuery = {}) =>
      respond(() => {
        const database = loadDatabase();
        const search = query.search?.trim().toLowerCase() ?? "";

        return database.transactions
          .filter((transaction) => {
            if (query.month && !transaction.date.startsWith(query.month)) return false;
            if (query.type && transaction.type !== query.type) return false;
            if (query.categoryId && transaction.categoryId !== query.categoryId) {
              return false;
            }
            if (query.from && transaction.date < query.from) return false;
            if (query.to && transaction.date > query.to) return false;
            if (search) {
              const haystack =
                `${transaction.description} ${transaction.notes ?? ""}`.toLowerCase();
              if (!haystack.includes(search)) return false;
            }
            return true;
          })
          .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
      }),

    async create(input: TransactionInput) {
      const database = loadDatabase();
      validateTransaction(database, input);
      const transaction: Transaction = {
        id: database.nextIds.transaction++,
        type: input.type,
        amount: input.amount,
        description: input.description.trim(),
        date: input.date,
        categoryId: input.categoryId,
        notes: input.notes?.trim() || null,
        createdAt: new Date().toISOString(),
      };
      database.transactions.push(transaction);
      saveDatabase(database);
      return respond(() => transaction);
    },

    async update(id: number, input: TransactionInput) {
      const database = loadDatabase();
      const transaction = database.transactions.find((item) => item.id === id);
      if (!transaction) throw new ApiError("La transacción no existe", 404);
      validateTransaction(database, input);

      transaction.type = input.type;
      transaction.amount = input.amount;
      transaction.description = input.description.trim();
      transaction.date = input.date;
      transaction.categoryId = input.categoryId;
      transaction.notes = input.notes?.trim() || null;
      saveDatabase(database);
      return respond(() => transaction);
    },

    async remove(id: number) {
      const database = loadDatabase();
      const index = database.transactions.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError("La transacción no existe", 404);
      database.transactions.splice(index, 1);
      saveDatabase(database);
      await delay();
    },
  },

  budgets: {
    list: (month: string) =>
      respond(() => {
        const database = loadDatabase();
        return database.budgets
          .filter((budget) => budget.month === month)
          .sort((a, b) => a.categoryId - b.categoryId);
      }),

    async create(input: BudgetInput) {
      const database = loadDatabase();
      if (!Number.isFinite(input.amount) || input.amount <= 0) {
        throw new ApiError("El importe debe ser mayor que cero", 400);
      }
      if (!/^\d{4}-\d{2}$/.test(input.month)) {
        throw new ApiError("El mes no es válido", 400);
      }
      findCategory(database, input.categoryId);
      const exists = database.budgets.some(
        (budget) =>
          budget.month === input.month && budget.categoryId === input.categoryId,
      );
      if (exists) {
        throw new ApiError("Ya existe un presupuesto para esa categoría y mes", 409);
      }

      const budget: Budget = {
        id: database.nextIds.budget++,
        categoryId: input.categoryId,
        amount: input.amount,
        month: input.month,
      };
      database.budgets.push(budget);
      saveDatabase(database);
      return respond(() => budget);
    },

    async update(id: number, input: BudgetInput) {
      const database = loadDatabase();
      const budget = database.budgets.find((item) => item.id === id);
      if (!budget) throw new ApiError("El presupuesto no existe", 404);
      if (!Number.isFinite(input.amount) || input.amount <= 0) {
        throw new ApiError("El importe debe ser mayor que cero", 400);
      }
      findCategory(database, input.categoryId);
      const exists = database.budgets.some(
        (item) =>
          item.id !== id &&
          item.month === input.month &&
          item.categoryId === input.categoryId,
      );
      if (exists) {
        throw new ApiError("Ya existe un presupuesto para esa categoría y mes", 409);
      }

      budget.categoryId = input.categoryId;
      budget.amount = input.amount;
      budget.month = input.month;
      saveDatabase(database);
      return respond(() => budget);
    },

    async remove(id: number) {
      const database = loadDatabase();
      const index = database.budgets.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError("El presupuesto no existe", 404);
      database.budgets.splice(index, 1);
      saveDatabase(database);
      await delay();
    },
  },

  investments: {
    list: () =>
      respond(() => {
        const database = loadDatabase();
        return [...database.investments].sort(
          (a, b) => b.quantity * b.currentPrice - a.quantity * a.currentPrice,
        );
      }),

    async create(input: InvestmentInput) {
      const database = loadDatabase();
      if (!input.symbol.trim() || !input.name.trim()) {
        throw new ApiError("El símbolo y el nombre son obligatorios", 400);
      }
      if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
        throw new ApiError("La cantidad debe ser mayor que cero", 400);
      }
      if (!Number.isFinite(input.buyPrice) || input.buyPrice <= 0) {
        throw new ApiError("El precio de compra debe ser mayor que cero", 400);
      }

      const investment: Investment = {
        id: database.nextIds.investment++,
        symbol: input.symbol.trim().toUpperCase(),
        name: input.name.trim(),
        type: input.type,
        quantity: input.quantity,
        buyPrice: input.buyPrice,
        currentPrice: input.currentPrice && input.currentPrice > 0
          ? input.currentPrice
          : input.buyPrice,
        currency: input.currency ?? "EUR",
        createdAt: new Date().toISOString(),
      };
      database.investments.push(investment);
      saveDatabase(database);
      return respond(() => investment);
    },

    async update(id: number, input: InvestmentInput) {
      const database = loadDatabase();
      const investment = database.investments.find((item) => item.id === id);
      if (!investment) throw new ApiError("La posición no existe", 404);
      if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
        throw new ApiError("La cantidad debe ser mayor que cero", 400);
      }
      if (!Number.isFinite(input.buyPrice) || input.buyPrice <= 0) {
        throw new ApiError("El precio de compra debe ser mayor que cero", 400);
      }

      investment.symbol = input.symbol.trim().toUpperCase();
      investment.name = input.name.trim();
      investment.type = input.type;
      investment.quantity = input.quantity;
      investment.buyPrice = input.buyPrice;
      investment.currentPrice =
        input.currentPrice && input.currentPrice > 0
          ? input.currentPrice
          : investment.currentPrice;
      investment.currency = input.currency ?? investment.currency;
      saveDatabase(database);
      return respond(() => investment);
    },

    async remove(id: number) {
      const database = loadDatabase();
      const index = database.investments.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError("La posición no existe", 404);
      database.investments.splice(index, 1);
      saveDatabase(database);
      await delay();
    },

    refreshQuotes: () =>
      respond(() => {
        const database = loadDatabase();
        database.investments = database.investments.map((investment) => {
          const variation = (Math.random() - 0.48) * 0.03;
          const nextPrice = Math.max(
            0.01,
            Number((investment.currentPrice * (1 + variation)).toFixed(4)),
          );
          return { ...investment, currentPrice: nextPrice };
        });
        saveDatabase(database);
        return [...database.investments].sort(
          (a, b) => b.quantity * b.currentPrice - a.quantity * a.currentPrice,
        );
      }),
  },
};
