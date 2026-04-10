import { Router, type IRouter } from "express";
import { eq, desc, ilike } from "drizzle-orm";
import { db, memories } from "@workspace/db";
import {
  CreateMemoryBody,
  UpdateMemoryParams,
  UpdateMemoryBody,
  DeleteMemoryParams,
  ListMemoriesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/memories", async (req, res): Promise<void> => {
  const query = ListMemoriesQueryParams.safeParse(req.query);
  const searchTerm = query.success ? query.data.search : undefined;

  let result;
  if (searchTerm) {
    result = await db
      .select()
      .from(memories)
      .where(ilike(memories.content, `%${searchTerm}%`))
      .orderBy(desc(memories.createdAt));
  } else {
    result = await db
      .select()
      .from(memories)
      .orderBy(desc(memories.createdAt));
  }
  res.json(result);
});

router.post("/memories", async (req, res): Promise<void> => {
  const parsed = CreateMemoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [memory] = await db
    .insert(memories)
    .values({
      content: parsed.data.content,
      category: parsed.data.category,
      importance: parsed.data.importance || "medium",
    })
    .returning();
  res.status(201).json(memory);
});

router.patch("/memories/:id", async (req, res): Promise<void> => {
  const params = UpdateMemoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateMemoryBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [memory] = await db
    .update(memories)
    .set(body.data)
    .where(eq(memories.id, params.data.id))
    .returning();
  if (!memory) {
    res.status(404).json({ error: "Memory not found" });
    return;
  }
  res.json(memory);
});

router.delete("/memories/:id", async (req, res): Promise<void> => {
  const params = DeleteMemoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [memory] = await db
    .delete(memories)
    .where(eq(memories.id, params.data.id))
    .returning();
  if (!memory) {
    res.status(404).json({ error: "Memory not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/memories/clear", async (_req, res): Promise<void> => {
  await db.delete(memories);
  res.sendStatus(204);
});

export default router;
