import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, settings } from "@workspace/db";
import {
  UpdateSettingsBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getOrCreateSettings() {
  let [s] = await db.select().from(settings).limit(1);
  if (!s) {
    [s] = await db.insert(settings).values({}).returning();
  }
  return s!;
}

router.get("/settings", async (_req, res): Promise<void> => {
  const s = await getOrCreateSettings();
  res.json(s);
});

router.put("/settings", async (req, res): Promise<void> => {
  const body = UpdateSettingsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const existing = await getOrCreateSettings();
  const [updated] = await db
    .update(settings)
    .set(body.data)
    .where(eq(settings.id, existing.id))
    .returning();
  res.json(updated);
});

export default router;
