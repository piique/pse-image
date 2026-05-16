import { create } from "zustand";

type ToastStore = {
  message: string;
  show: (msg: string) => void;
  clear: () => void;
};

export const useToastStore = create<ToastStore>((set) => ({
  message: "",
  show: (msg) => set({ message: msg }),
  clear: () => set({ message: "" }),
}));
