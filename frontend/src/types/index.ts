/* ------------------------------------------------------------------ */
/* Modelos de dominio compartidos entre frontend y backend             */
/* ------------------------------------------------------------------ */

export type TransactionType = "income" | "expense";

export type InvestmentType = "stock" | "etf" | "crypto";

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
  /** Color en formato hexadecimal, p. ej. #10b981 */
  color: string;
  /** Nombre del icono usado por CategoryIcon.vue */
  icon: string;
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  description: string;
  /** Fecha en formato YYYY-MM-DD */
  date: string;
  categoryId: number;
  notes?: string | null;
  createdAt?: string;
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  categoryId: number;
  notes?: string | null;
}

export interface TransactionQuery {
  month?: string;
  type?: TransactionType;
  categoryId?: number;
  search?: string;
  from?: string;
  to?: string;
}

export interface Budget {
  id: number;
  categoryId: number;
  amount: number;
  /** Mes en formato YYYY-MM */
  month: string;
}

export interface BudgetInput {
  categoryId: number;
  amount: number;
  month: string;
}

export interface Investment {
  id: number;
  symbol: string;
  name: string;
  type: InvestmentType;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  /** Divisa ISO 4217. De momento la app trabaja en EUR */
  currency: string;
  createdAt?: string;
}

export interface InvestmentInput {
  symbol: string;
  name: string;
  type: InvestmentType;
  quantity: number;
  buyPrice: number;
  currentPrice?: number;
  currency?: string;
}

/* ------------------------------------------------------------------ */
/* Modelos derivados / de interfaz                                     */
/* ------------------------------------------------------------------ */

export interface BudgetWithProgress extends Budget {
  category: Category | undefined;
  spent: number;
  remaining: number;
  /** Porcentaje de uso, puede superar 100 */
  percent: number;
  status: "ok" | "warning" | "over";
}

export interface PortfolioTotals {
  invested: number;
  value: number;
  profitLoss: number;
  profitLossPercent: number;
  positions: number;
}

export interface ChartSegment {
  label: string;
  value: number;
  color: string;
}

export interface MonthlySeriesPoint {
  month: string;
  label: string;
  income: number;
  expense: number;
}

export interface TransactionFilters {
  search: string;
  type: TransactionType | "all";
  categoryId: number | null;
  month: string;
}
