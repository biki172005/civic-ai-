import { Request, Response, NextFunction } from "express";
import { Logger } from "../logs/index";

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const status = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";
  
  Logger.error("Express", `Unhandled error on ${req.method} ${req.url}`, err);
  
  res.status(status).json({
    error: {
      status,
      message,
      timestamp: new Date().toISOString()
    }
  });
};
