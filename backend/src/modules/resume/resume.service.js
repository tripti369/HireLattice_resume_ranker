import cloudinary from "../../config/cloudinary.js";
import { preprocessResume } from "../../services/preprocessing/preprocessPipeline.js";
import { parseResume } from "../../services/ai/resumeParser.js";
import { embedCandidate } from "../../services/embeddings/candidateEmbedding.js";
import CandidateAiProfile from "../candidate/candidateAiProfile.model.js";
import * as repo from "./resume.repository.js";
import { hashText } from "../../utils/hashResume.js";
import RESUME_STATUS from "../../constants/resumeStatus.js";
import logger from "../../utils/logger.js";

/**
 * Full pipeline: upload → preprocess → parse → embed → store
 */
export const processAndStoreResume = async ({
  file,
  candidateId,
  candidateEmail,
}) => {
  // 1. Preprocess (extract text, clean, duplicate check)
  const pre = await preprocessResume(file, candidateEmail);
  if (!pre.success) {
    return {
      success: false,
      reason: pre.reason,
      isDuplicate: pre.isDuplicate || false,
    };
  }

  // 2. Upload original file to Cloudinary
  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "hirelattice/resumes",
        resource_type: "raw",
        public_id: `${candidateId}_${Date.now()}`,
      },
      (err, result) => (err ? reject(err) : resolve(result)),
    );
    stream.end(file.buffer);
  });

  // 3. Save resume record in Postgres
  const resume = await repo.createResume({
    candidateId,
    fileUrl: uploadResult.secure_url,
    fileType: file.mimetype.includes("pdf") ? "pdf" : "docx",
    fileHash: pre.fileHash,
    originalFileName: file.originalname,
    status: RESUME_STATUS.UPLOADED,
  });

  // Deactivate previous active resume for this candidate
  await repo.deactivatePrevious(candidateId, resume.id);

  // 4. AI parse
  let parsed, parsingModel;
  try {
    ({ parsed, model: parsingModel } = await parseResume(pre.text));
    await repo.updateStatus(resume.id, RESUME_STATUS.PARSED, {
      parsedAt: new Date(),
    });
  } catch (err) {
    await repo.updateStatus(resume.id, RESUME_STATUS.FAILED);
    logger.error(`Resume parsing failed for ${resume.id}: ${err.message}`);
    return { success: false, reason: "AI parsing failed", resumeId: resume.id };
  }

  // 5. Save AI profile to MongoDB
  const rawTextHash = hashText(pre.text);
  await CandidateAiProfile.findOneAndUpdate(
    { candidateId, resumeId: resume.id },
    { ...parsed, candidateId, resumeId: resume.id, parsingModel, rawTextHash },
    { upsert: true, new: true },
  );

  // 6. Generate + store embedding
  try {
    const { pointId } = await embedCandidate(candidateId, parsed);
    await repo.updateStatus(resume.id, RESUME_STATUS.INDEXED, {
      indexedAt: new Date(),
      embeddingPointId: pointId,
    });
    await CandidateAiProfile.updateOne(
      { candidateId, resumeId: resume.id },
      { embeddingPointId: pointId },
    );
  } catch (err) {
    logger.error(`Embedding failed for ${resume.id}: ${err.message}`);
    // Non-fatal — resume is still parsed and usable
  }

  return { success: true, resumeId: resume.id, candidateId, parsed };
};
