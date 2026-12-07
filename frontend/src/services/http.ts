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

const BASE_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/+$/, "");

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

function extractMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string" && payload.trim()) return payload;
  if (payload && typeof payload === "object") {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message) && message.length) return message.join(". ");
  }
  return fallback;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const headers = new Headers(options.headers);

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servidor. Comprueba que la API esté arrancada.",
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      path !== "/auth/login" &&
      path !== "/auth/register"
    ) {
      unauthorizedHandler?.();
    }
    throw new ApiError(
      extractMessage(payload, `Error ${response.status} al llamar a la API`),
      response.status,
    );
  }

  return payload as T;
}

function queryString(query: TransactionQuery): string {
  const params = new URLSearchParams();
  if (query.month) params.set("month", query.month);
  if (query.type) params.set("type", query.type);
  if (query.categoryId) params.set("categoryId", String(query.categoryId));
  if (query.search) params.set("search", query.search);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  const value = params.toString();
  return value ? `?${value}` : "";
}

export const httpApi: Api = {
  auth: {
    login: (email, password) =>
      request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (name, email, password) =>
      request<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      }),
    me: () => request<User>("/auth/me"),
  },

  categories: {
    list: () => request<Category[]>("/categories"),
  },

  transactions: {
    list: (query = {}) =>
      request<Transaction[]>(`/transactions${queryString(query)}`),
    create: (input: TransactionInput) =>
      request<Transaction>("/transactions", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    importBulk: (inputs: TransactionInput[]) =>
      request<Transaction[]>("/transactions/import", {
        method: "POST",
        body: JSON.stringify({ items: inputs }),
      }),
    update: (id: number, input: TransactionInput) =>
      request<Transaction>(`/transactions/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    remove: (id: number) =>
      request<void>(`/transactions/${id}`, { method: "DELETE" }),
  },

  budgets: {
    list: (month) =>
      request<Budget[]>(`/budgets?month=${encodeURIComponent(month)}`),
    create: (input: BudgetInput) =>
      request<Budget>("/budgets", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    update: (id: number, input: BudgetInput) =>
      request<Budget>(`/budgets/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    remove: (id: number) =>
      request<void>(`/budgets/${id}`, { method: "DELETE" }),
  },

  investments: {
    list: () => request<Investment[]>("/investments"),
    create: (input: InvestmentInput) =>
      request<Investment>("/investments", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    update: (id: number, input: InvestmentInput) =>
      request<Investment>(`/investments/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    remove: (id: number) =>
      request<void>(`/investments/${id}`, { method: "DELETE" }),
    refreshQuotes: () =>
      request<Investment[]>("/investments/quotes/refresh", { method: "POST" }),
  },
};
