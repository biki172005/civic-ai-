import { Request, Response, NextFunction } from "express";
import { Logger } from "../logs/index";

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    Logger.debug("Express", `${req.method} ${req.url} - Status ${res.statusCode} in ${duration}ms`);
  });
  next();
};
