import Fastify, { type FastifyInstance } from "fastify";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { tasks, type TaskRow } from "./db/schema.js";
import type { Db } from "./db/index.js";

const createTaskBody = z.object({
  title: z
    .string({ required_error: "title is required", invalid_type_error: "title must be a string" })
    .trim()
    .min(1, "title must not be empty")
    .max(200, "title must be at most 200 characters"),
});

function toTask(row: TaskRow) {
  return {
    id: row.id,
    title: row.title,
    done: row.done,
    createdAt: row.createdAt.toISOString(),
  };
}

export function buildApp(db: Db): FastifyInstance {
  const app = Fastify({ logger: false });

  app.setErrorHandler((err: Error & { statusCode?: number }, _req, reply) => {
    const status = err.statusCode && err.statusCode >= 400 && err.statusCode < 500 ? err.statusCode : 500;
    if (status >= 500) {
      return reply.status(500).send({ error: "internal server error" });
    }
    return reply.status(status).send({ error: err.message });
  });

  app.get("/tasks", async () => {
    const rows = await db.select().from(tasks).orderBy(asc(tasks.id));
    return { tasks: rows.map(toTask) };
  });

  app.post("/tasks", async (req, reply) => {
    const parsed = createTaskBody.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "invalid request body";
      return reply.status(400).send({ error: message });
    }
    const [row] = await db.insert(tasks).values({ title: parsed.data.title }).returning();
    if (!row) {
      return reply.status(500).send({ error: "internal server error" });
    }
    return reply.status(201).send(toTask(row));
  });

  return app;
}
