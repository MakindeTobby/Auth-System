import { checkDbConnection } from "../../core/db";

export const checkHealth = async () => {
  const dbOk = await checkDbConnection();

  return {
    status: dbOk ? "ok" : "degraded",
    db: dbOk ? "ok" : "down",
    uptime: process.uptime(),
    timestamp: Date.now(),
  };
};
