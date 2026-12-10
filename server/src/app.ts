import cors from "cors";
import express from "express";
import { envConfig } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/logger.js";
import { scenesRouter } from "./routes/scenesRoutes.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: envConfig.corsOrigin,
    }),
  );
  app.use(express.json());
  app.use(requestLogger);

  app.get("/api/v1/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "storyboard-timeline-planner-api",
      environment: envConfig.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/v1/scenes", scenesRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}