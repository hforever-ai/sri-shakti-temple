import { Pool, type PoolClient, type QueryResultRow } from "pg";
import appConfig from "@config/app_config.json";
import { DatabaseError } from "@/lib/errors";
import { logger } from "@/lib/logger";

declare global {
  // eslint-disable-next-line no-var
  var __sstPgPool: Pool | undefined;
}

function resolveDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new DatabaseError("DATABASE_URL environment variable is missing; failing closed.");
  }
  return url;
}

export function getPool(): Pool {
  if (!globalThis.__sstPgPool) {
    const connectionString = resolveDatabaseUrl();
    globalThis.__sstPgPool = new Pool({
      connectionString,
      max: appConfig.defaultPoolMax,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    globalThis.__sstPgPool.on("error", (err) => {
      logger.error("pg_pool_unexpected_error", { message: err.message });
    });
  }
  return globalThis.__sstPgPool;
}

export async function queryRows<T extends QueryResultRow>(
  sql: string,
  params: readonly unknown[] = []
): Promise<T[]> {
  try {
    const res = await getPool().query<T>(sql, [...params]);
    return res.rows;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error("pg_query_failed", { message: msg });
    throw new DatabaseError(`Database query failed: ${msg}`);
  }
}

export async function queryOne<T extends QueryResultRow>(
  sql: string,
  params: readonly unknown[] = []
): Promise<T | null> {
  const rows = await queryRows<T>(sql, params);
  return rows[0] ?? null;
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function pingDatabase(): Promise<boolean> {
  const row = await queryOne<{ ok: number }>("SELECT 1 AS ok");
  return row?.ok === 1;
}
