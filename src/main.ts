import { createApp } from "vue";
import { createPinia } from "pinia";
import "./assets/styles/main.css";
import { setUnauthorizedHandler } from "./services";
import { useAuthStore } from "./stores/auth";

import App from "./App.vue";
import router from "./router";

const app = createApp(App);

app.use(createPinia());
app.use(router);

const authStore = useAuthStore();

setUnauthorizedHandler(() => {
  authStore.logout();
  if (
    router.currentRoute.value.name !== "login" &&
    router.currentRoute.value.name !== "register"
  ) {
    void router.push({
      name: "login",
      query: { redirect: router.currentRoute.value.fullPath },
    });
  }
});

void authStore.init();

app.mount("#app");
