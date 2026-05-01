import { Router } from "express";
import { db } from "@workspace/db";
import {
  eventsTable,
  participantsTable,
  eventParticipantsTable,
  schoolsTable,
  categoriesTable,
} from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.post("/:token", async (req, res, next) => {
  try {
    const { token } = req.params;
    const { name, rollNumber, participantType, email, phone, schoolId } = req.body;

    const [event] = await db
      .select({
        id: eventsTable.id,
        name: eventsTable.name,
        status: eventsTable.status,
      })
      .from(eventsTable)
      .where(eq(eventsTable.registrationToken, token));

    if (!event) {
      res.status(404).json({ error: "not_found", message: "Event not found or invalid registration link" });
      return;
    }

    let participantId: number;

    const existing = email
      ? await db.select({ id: participantsTable.id }).from(participantsTable).where(eq(participantsTable.email, email))
      : [];

    if (existing.length > 0) {
      participantId = existing[0].id;

      const alreadyRegistered = await db
        .select({ id: eventParticipantsTable.id })
        .from(eventParticipantsTable)
        .where(
          eq(eventParticipantsTable.eventId, event.id) &&
          eq(eventParticipantsTable.participantId, participantId)
        );

      if (alreadyRegistered.length > 0) {
        res.status(409).json({
          error: "conflict",
          message: "You are already registered for this event",
        });
        return;
      }
    } else {
      const [newParticipant] = await db
        .insert(participantsTable)
        .values({
          name,
          rollNumber: rollNumber ?? null,
          schoolId: schoolId ?? null,
          participantType: participantType ?? "internal",
          email: email ?? null,
          phone: phone ?? null,
        })
        .returning({ id: participantsTable.id });
      participantId = newParticipant.id;
    }

    await db.insert(eventParticipantsTable).values({
      eventId: event.id,
      participantId,
      participationMode: "Solo",
    });

    res.status(201).json({
      success: true,
      participantId,
      eventName: event.name,
      message: `Successfully registered for ${event.name}`,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
