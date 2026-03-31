import { app } from "./app";
import { config } from "./core/config";
import { logger } from "./core/logger";

const server = app.listen(config.PORT, () => {
  logger.info(`Server running on port ${config.PORT}`);
});

process.on("SIGTERM", () => {
  logger.info("SIGTERM received, shutting down...");
  server.close();
});
