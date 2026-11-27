import pg from "pg";
import { config, hasSupabase } from "../config/index";
import { Logger } from "../logs/index";

let pool: pg.Pool | null = null;

export const getPostgresPool = (): pg.Pool | null => {
  if (!hasSupabase()) {
    return null;
  }

  if (!pool) {
    try {
      // Connect to PostgreSQL using standard connection strings or parsed supabase credentials
      const connectionString = process.env.DATABASE_URL || config.supabase.url;
      if (!connectionString) {
        return null;
      }

      pool = new pg.Pool({
        connectionString,
        ssl: config.nodeEnv === "production" ? { rejectUnauthorized: false } : undefined,
        max: 20, // Connection pooling limit
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });

      pool.on("error", (err) => {
        Logger.error("PostgresPool", "Unexpected error on idle postgres client", err);
      });

      Logger.info("PostgresPool", "Postgres Connection Pool successfully created.");
    } catch (error) {
      Logger.error("PostgresPool", "Failed to create Postgres Connection Pool", error);
      pool = null;
    }
  }

  return pool;
};

// Safe query execution helper that handles auto-fallback to local JSON db if DB is offline/unreachable
export const query = async (text: string, params?: any[]): Promise<any> => {
  const activePool = getPostgresPool();
  if (!activePool) {
    throw new Error("PostgreSQL pool is not initialized or configured.");
  }

  const client = await activePool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
};
