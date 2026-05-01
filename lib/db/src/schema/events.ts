import { pgTable, text, serial, integer, boolean, timestamp, date, varchar, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { schoolsTable } from "./schools";
import { categoriesTable } from "./categories";
import { usersTable } from "./users";

export const eventsTable = pgTable("portal_events", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 30 }).unique(),
  name: text("name").notNull(),
  festName: text("fest_name"),
  schoolId: integer("school_id").references(() => schoolsTable.id),
  categoryId: integer("category_id").references(() => categoriesTable.id),
  eventDate: date("event_date").notNull(),
  venue: text("venue"),
  description: text("description"),
  isCompetition: boolean("is_competition").notNull().default(true),
  status: text("status").notNull().default("Draft"),
  registrationToken: varchar("registration_token", { length: 100 }).unique(),
  registrationDeadline: timestamp("registration_deadline", { withTimezone: true }),
  prize1st: decimal("prize_1st", { precision: 10, scale: 2 }),
  prize2nd: decimal("prize_2nd", { precision: 10, scale: 2 }),
  prize3rd: decimal("prize_3rd", { precision: 10, scale: 2 }),
  createdBy: integer("created_by").references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEventSchema = createInsertSchema(eventsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof eventsTable.$inferSelect;
