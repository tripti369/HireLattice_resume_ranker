import { requireAuth } from "@clerk/express";
import { sendUnauthorized } from "../utils/apiResponse.js";

const clerkEnabled =
  Boolean(process.env.CLERK_SECRET_KEY) &&
  Boolean(process.env.CLERK_PUBLISHABLE_KEY);

// Protects any route — Clerk verifies the JWT and attaches auth() to req
export const protect = clerkEnabled
  ? requireAuth()
  : (req, res, next) => {
      const auth = req.auth?.();
      if (!auth?.userId) return sendUnauthorized(res, "Authentication required");
      next();
    };

// Fallback manual check if Clerk middleware wasn't run
export const ensureAuth = (req, res, next) => {
  const auth = req.auth?.();
  if (!auth?.userId) return sendUnauthorized(res, "Authentication required");
  next();
};
