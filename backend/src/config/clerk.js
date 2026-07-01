import { clerkMiddleware } from "@clerk/express";
import logger from "../utils/logger.js";

const clerkEnabled =
  Boolean(process.env.CLERK_SECRET_KEY) &&
  Boolean(process.env.CLERK_PUBLISHABLE_KEY);

if (!clerkEnabled) {
  logger.warn("Clerk is not configured — using local dev auth fallback.");
}

const normalizeRole = (value) => {
  const role = String(value || "candidate").toLowerCase().trim();
  return role === "recruiter" ? "recruiter" : "candidate";
};

const devAuth = (req, res, next) => {
  const userId = req.header("x-dev-user-id")?.trim();
  const role = normalizeRole(req.header("x-dev-user-role"));
  const email = req.header("x-dev-user-email")?.trim() || null;

  req.auth = () => {
    if (!userId) return null;
    return {
      userId,
      sessionClaims: {
        public_metadata: {
          role,
          email,
        },
      },
    };
  };

  next();
};

export default clerkEnabled ? clerkMiddleware() : devAuth;
