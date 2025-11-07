import morgan from "morgan";
import winston from "winston";

export const _logger = winston.createLogger({
  level: "http",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.colorize(),
    winston.format.printf(
      ({ timestamp, level, message }) => `[${timestamp}] ${level}: ${message}`
    )
  ),
  transports: [new winston.transports.Console()],
});

export function createLogger(context: string) {
  return winston.createLogger({
    level: process.env.LOG_LEVEL || "http",
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.colorize(),
      winston.format.printf(
        ({ timestamp, level, message }) =>
          `[${timestamp}] ${level} [${context}]: ${message}`
      )
    ),
    transports: [new winston.transports.Console()],
  });
}

const requestLogger = morgan("tiny", {
  stream: {
    write: (message) => _logger.http(message.trim()),
  },
});

export default requestLogger;
