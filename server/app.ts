import express, { Express } from "express";
import helmet from "helmet";
import { requestLogger } from "./middleware/logger";
import { errorHandler } from "./middleware/error";
import { apiRateLimiter } from "./middleware/rateLimit";
import apiRouter from "./routes/api";

export interface CreateAppOptions {
  attachErrorHandler?: boolean;
}

/**
 * Creates and configures the core Express application with API routes and security middleware.
 * Shared between local dev/production server (server.ts) and Vercel serverless entrypoint (api/index.ts).
 */
export function createApiApp(options: CreateAppOptions = {}): Express {
  const { attachErrorHandler = true } = options;
  const app = express();

  // Standard Security Headers
  app.use(
    helmet({
      contentSecurityPolicy: false, // Disabled to ensure seamless iframe previews and external API lookups
      crossOriginEmbedderPolicy: false,
    })
  );

  // Body parsers
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Request logger & API rate limiting
  app.use(requestLogger);
  app.use("/api", apiRateLimiter());

  // API Routing (both Legacy compatibility and REST API v1)
  app.use("/api", apiRouter);

  if (attachErrorHandler) {
    app.use(errorHandler);
  }

  return app;
}
