import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { api, getErrorMessage } from "@/services";
import type { User } from "@/types";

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
   * Restaura la sesión guardada. No redirige: de eso se encarga el router
   * guard y los componentes que llaman a logout().
   */
  function init(): void {
    const savedToken = localStorage.getItem("token");
    if (!savedToken) {
      clearSession();
      return;
    }
    token.value = savedToken;
    user.value = user.value ?? readStoredUser();
  }

  function logout(): void {
    clearSession();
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
