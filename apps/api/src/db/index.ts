import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

export type Db = PostgresJsDatabase<typeof schema>;

export const DEFAULT_DATABASE_URL = "postgres://todo:todo@localhost:5432/todo";

export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
}

export function createDb(url: string = getDatabaseUrl()) {
  const client = postgres(url, { connect_timeout: 5, max: 5, onnotice: () => {} });
  const db: Db = drizzle(client, { schema });
  return { db, client };
}

export { schema };
