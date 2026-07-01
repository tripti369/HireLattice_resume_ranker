import api from "@/lib/api.js";

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
};

// ─── Candidates ──────────────────────────────────────────────────────────────
export const candidateAPI = {
  getMyProfile: () => api.get("/candidates/me"),
  updateMyProfile: (data) => api.patch("/candidates/me", data),
  getById: (id) => api.get(`/candidates/${id}`),
};

// ─── Resumes ─────────────────────────────────────────────────────────────────
export const resumeAPI = {
  uploadMine: (file) => {
    const fd = new FormData();
    fd.append("resume", file);
    return api.post("/resumes/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  uploadSingle: (file, candidateId) => {
    const fd = new FormData();
    fd.append("resume", file);
    fd.append("candidateId", candidateId);
    return api.post("/resumes/upload-single", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  uploadBulk: (files) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("resumes", f));
    return api.post("/resumes/upload-bulk", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  uploadZip: (file) => {
    const fd = new FormData();
    fd.append("zipfile", file);
    return api.post("/resumes/upload-zip", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getMine: () => api.get("/resumes/me"),
  getById: (id) => api.get(`/resumes/${id}`),
  delete: (id) => api.delete(`/resumes/${id}`),
};

// ─── Jobs ────────────────────────────────────────────────────────────────────
export const jobAPI = {
  create: (data) => api.post("/jobs", data),
  getAll: (params) => api.get("/jobs", { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  update: (id, data) => api.patch(`/jobs/${id}`, data),
  archive: (id) => api.delete(`/jobs/${id}`),
};

// ─── Search ──────────────────────────────────────────────────────────────────
export const searchAPI = {
  fast: (data) => api.post("/search", data),
  semantic: (data) => api.post("/search/semantic", data),
};

// ─── Ranking ─────────────────────────────────────────────────────────────────
export const rankingAPI = {
  generate: (data) => api.post("/ranking/generate", data),
  get: (jobId) => api.get(`/ranking/${jobId}`),
  explain: (data) => api.post("/ranking/explain", data),
};

// ─── AI Status ───────────────────────────────────────────────────────────────
export const aiAPI = {
  status: () => api.get("/ai/status"),
};
