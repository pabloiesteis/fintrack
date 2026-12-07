import { ref } from "vue";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

const toasts = ref<Toast[]>([]);
let nextId = 1;

function dismiss(id: number) {
  toasts.value = toasts.value.filter((toast) => toast.id !== id);
}

function show(message: string, type: ToastType = "success", duration = 3800) {
  const id = nextId++;
  toasts.value.push({ id, message, type });
  window.setTimeout(() => dismiss(id), duration);
}

export function useToast() {
  return {
    toasts,
    show,
    success: (message: string) => show(message, "success"),
    error: (message: string) => show(message, "error", 5000),
    info: (message: string) => show(message, "info"),
    dismiss,
  };
}
