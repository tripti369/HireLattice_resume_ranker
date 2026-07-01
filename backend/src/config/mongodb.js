import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import logger from "../utils/logger.js";

let mongoServer;

const connectMongoDB = async () => {
  const configuredUri = process.env.MONGODB_URI?.trim();

  if (configuredUri && !configuredUri.includes("your-mongodb-uri") && !configuredUri.includes("<")) {
    try {
      await mongoose.connect(configuredUri);
      logger.info("MongoDB connected using configured URI");
      return;
    } catch (err) {
      logger.warn(`Configured MongoDB URI failed: ${err.message}. Falling back to local memory server.`);
    }
  } else {
    logger.info("No usable MONGODB_URI configured. Starting local memory server.");
  }

  mongoServer = await MongoMemoryServer.create();
  const localUri = mongoServer.getUri();
  await mongoose.connect(localUri);
  logger.info(`MongoDB connected using local memory server at ${localUri}`);
};

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});

export default connectMongoDB;
