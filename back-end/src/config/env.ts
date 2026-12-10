import { existsSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env");
if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

export const envConfig = {
  port: Number(process.env["PORT"]) || 3000,
  mongoUri: process.env["MONGODB_URI"] || "mongodb://localhost:27017/SimpleCoffeeDB",
  sessionSecret: process.env["SESSION_SECRET"] || "dev-secret-change-me",
  corsOrigin: process.env["CORS_ORIGIN"] || "http://localhost:4200",
  sessionMaxAge: Number(process.env["SESSION_MAX_AGE"]) || 1800000,
  cookieSecure: process.env["COOKIE_SECURE"] === "true",
};