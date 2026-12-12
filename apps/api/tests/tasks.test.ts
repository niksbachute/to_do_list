import { fileURLToPath } from "node:url";
import type { FastifyInstance } from "fastify";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { createDb } from "../src/db/index.js";

const { db, client } = createDb();
let app: FastifyInstance;

beforeAll(async () => {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)) });
  app = buildApp(db);
  await app.ready();
});

beforeEach(async () => {
  await db.execute(sql`truncate table tasks restart identity`);
});

afterAll(async () => {
  await app.close();
  await client.end({ timeout: 5 });
});

describe("GET /tasks", () => {
  it("returns an empty list when there are no tasks", async () => {
    const res = await app.inject({ method: "GET", url: "/tasks" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ tasks: [] });
  });
});

describe("POST /tasks", () => {
  it("creates a task and lists it", async () => {
    const res = await app.inject({ method: "POST", url: "/tasks", payload: { title: "Buy milk" } });
    expect(res.statusCode).toBe(201);
    const created = res.json();
    expect(created).toMatchObject({ title: "Buy milk", done: false });
    expect(typeof created.id).toBe("number");
    expect(Number.isNaN(Date.parse(created.createdAt))).toBe(false);

    const list = await app.inject({ method: "GET", url: "/tasks" });
    expect(list.json().tasks).toEqual([created]);
  });

  it("rejects a blank title with 400", async () => {
    for (const title of ["", "   "]) {
      const res = await app.inject({ method: "POST", url: "/tasks", payload: { title } });
      expect(res.statusCode).toBe(400);
      expect(typeof res.json().error).toBe("string");
    }
    const list = await app.inject({ method: "GET", url: "/tasks" });
    expect(list.json()).toEqual({ tasks: [] });
  });

  it("rejects a title longer than 200 characters with 400", async () => {
    const res = await app.inject({ method: "POST", url: "/tasks", payload: { title: "x".repeat(201) } });
    expect(res.statusCode).toBe(400);
    expect(typeof res.json().error).toBe("string");
  });

  it("accepts a title of exactly 200 characters", async () => {
    const res = await app.inject({ method: "POST", url: "/tasks", payload: { title: "x".repeat(200) } });
    expect(res.statusCode).toBe(201);
  });

  it("rejects a missing body or non-string title with 400", async () => {
    const missing = await app.inject({ method: "POST", url: "/tasks" });
    expect(missing.statusCode).toBe(400);
    const wrongType = await app.inject({ method: "POST", url: "/tasks", payload: { title: 5 } });
    expect(wrongType.statusCode).toBe(400);
    expect(typeof wrongType.json().error).toBe("string");
  });
});
