import { ref, computed } from "vue";
import { defineStore } from "pinia";
import { useRouter } from "vue-router";

export interface User {
  id: number;
  name: string | undefined;
  email: string;
}

export const useAuthStore = defineStore("auth", () => {
  const router = useRouter();

  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem("token"));

  const isAuthenticated = computed(() => !!token.value);

  // Login simulado
  async function login(email: string, password: string) {
    // Simulación de llamada a API
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Validación simple (luego se cambiará por la API real)
    if (email && password.length >= 6) {
      const fakeUser: User = {
        id: 1,
        name: email.split("@")[0],
        email,
      };

      const fakeToken = "fake-jwt-token-" + Date.now();

      user.value = fakeUser;
      token.value = fakeToken;

      localStorage.setItem("token", fakeToken);
      localStorage.setItem("user", JSON.stringify(fakeUser));

      return true;
    }

    throw new Error("Credenciales incorrectas");
  }

  // Registro simulado
  async function register(name: string, email: string, password: string) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (name && email && password.length >= 6) {
      const fakeUser: User = {
        id: 1,
        name,
        email,
      };

      const fakeToken = "fake-jwt-token-" + Date.now();

      user.value = fakeUser;
      token.value = fakeToken;

      localStorage.setItem("token", fakeToken);
      localStorage.setItem("user", JSON.stringify(fakeUser));

      return true;
    }

    throw new Error("Error al registrarse");
  }

  function logout() {
    user.value = null;
    token.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  // Recuperar sesión al recargar la página
  function init() {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      token.value = savedToken;
      user.value = JSON.parse(savedUser);
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    init,
  };
});
