import { fileURLToPath } from "node:url";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDb } from "../src/db/index.js";
import { tasks } from "../src/db/schema.js";

const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url));

async function main() {
  const { db, client } = createDb();
  try {
    await db.execute(sql`drop schema if exists drizzle cascade`);
    await db.execute(sql`drop schema if exists public cascade`);
    await db.execute(sql`create schema public`);
    await migrate(db, { migrationsFolder });
    await db.insert(tasks).values([{ title: "Buy milk" }, { title: "Write the README" }]);
    console.log("Database reset: schema migrated and 2 tasks seeded.");
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.error(`db:reset failed (${reason}). Is the database up? Try \`pnpm db:up\`.`);
    process.exitCode = 1;
  } finally {
    await client.end({ timeout: 5 });
  }
}

void main();
