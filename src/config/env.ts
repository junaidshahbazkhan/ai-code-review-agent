import * as dotenv from "dotenv";
dotenv.config();

// Postgres
export const POSTGRES_USER = process.env.POSTGRES_USER || "postgres";
export const POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD || "postgres";
export const POSTGRES_DB = process.env.POSTGRES_DB || "ai_review";
export const POSTGRES_HOST = process.env.POSTGRES_HOST || "db";
export const POSTGRES_PORT = Number(process.env.POSTGRES_PORT) || 5432;

// pgAdmin (for reference if needed)
export const PGADMIN_EMAIL = process.env.PGADMIN_EMAIL || "admin@admin.com";
export const PGADMIN_PASSWORD = process.env.PGADMIN_PASSWORD || "AdminPass123!";

// GitHub
export const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

// OpenAI
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
