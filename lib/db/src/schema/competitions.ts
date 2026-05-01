import { pgTable, text, serial, integer, timestamp, decimal, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { eventsTable } from "./events";

export const competitionsTable = pgTable("competitions", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").references(() => eventsTable.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  participationMode: varchar("participation_mode", { length: 10 }).default("Solo"),
  maxTeamSize: integer("max_team_size"),
  prize1st: decimal("prize_1st", { precision: 10, scale: 2 }),
  prize2nd: decimal("prize_2nd", { precision: 10, scale: 2 }),
  prize3rd: decimal("prize_3rd", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCompetitionSchema = createInsertSchema(competitionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCompetition = z.infer<typeof insertCompetitionSchema>;
export type Competition = typeof competitionsTable.$inferSelect;
