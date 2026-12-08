import { createClient } from "redis";
import Logger from "../utils/logUtils";

const redisUrl =
  process.env.REDIS_URL ||
  `redis://:${process.env.REDIS_PASSWORD || "StrongPassword123"}@${
    process.env.REDIS_HOST || "redis-server"
  }:${process.env.REDIS_PORT || 6379}`;

const redisClient = createClient({
  url: redisUrl,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        Logger.error("❌ Redis max retries reached");
        return new Error("Retry attempts exhausted");
      }
      return Math.min(retries * 100, 3000); 
    },
  },
});

redisClient.on("connect", () => {
  Logger.info("🔌 Connecting to Redis...");
});

redisClient.on("ready", () => {
  Logger.info("✅ Redis Ready");
});

redisClient.on("end", () => {
  Logger.warn("⚠️ Redis connection closed");
});

redisClient.on("reconnecting", () => {
  Logger.warn("🔄 Redis reconnecting...");
});

redisClient.on("error", (err) => {
  Logger.error("❌ Redis Error:", err);
});

export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
      Logger.info("🚀 Redis Connected Successfully");
    }
  } catch (error) {
    Logger.error("❌ Redis Connection Failed:", error);
    process.exit(1); // crash app if Redis is critical
  }
};

export default redisClient;