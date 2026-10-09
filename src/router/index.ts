import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const routes = [
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/auth/LoginView.vue"),
    meta: { requiresAuth: false, title: "Login" },
  },
  {
    path: "/register",
    name: "register",
    component: () => import("@/views/auth/RegisterView.vue"),
    meta: { requiresAuth: false, title: "Register" },
  },
  {
    path: "/",
    component: () => import("@/components/layout/AppLayout.vue"),
    meta: { requiresAuth: true, title: "Inicio" },
    children: [
      {
        path: "",
        name: "dashboard",
        component: () => import("@/views/DashboardView.vue"),
        meta: { title: "Dashboard" },
      },
      {
        path: "transactions",
        name: "transactions",
        component: () => import("@/views/transactions/TransactionsView.vue"),
        meta: { title: "Transacciones" },
      },
      {
        path: "budgets",
        name: "budgets",
        component: () => import("@/views/budgets/BudgetsView.vue"),
        meta: { title: "Presupuestos" },
      },
      {
        path: "investments",
        name: "investments",
        component: () => import("@/views/investments/InvestmentsView.vue"),
        meta: { title: "Inversiones" },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;

  // Rutas que requieren autenticación
  if (
    to.meta.requiresAuth !== false &&
    !isAuthenticated &&
    to.name !== "login" &&
    to.name !== "register"
  ) {
    next({ name: "login" });
  }
  // Si ya está logueado y va a login/register → redirigir al dashboard
  else if ((to.name === "login" || to.name === "register") && isAuthenticated) {
    next({ name: "dashboard" });
  } else {
    next();
  }
});
export default router;
