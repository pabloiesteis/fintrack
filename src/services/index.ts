import type { Api } from "./api";
import { httpApi } from "./http";
import { mockApi } from "./mock";

const useMocks = (import.meta.env.VITE_USE_MOCKS ?? "true") !== "false";

export const api: Api = useMocks ? mockApi : httpApi;

export const isMockMode = useMocks;

export { ApiError, getErrorMessage } from "./errors";
export type { Api } from "./api";
