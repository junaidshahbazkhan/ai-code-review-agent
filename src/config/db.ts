import { Pool } from "pg";
import {
  POSTGRES_USER,
  POSTGRES_PASSWORD,
  POSTGRES_DB,
  POSTGRES_HOST,
  POSTGRES_PORT,
} from "./env";

// Create a Postgres connection pool
export const pool = new Pool({
  user: POSTGRES_USER,
  host: POSTGRES_HOST,
  database: POSTGRES_DB,
  password: POSTGRES_PASSWORD,
  port: POSTGRES_PORT,
});

// Test the connection
export const testDbConnection = async () => {
  try {
    const client = await pool.connect();
    console.log("✅ Postgres connected successfully");
    client.release();
  } catch (err) {
    console.error("❌ Error connecting to Postgres:", err);
    process.exit(1); // Stop container if DB is unreachable
  }
};
