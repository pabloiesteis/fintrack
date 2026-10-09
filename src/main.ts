import { createApp } from "vue";
import { createPinia } from "pinia";
import "./assets/styles/main.css";
import { useAuthStore } from "./stores/auth";

import App from "./App.vue";
import router from "./router";

const app = createApp(App);

app.use(createPinia());
app.use(router);

const authStore = useAuthStore();
authStore.init();

app.mount("#app");
