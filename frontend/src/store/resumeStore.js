import { create } from "zustand";
import { resumeAPI } from "@/lib/services.js";

export const useResumeStore = create((set) => ({
  myResume: null,
  aiProfile: null,
  uploading: false,
  loading: false,
  uploadProgress: 0,
  error: null,
  bulkResults: null,

  fetchMyResume: async () => {
    set({ loading: true, error: null });
    try {
      const res = await resumeAPI.getMine();
      set({ myResume: res.data.data.resume, aiProfile: res.data.data.aiProfile, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  uploadMyResume: async (file) => {
    set({ uploading: true, error: null, uploadProgress: 0 });
    try {
      const res = await resumeAPI.uploadMine(file);
      set({ uploading: false, uploadProgress: 100 });
      return { success: true, data: res.data.data };
    } catch (err) {
      set({ error: err.message, uploading: false });
      return { success: false, error: err.message };
    }
  },

  uploadBulk: async (files) => {
    set({ uploading: true, error: null, bulkResults: null });
    try {
      const res = await resumeAPI.uploadBulk(files);
      set({ uploading: false, bulkResults: res.data.data });
      return { success: true, data: res.data.data };
    } catch (err) {
      set({ error: err.message, uploading: false });
      return { success: false, error: err.message };
    }
  },

  uploadZip: async (file) => {
    set({ uploading: true, error: null, bulkResults: null });
    try {
      const res = await resumeAPI.uploadZip(file);
      set({ uploading: false, bulkResults: res.data.data });
      return { success: true, data: res.data.data };
    } catch (err) {
      set({ error: err.message, uploading: false });
      return { success: false, error: err.message };
    }
  },

  deleteResume: async (id) => {
    try {
      await resumeAPI.delete(id);
      set({ myResume: null, aiProfile: null });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  reset: () => set({ myResume: null, aiProfile: null, bulkResults: null, error: null }),
}));
