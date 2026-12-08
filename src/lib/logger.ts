type LogLevel = "INFO" | "WARN" | "ERROR";

interface LogPayload {
  level: LogLevel;
  event: string;
  details?: Record<string, unknown>;
}

function emit(payload: LogPayload): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    service: "sri-shakti-web",
    level: payload.level,
    event: payload.event,
    ...(payload.details ?? {}),
  });
  if (payload.level === "ERROR") {
    process.stderr.write(line + "\n");
  } else {
    process.stdout.write(line + "\n");
  }
}

export const logger = {
  info(event: string, details?: Record<string, unknown>): void {
    emit({ level: "INFO", event, details });
  },
  warn(event: string, details?: Record<string, unknown>): void {
    emit({ level: "WARN", event, details });
  },
  error(event: string, details?: Record<string, unknown>): void {
    emit({ level: "ERROR", event, details });
  },
};
