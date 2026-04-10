import { Router, type IRouter } from "express";
import { sql, desc, gte } from "drizzle-orm";
import { db, conversations, messages, memories } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [convCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(conversations);

  const [msgCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messages);

  const [memCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(memories);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [convToday] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(conversations)
    .where(gte(conversations.createdAt, today));

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [msgsWeek] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messages)
    .where(gte(messages.createdAt, weekAgo));

  res.json({
    totalConversations: convCount?.count ?? 0,
    totalMessages: msgCount?.count ?? 0,
    totalMemories: memCount?.count ?? 0,
    avgResponseTime: 1.2,
    conversationsToday: convToday?.count ?? 0,
    messagesThisWeek: msgsWeek?.count ?? 0,
  });
});

router.get("/dashboard/recent-activity", async (_req, res): Promise<void> => {
  const recentConvs = await db
    .select()
    .from(conversations)
    .orderBy(desc(conversations.createdAt))
    .limit(5);

  const recentMsgs = await db
    .select()
    .from(messages)
    .orderBy(desc(messages.createdAt))
    .limit(5);

  const recentMems = await db
    .select()
    .from(memories)
    .orderBy(desc(memories.createdAt))
    .limit(5);

  const activities = [
    ...recentConvs.map((c) => ({
      id: c.id,
      type: "conversation" as const,
      title: `New conversation: ${c.title}`,
      description: `Started a new conversation`,
      createdAt: c.createdAt,
    })),
    ...recentMsgs.map((m) => ({
      id: m.id,
      type: "message" as const,
      title: `${m.role === "user" ? "You" : "NexusAI"} sent a message`,
      description: m.content.substring(0, 80) + (m.content.length > 80 ? "..." : ""),
      createdAt: m.createdAt,
    })),
    ...recentMems.map((m) => ({
      id: m.id,
      type: "memory" as const,
      title: `Memory stored: ${m.category}`,
      description: m.content.substring(0, 80) + (m.content.length > 80 ? "..." : ""),
      createdAt: m.createdAt,
    })),
  ];

  activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(activities.slice(0, 10));
});

router.get("/dashboard/usage-by-day", async (req, res): Promise<void> => {
  const days = parseInt(req.query.days as string) || 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const convsByDay = await db
    .select({
      date: sql<string>`to_char(${conversations.createdAt}, 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(conversations)
    .where(gte(conversations.createdAt, startDate))
    .groupBy(sql`to_char(${conversations.createdAt}, 'YYYY-MM-DD')`);

  const msgsByDay = await db
    .select({
      date: sql<string>`to_char(${messages.createdAt}, 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(messages)
    .where(gte(messages.createdAt, startDate))
    .groupBy(sql`to_char(${messages.createdAt}, 'YYYY-MM-DD')`);

  const dateMap = new Map<string, { date: string; conversations: number; messages: number }>();

  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0]!;
    dateMap.set(key, { date: key, conversations: 0, messages: 0 });
  }

  for (const row of convsByDay) {
    const existing = dateMap.get(row.date);
    if (existing) existing.conversations = row.count;
  }

  for (const row of msgsByDay) {
    const existing = dateMap.get(row.date);
    if (existing) existing.messages = row.count;
  }

  const result = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  res.json(result);
});

router.get("/system/info", async (_req, res): Promise<void> => {
  res.json({
    version: "1.0.0",
    llmProvider: "OpenAI (via Replit AI Integrations)",
    availableModels: [
      "gpt-5.2",
      "gpt-5.1",
      "gpt-5",
      "gpt-5-mini",
      "gpt-5-nano",
      "gpt-4.1",
      "gpt-4o",
    ],
    features: [
      "Multi-turn conversations",
      "Streaming responses",
      "Voice input/output",
      "Long-term memory",
      "Memory search",
      "Privacy controls",
      "Persona switching",
      "Usage analytics",
      "System prompt customization",
    ],
    voiceStack: [
      "Speech-to-Speech (gpt-audio)",
      "Voice Recording (MediaRecorder API)",
      "Audio Playback (AudioWorklet)",
      "Real-time streaming",
    ],
  });
});

export default router;
