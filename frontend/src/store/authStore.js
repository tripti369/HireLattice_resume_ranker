import { create } from "zustand";
import { authAPI } from "@/lib/services.js";

export const useAuthStore = create((set) => ({
  candidate: null,
  loading: false,
  error: null,

  fetchMe: async () => {
    set({ loading: true, error: null });
    try {
      const res = await authAPI.me();
      set({ candidate: res.data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await authAPI.register(data);
      set({ candidate: res.data.data, loading: false });
      return { success: true };
    } catch (err) {
      set({ error: err.message, loading: false });
      return { success: false, error: err.message };
    }
  },

  reset: () => set({ candidate: null, loading: false, error: null }),
}));
