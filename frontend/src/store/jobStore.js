import { create } from "zustand";
import { jobAPI } from "@/lib/services.js";

export const useJobStore = create((set, get) => ({
  jobs: [],
  selectedJob: null,
  loading: false,
  error: null,
  total: 0,

  fetchJobs: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const res = await jobAPI.getAll(params);
      const data = res.data.data;
      set({ jobs: Array.isArray(data) ? data : data.jobs || [], total: data.total || 0, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchJob: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await jobAPI.getById(id);
      set({ selectedJob: res.data.data, loading: false });
      return res.data.data;
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  createJob: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await jobAPI.create(data);
      const newJob = res.data.data;
      set((s) => ({ jobs: [newJob, ...s.jobs], loading: false }));
      return { success: true, job: newJob };
    } catch (err) {
      set({ error: err.message, loading: false });
      return { success: false, error: err.message };
    }
  },

  updateJob: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const res = await jobAPI.update(id, data);
      const updated = res.data.data;
      set((s) => ({
        jobs: s.jobs.map((j) => (j.id === id ? updated : j)),
        selectedJob: s.selectedJob?.id === id ? updated : s.selectedJob,
        loading: false,
      }));
      return { success: true };
    } catch (err) {
      set({ error: err.message, loading: false });
      return { success: false, error: err.message };
    }
  },

  archiveJob: async (id) => {
    try {
      await jobAPI.archive(id);
      set((s) => ({ jobs: s.jobs.filter((j) => j.id !== id) }));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  setSelectedJob: (job) => set({ selectedJob: job }),
}));
