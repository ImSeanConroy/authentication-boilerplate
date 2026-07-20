import winston from "winston";
import path from "path";
import fs from "fs";
import { config } from "./app.config.js";

const logDir = path.join(process.cwd(), "logs");
fs.mkdirSync(logDir, { recursive: true });

// Define custom log levels with numeric values
// Lower numbers = higher priority in Winston
const customLevels = {
  levels: {
    fatal: 0,
    error: 1,
    warn: 2,
    info: 3,
    debug: 4,
    trace: 5,
  },
  colors: {
    trace: "grey",
    debug: "blue",
    info: "green",
    warn: "yellow",
    error: "red",
    fatal: "magenta",
  },
};

winston.addColors(customLevels.colors);

const isTestEnv = config.NODE_ENV === "test";

/**
 * Centralized logger used for structured logging (trace, debug, info, warn, error, fatal).
 * Provides both console and file outputs with appropriate levels and formatting.
 */
export const logger = winston.createLogger({
  levels: customLevels.levels,
  level: config.LOG_LEVEL || "info",
  silent: isTestEnv,
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
  ),
  transports: [
    new winston.transports.Console({
      level: config.LOG_LEVEL || "info",
      format: winston.format.combine(
        winston.format.colorize({ all: true }),
        winston.format.printf(({ timestamp, level, message, ...meta }) => {
          const { context, userAgent: _ua, ...rest } = meta as Record<string, unknown>;
          const ctx = context ? ` [${context}]` : "";
          const extras = Object.keys(rest).length > 0 ? ` ${JSON.stringify(rest)}` : "";
          return `${timestamp} [${level}]${ctx}: ${message}${extras}`;
        }),
      ),
    }),
    // Error log file — error and fatal only
    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      format: winston.format.json(),
    }),
    // Combined log file — all levels
    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      format: winston.format.json(),
    }),
    // Debug log file — debug and below
    new winston.transports.File({
      filename: path.join(logDir, "debug.log"),
      level: "debug",
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      format: winston.format.json(),
    }),
  ],
});

/**
 * Stream adapter so morgan can pipe HTTP request logs through winston.
 * Trims the trailing newline morgan appends before handing to the logger.
 */
export const morganStream = {
  write: (message: string) => {
    logger.info(message.trim(), { context: "HTTP" });
  },
};
