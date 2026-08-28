import { env } from "@/config/env";

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

const ring: LogEntry[] = [];
const RING_LIMIT = 200;

function record(entry: LogEntry) {
  ring.push(entry);
  if (ring.length > RING_LIMIT) ring.shift();

  const consoleFn =
    entry.level === "error"
      ? console.error
      : entry.level === "warn"
      ? console.warn
      : console.log;

  consoleFn(`[${entry.level.toUpperCase()}] ${entry.message}`, entry.context ?? "");

  if (env.enableRemoteLogging && entry.level === "error") {

  }
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) =>
    record({ level: "debug", message, context, timestamp: new Date().toISOString() }),
  info: (message: string, context?: Record<string, unknown>) =>
    record({ level: "info", message, context, timestamp: new Date().toISOString() }),
  warn: (message: string, context?: Record<string, unknown>) =>
    record({ level: "warn", message, context, timestamp: new Date().toISOString() }),
  error: (message: string, context?: Record<string, unknown>) =>
    record({ level: "error", message, context, timestamp: new Date().toISOString() }),
  recentEntries: () => [...ring],
};
