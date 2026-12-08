import redisClient from "../../config/redis";
import Logger from "../../utils/logUtils";

const DEFAULT_TTL = 3600;

// Prefix to avoid collisions (important in large apps)
const PREFIX = "app:";

// Helper to build key
const buildKey = (key: string) => `${PREFIX}${key}`;

// SET
export const setCache = async (
  key: string,
  value: any,
  ttl: number = DEFAULT_TTL
) => {
  try {
    const stringValue = JSON.stringify(value);

    await redisClient.set(buildKey(key), stringValue, {
      EX: ttl,
    });

    return true;
  } catch (error) {
    Logger.error("❌ Redis SET Error:", error);
    return false; // fallback safe
  }
};

// GET
export const getCache = async (key: string) => {
  try {
    const data = await redisClient.get(buildKey(key));

    if (!data) return null;

    try {
      return JSON.parse(data);
    } catch (parseError) {
      Logger.warn("⚠️ Redis JSON Parse Error:", parseError);
      return data; // return raw if parsing fails
    }
  } catch (error) {
    Logger.error("❌ Redis GET Error:", error);
    return null;
  }
};

// DELETE (single key)
export const deleteCache = async (key: string) => {
  try {
    await redisClient.del(buildKey(key));
    return true;
  } catch (error) {
    Logger.error("❌ Redis DELETE Error:", error);
    return false;
  }
};

// DELETE multiple keys (useful for invalidation)
export const deleteCacheByPattern = async (pattern: string) => {
  try {
    const keys = await redisClient.keys(`${PREFIX}${pattern}`);

    if (keys.length === 0) return 0;

    const deleted = await redisClient.del(keys);
    return deleted;
  } catch (error) {
    Logger.error("❌ Redis Pattern Delete Error:", error);
    return 0;
  }
};

// OPTIONAL: TTL update
export const updateTTL = async (key: string, ttl: number) => {
  try {
    await redisClient.expire(buildKey(key), ttl);
    return true;
  } catch (error) {
    Logger.error("❌ Redis TTL Update Error:", error);
    return false;
  }
};