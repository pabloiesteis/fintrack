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

/**
 * Contrato único que consumen las stores.
 *
 * Existen dos implementaciones:
 *  - mock.ts  → datos locales en localStorage (desarrollo sin backend)
 *  - http.ts  → llamadas reales a la API NestJS
 *
 * La implementación activa se elige en services/index.ts con la variable
 * de entorno VITE_USE_MOCKS.
 */
export interface Api {
  auth: {
    login(email: string, password: string): Promise<AuthResponse>;
    register(name: string, email: string, password: string): Promise<AuthResponse>;
    me(): Promise<User>;
  };
  categories: {
    list(): Promise<Category[]>;
  };
  transactions: {
    list(query?: TransactionQuery): Promise<Transaction[]>;
    create(input: TransactionInput): Promise<Transaction>;
    update(id: number, input: TransactionInput): Promise<Transaction>;
    remove(id: number): Promise<void>;
  };
  budgets: {
    list(month: string): Promise<Budget[]>;
    create(input: BudgetInput): Promise<Budget>;
    update(id: number, input: BudgetInput): Promise<Budget>;
    remove(id: number): Promise<void>;
  };
  investments: {
    list(): Promise<Investment[]>;
    create(input: InvestmentInput): Promise<Investment>;
    update(id: number, input: InvestmentInput): Promise<Investment>;
    remove(id: number): Promise<void>;
    /** Solicita cotizaciones actualizadas y devuelve la cartera recalculada. */
    refreshQuotes(): Promise<Investment[]>;
  };
}
