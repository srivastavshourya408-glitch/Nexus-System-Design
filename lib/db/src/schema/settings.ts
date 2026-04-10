import { boolean, doublePrecision, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  llmModel: text("llm_model").notNull().default("gpt-5.2"),
  systemPrompt: text("system_prompt").notNull().default("You are NexusAI, a helpful, intelligent AI assistant. You can help with a wide range of tasks including answering questions, writing, coding, analysis, and creative work. Be concise but thorough. Use markdown formatting when helpful."),
  temperature: doublePrecision("temperature").notNull().default(0.7),
  voiceEnabled: boolean("voice_enabled").notNull().default(true),
  voiceName: text("voice_name").notNull().default("alloy"),
  persona: text("persona").notNull().default("default"),
  theme: text("theme").notNull().default("dark"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
