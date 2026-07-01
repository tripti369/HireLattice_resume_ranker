import { create } from "zustand";
import { searchAPI } from "@/lib/services.js";

export const useSearchStore = create((set) => ({
  results: [],
  searching: false,
  error: null,
  lastQuery: null,

  search: async ({ jobId, topK = 10, filters = {} }) => {
    set({ searching: true, error: null, lastQuery: { jobId, topK, filters } });
    try {
      const res = await searchAPI.semantic({ jobId, topK, filters });
      set({ results: res.data.data.results, searching: false });
      return res.data.data;
    } catch (err) {
      set({ error: err.message, searching: false });
      return null;
    }
  },

  fastSearch: async ({ jobId, topK = 10, filters = {} }) => {
    set({ searching: true, error: null });
    try {
      const res = await searchAPI.fast({ jobId, topK, filters });
      set({ results: res.data.data.results, searching: false });
      return res.data.data;
    } catch (err) {
      set({ error: err.message, searching: false });
      return null;
    }
  },

  clearResults: () => set({ results: [], lastQuery: null }),
}));
