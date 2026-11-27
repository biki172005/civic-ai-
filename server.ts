import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { config } from "./server/config/index";
import { Logger } from "./server/logs/index";
import { errorHandler } from "./server/middleware/error";
import { createApiApp } from "./server/app";

async function startServer() {
  const app = createApiApp({ attachErrorHandler: false });

  // Serve static assets / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Global Error Handler (mounted last)
  app.use(errorHandler);

  app.listen(config.port, "0.0.0.0", () => {
    Logger.info("Server", `CivicAI Enterprise Server running on http://localhost:${config.port}`);
  });
}

startServer();
