import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { api, ApiError, getErrorMessage } from "@/services";
import type { User } from "@/types";
import { useBudgetsStore } from "./budgets";
import { useCategoriesStore } from "./categories";
import { useInvestmentsStore } from "./investments";
import { useTransactionsStore } from "./transactions";

function readStoredUser(): User | null {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export const useAuthStore = defineStore("auth", () => {
  const user = ref<User | null>(readStoredUser());
  const token = ref<string | null>(localStorage.getItem("token"));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => Boolean(token.value));
  const displayName = computed(() => user.value?.name ?? "Usuario");

  function setSession(nextToken: string, nextUser: User): void {
    token.value = nextToken;
    user.value = nextUser;
    localStorage.setItem("token", nextToken);
    localStorage.setItem("user", JSON.stringify(nextUser));
  }

  function clearSession(): void {
    token.value = null;
    user.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  async function login(email: string, password: string): Promise<User> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.auth.login(email.trim(), password);
      setSession(response.token, response.user);
      return response.user;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo iniciar sesión");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function register(
    name: string,
    email: string,
    password: string,
  ): Promise<User> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.auth.register(name.trim(), email.trim(), password);
      setSession(response.token, response.user);
      return response.user;
    } catch (err) {
      error.value = getErrorMessage(err, "No se pudo crear la cuenta");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Restaura la sesión guardada y valida el token contra la API.
   * Si el token ha caducado o no es válido, limpia la sesión.
   */
  async function init(): Promise<void> {
    localStorage.removeItem("fintrack:mock-db:v1");
    const savedToken = localStorage.getItem("token");
    if (!savedToken) {
      clearSession();
      return;
    }
    token.value = savedToken;
    user.value = user.value ?? readStoredUser();

    try {
      const currentUser = await api.auth.me();
      user.value = currentUser;
      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
      }
    }
  }

  function logout(): void {
    clearSession();
    useTransactionsStore().reset();
    useBudgetsStore().reset();
    useInvestmentsStore().reset();
    useCategoriesStore().reset();
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    displayName,
    login,
    register,
    logout,
    init,
  };
});
