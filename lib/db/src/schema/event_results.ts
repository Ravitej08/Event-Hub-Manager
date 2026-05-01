import { pgTable, serial, integer, timestamp, varchar, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { eventsTable } from "./events";
import { participantsTable } from "./participants";
import { usersTable } from "./users";
import { competitionsTable } from "./competitions";

export const eventResultsTable = pgTable("event_results", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").references(() => eventsTable.id, { onDelete: "cascade" }).notNull(),
  competitionId: integer("competition_id").references(() => competitionsTable.id),
  participantId: integer("participant_id").references(() => participantsTable.id),
  position: varchar("position", { length: 20 }).notNull(),
  score: decimal("score", { precision: 10, scale: 2 }),
  prizeAmount: decimal("prize_amount", { precision: 10, scale: 2 }),
  resultStatus: varchar("result_status", { length: 20 }).notNull().default("Draft"),
  enteredBy: integer("entered_by").references(() => usersTable.id),
  enteredAt: timestamp("entered_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEventResultSchema = createInsertSchema(eventResultsTable).omit({ id: true, enteredAt: true });
export type InsertEventResult = z.infer<typeof insertEventResultSchema>;
export type EventResult = typeof eventResultsTable.$inferSelect;
