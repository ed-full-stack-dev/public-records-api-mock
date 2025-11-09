import "dotenv/config";

export const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
export const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : [];
export const MODE = (process.env.MODE || "mock") as "mock" | "live";
export const LOG_LEVEL = process.env.LOG_LEVEL || "info";
export const PORTAL_URL = process.env.PORTAL_URL || "https://portal.scscourt.org";
export const COURT_LOCATION = process.env.COURT_LOCATION || "Santa Clara County Superior Court";
export const REQUEST_SIZE_LIMIT = process.env.REQUEST_SIZE_LIMIT || "10mb";
export const RATE_LIMIT_WINDOW_MS = process.env.RATE_LIMIT_WINDOW_MS ? Number(process.env.RATE_LIMIT_WINDOW_MS) : 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_MAX_REQUESTS = process.env.RATE_LIMIT_MAX_REQUESTS ? Number(process.env.RATE_LIMIT_MAX_REQUESTS) : 100;
export const SEARCH_RATE_LIMIT_MAX_REQUESTS = process.env.SEARCH_RATE_LIMIT_MAX_REQUESTS ? Number(process.env.SEARCH_RATE_LIMIT_MAX_REQUESTS) : 50;
