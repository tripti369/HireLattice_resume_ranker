import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Handle Neon auto-pause reconnection
prisma.$on("error", (e) => {
  if (e.message.includes("Closed")) {
    prisma.$connect().catch(() => {});
  }
});

export default prisma;
