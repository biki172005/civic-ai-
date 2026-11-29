import { Request, Response, NextFunction } from "express";
import { Logger } from "../logs/index";

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const status = err.statusCode || err.status || 500;
  // Sanitize unexpected 500 errors so internal stack/implementation details are not exposed
  const message = status >= 500 ? "Internal Server Error" : (err.message || "Request failed");

  Logger.error("Express", `Unhandled error on ${req.method} ${req.url}`, err);

  res.status(status).json({
    error: {
      status,
      message,
      timestamp: new Date().toISOString()
    }
  });
};
