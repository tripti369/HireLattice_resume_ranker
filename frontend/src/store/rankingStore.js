import { create } from "zustand";
import { rankingAPI } from "@/lib/services.js";

export const useRankingStore = create((set) => ({
  rankings: [],
  generating: false,
  loading: false,
  error: null,
  explanation: null,

  generateRanking: async ({ jobId, topK = 20, filters = {}, withExplanation = false }) => {
    set({ generating: true, error: null });
    try {
      const res = await rankingAPI.generate({ jobId, topK, filters, withExplanation });
      set({ rankings: res.data.data.results, generating: false });
      return { success: true, data: res.data.data };
    } catch (err) {
      set({ error: err.message, generating: false });
      return { success: false, error: err.message };
    }
  },

  fetchRankings: async (jobId) => {
    set({ loading: true, error: null });
    try {
      const res = await rankingAPI.get(jobId);
      set({ rankings: res.data.data.results, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  explainCandidate: async ({ candidateId, jobId }) => {
    set({ explanation: null });
    try {
      const res = await rankingAPI.explain({ candidateId, jobId });
      set({ explanation: res.data.data });
      return res.data.data;
    } catch (err) {
      return null;
    }
  },

  clearRankings: () => set({ rankings: [], explanation: null }),
}));
