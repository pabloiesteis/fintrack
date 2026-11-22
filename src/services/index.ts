import type { Api } from "./api";
import { httpApi } from "./http";
import { mockApi } from "./mock";

/**
 * Por defecto la aplicación funciona con datos mock para poder desarrollar
 * el frontend sin backend. Cuando la API NestJS esté lista:
 *
 *   VITE_USE_MOCKS=false
 *   VITE_API_URL=http://localhost:3000/api
 *
 * No es necesario tocar ninguna store ni vista.
 */
const useMocks = (import.meta.env.VITE_USE_MOCKS ?? "true") !== "false";

export const api: Api = useMocks ? mockApi : httpApi;

export const isMockMode = useMocks;

export { ApiError, getErrorMessage } from "./errors";
export type { Api } from "./api";
