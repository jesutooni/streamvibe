import { create } from "zustand";

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
}

interface ToastState {
  toasts: ToastMessage[];
  show: (toast: Omit<ToastMessage, "id">) => void;
  dismiss: (id: number) => void;
}

let nextId = 0;

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  show: (toast) => set((state) => ({ toasts: [...state.toasts, { ...toast, id: ++nextId }] })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
