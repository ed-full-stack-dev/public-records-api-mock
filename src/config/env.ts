import "dotenv/config";

export const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
export const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : [];
export const MODE = (process.env.MODE || "mock") as "mock" | "live";
export const LOG_LEVEL = process.env.LOG_LEVEL || "info";
