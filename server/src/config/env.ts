import dotenv from "dotenv";

dotenv.config();

export interface ServerConfig {
  nodeEnv: string;
  port: number;
  corsOrigin: string;
}

function parsePort(rawPort: string | undefined): number {
  if (!rawPort) {
    return 4000;
  }
  const parsed = Number(rawPort);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Некоректне значення PORT у змінних середовища: "${rawPort}"`);
  }
  return parsed;
}

export const envConfig: ServerConfig = {
  nodeEnv: process.env.NODE_ENV?.trim() || "development",
  port: parsePort(process.env.PORT),
  corsOrigin: process.env.CORS_ORIGIN?.trim() || "http://localhost:5173",
};