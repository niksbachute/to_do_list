import { sql } from "drizzle-orm";
import { buildApp } from "./app.js";
import { createDb, getDatabaseUrl } from "./db/index.js";

async function main() {
  const { db, client } = createDb();

  try {
    await db.execute(sql`select 1`);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    const target = getDatabaseUrl().replace(/\/\/[^@]*@/, "//");
    console.error(
      `Cannot connect to the database at ${target} (${reason}). ` +
        "Start it with `pnpm db:up`, then run `pnpm db:reset`.",
    );
    await client.end({ timeout: 1 }).catch(() => undefined);
    process.exit(1);
  }

  const app = buildApp(db);
  const port = Number(process.env.PORT ?? 3000);
  await app.listen({ port, host: "0.0.0.0" });
  console.log(`API listening on http://localhost:${port}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
