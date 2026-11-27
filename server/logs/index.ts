import { config } from "../config/index";

export enum LogSeverity {
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
  DEBUG = "DEBUG"
}

export class Logger {
  private static formatMessage(severity: LogSeverity, context: string, message: string, meta?: any): string {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` | Meta: ${JSON.stringify(meta)}` : "";
    return `[${timestamp}] [${severity}] [${context}] ${message}${metaStr}`;
  }

  static info(context: string, message: string, meta?: any) {
    if (config.logLevel === "error" || config.logLevel === "warn") return;
    console.log(this.formatMessage(LogSeverity.INFO, context, message, meta));
  }

  static warn(context: string, message: string, meta?: any) {
    if (config.logLevel === "error") return;
    console.warn(this.formatMessage(LogSeverity.WARN, context, message, meta));
  }

  static error(context: string, message: string, error?: any, meta?: any) {
    const errorMeta = error ? { 
      errorMessage: error.message, 
      stack: error.stack,
      ...meta 
    } : meta;
    console.error(this.formatMessage(LogSeverity.ERROR, context, message, errorMeta));
  }

  static debug(context: string, message: string, meta?: any) {
    if (config.logLevel !== "debug") return;
    console.log(this.formatMessage(LogSeverity.DEBUG, context, message, meta));
  }
}
