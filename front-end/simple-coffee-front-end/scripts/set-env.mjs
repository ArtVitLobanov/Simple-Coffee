import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const envFile = resolve(process.cwd(), ".env");
if (existsSync(envFile) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envFile);
}

const apiUrl =
  process.env.NG_APP_API_URL ||
  process.env.API_URL ||
  "https://simple-coffee-backend.onrender.com/api";

const outDir = resolve(process.cwd(), "src/environments");
mkdirSync(outDir, { recursive: true });

const content = `export const environment = {
  production: true,
  apiUrl: ${JSON.stringify(apiUrl)}
};
`;

writeFileSync(resolve(outDir, "environment.prod.ts"), content, "utf8");