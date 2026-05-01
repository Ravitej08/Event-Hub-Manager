import { pgTable, serial, integer, timestamp, varchar, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { eventsTable } from "./events";
import { participantsTable } from "./participants";
import { competitionsTable } from "./competitions";

export const eventParticipantsTable = pgTable("event_participants", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").references(() => eventsTable.id, { onDelete: "cascade" }).notNull(),
  participantId: integer("participant_id").references(() => participantsTable.id).notNull(),
  competitionId: integer("competition_id").references(() => competitionsTable.id),
  participationMode: varchar("participation_mode", { length: 10 }).default("Solo"),
  registeredAt: timestamp("registered_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  uniqueParticipant: unique().on(table.eventId, table.participantId),
}));

export const insertEventParticipantSchema = createInsertSchema(eventParticipantsTable).omit({ id: true, registeredAt: true });
export type InsertEventParticipant = z.infer<typeof insertEventParticipantSchema>;
export type EventParticipant = typeof eventParticipantsTable.$inferSelect;
