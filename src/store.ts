import { create } from "zustand";
import type { GrayscaleImage } from "./core/Image";

export type ImageStore = {
  images: Record<string, GrayscaleImage | null>;
  setImage: (nodeId: string, image: GrayscaleImage | null) => void;
  clearAll: () => void;
};

let idCounter = 0;
export const nextId = (prefix: string) => `${prefix}_${++idCounter}`;

export const useStore = create<ImageStore>((set) => ({
  images: {},
  setImage: (nodeId, image) =>
    set((state) => ({ images: { ...state.images, [nodeId]: image } })),
  clearAll: () => set({ images: {} }),
}));