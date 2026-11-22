import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const routes = [
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/auth/LoginView.vue"),
    meta: { requiresAuth: false, title: "Iniciar sesión" },
  },
  {
    path: "/register",
    name: "register",
    component: () => import("@/views/auth/RegisterView.vue"),
    meta: { requiresAuth: false, title: "Crear cuenta" },
  },
  {
    path: "/",
    component: () => import("@/components/layout/AppLayout.vue"),
    meta: { requiresAuth: true },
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
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  const requiresAuth = to.meta.requiresAuth !== false;

  if (requiresAuth && !authStore.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if ((to.name === "login" || to.name === "register") && authStore.isAuthenticated) {
    return { name: "dashboard" };
  }

  return true;
});

router.afterEach((to) => {
  const title = (to.meta.title as string) || "FinTrack";
  document.title = `${title} · FinTrack`;
});

export default router;
