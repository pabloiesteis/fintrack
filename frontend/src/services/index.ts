import type { Api } from "./api";
import { httpApi } from "./http";

export const api: Api = httpApi;

export { setUnauthorizedHandler } from "./http";
export { ApiError, getErrorMessage } from "./errors";
export type { Api } from "./api";
