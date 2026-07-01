import { QdrantClient } from "@qdrant/js-client-rest";
import logger from "../utils/logger.js";

export const qdrant = new QdrantClient({
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY,
});

// text-embedding-004 → 768 dimensions
export const VECTOR_SIZE = 768;

export const COLLECTIONS = {
  CANDIDATES: "candidate_embeddings",
  JOBS: "job_embeddings",
};

export const initQdrant = async () => {
  const { collections } = await qdrant.getCollections();
  const existing = new Set(collections.map((c) => c.name));

  for (const name of Object.values(COLLECTIONS)) {
    if (!existing.has(name)) {
      await qdrant.createCollection(name, {
        vectors: { size: VECTOR_SIZE, distance: "Cosine" },
      });
      logger.info(`Qdrant: created collection '${name}'`);
    }
  }

  // Payload indexes for filtering during search
  const createFieldIndex = qdrant.createFieldIndex?.bind(qdrant);
  if (createFieldIndex) {
    await createFieldIndex(COLLECTIONS.CANDIDATES, "candidateId", "keyword").catch(() => {});
    await createFieldIndex(COLLECTIONS.CANDIDATES, "experienceYears", "float").catch(() => {});
    await createFieldIndex(COLLECTIONS.JOBS, "jobId", "keyword").catch(() => {});
  }

  logger.info("Qdrant ready");
};
