import { getJobVector, searchCandidates } from "../embeddings/vectorStore.js";
import prisma from "../../config/prisma.js";

/**
 * Given a jobId, retrieve its stored embedding and search Qdrant
 * for the top-K most semantically similar candidates.
 */
export const semanticSearch = async (jobId, topK = 20, filters = {}) => {
  // Fetch job's embeddingPointId from Postgres
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job?.embeddingPointId)
    throw new Error("Job has no embedding. Run job intelligence first.");

  const jobVector = await getJobVector(job.embeddingPointId);
  if (!jobVector) throw new Error("Job vector not found in Qdrant.");

  // Build Qdrant filter conditions
  const must = [];
  if (filters.minExperience != null) {
    must.push({
      key: "experienceYears",
      range: { gte: filters.minExperience },
    });
  }
  if (filters.maxExperience != null) {
    must.push({
      key: "experienceYears",
      range: { lte: filters.maxExperience },
    });
  }
  if (filters.location) {
    must.push({ key: "location", match: { text: filters.location } });
  }

  const filter = must.length > 0 ? { must } : null;

  const results = await searchCandidates(jobVector, topK, filter);
  return { jobVector, results };
};
