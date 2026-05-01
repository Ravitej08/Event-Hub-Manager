import { Router } from "express";
import { db } from "@workspace/db";
import {
  eventsTable,
  schoolsTable,
  categoriesTable,
  competitionsTable,
  eventParticipantsTable,
  participantsTable,
  eventResultsTable,
} from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { randomUUID } from "crypto";

const router = Router();

const eventSelect = {
  id: eventsTable.id,
  code: eventsTable.code,
  name: eventsTable.name,
  festName: eventsTable.festName,
  schoolId: eventsTable.schoolId,
  schoolName: schoolsTable.name,
  categoryId: eventsTable.categoryId,
  categoryName: categoriesTable.name,
  eventDate: eventsTable.eventDate,
  venue: eventsTable.venue,
  isCompetition: eventsTable.isCompetition,
  status: eventsTable.status,
  registrationToken: eventsTable.registrationToken,
  createdAt: eventsTable.createdAt,
  participantCount: sql<number>`(SELECT COUNT(*) FROM ${eventParticipantsTable} ep WHERE ep.event_id = ${eventsTable.id})`,
};

router.get("/", async (req, res, next) => {
  try {
    const { status, school_id } = req.query;
    const conditions = [];

    if (status) conditions.push(eq(eventsTable.status, status as string));
    if (school_id) conditions.push(eq(eventsTable.schoolId, Number(school_id)));

    const events = await db
      .select(eventSelect)
      .from(eventsTable)
      .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
      .leftJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(sql`${eventsTable.eventDate} DESC`);

    res.json(events);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const {
      name,
      festName,
      schoolId,
      categoryId,
      eventDate,
      venue,
      isCompetition,
      description,
      registrationDeadline,
      competitions: competitionList = [],
    } = req.body;

    const token = randomUUID();
    const eventCode = `EVT-${Date.now().toString().slice(-6)}`;

    const [newEvent] = await db
      .insert(eventsTable)
      .values({
        code: eventCode,
        name,
        festName,
        schoolId: schoolId ?? null,
        categoryId: categoryId ?? null,
        eventDate,
        venue,
        isCompetition: Boolean(isCompetition),
        description,
        registrationToken: token,
        status: "Published",
        registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
      })
      .returning();

    if (competitionList.length > 0) {
      await db.insert(competitionsTable).values(
        competitionList.map((c: Record<string, unknown>) => ({
          eventId: newEvent.id,
          name: c.name as string,
          participationMode: (c.participationMode as string) ?? "Solo",
          maxTeamSize: c.maxTeamSize ? Number(c.maxTeamSize) : null,
          prize1st: c.prize1st ? String(c.prize1st) : null,
          prize2nd: c.prize2nd ? String(c.prize2nd) : null,
          prize3rd: c.prize3rd ? String(c.prize3rd) : null,
        }))
      );
    }

    const [eventWithDetails] = await db
      .select(eventSelect)
      .from(eventsTable)
      .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
      .leftJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
      .where(eq(eventsTable.id, newEvent.id));

    res.status(201).json(eventWithDetails);
  } catch (error) {
    next(error);
  }
});

router.get("/token/:token", async (req, res, next) => {
  try {
    const { token } = req.params;

    const [event] = await db
      .select(eventSelect)
      .from(eventsTable)
      .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
      .leftJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
      .where(eq(eventsTable.registrationToken, token));

    if (!event) {
      res.status(404).json({ error: "not_found", message: "Event not found" });
      return;
    }

    const competitions = await db
      .select()
      .from(competitionsTable)
      .where(eq(competitionsTable.eventId, event.id));

    res.json({ ...event, competitions });
  } catch (error) {
    next(error);
  }
});

router.get("/:eventId", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);

    const [event] = await db
      .select(eventSelect)
      .from(eventsTable)
      .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
      .leftJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
      .where(eq(eventsTable.id, eventId));

    if (!event) {
      res.status(404).json({ error: "not_found", message: "Event not found" });
      return;
    }

    const [competitions, participants] = await Promise.all([
      db.select().from(competitionsTable).where(eq(competitionsTable.eventId, eventId)),
      db
        .select({
          id: eventParticipantsTable.id,
          participantId: participantsTable.id,
          name: participantsTable.name,
          rollNumber: participantsTable.rollNumber,
          schoolName: schoolsTable.name,
          participantType: participantsTable.participantType,
          email: participantsTable.email,
          phone: participantsTable.phone,
          registeredAt: eventParticipantsTable.registeredAt,
        })
        .from(eventParticipantsTable)
        .innerJoin(participantsTable, eq(eventParticipantsTable.participantId, participantsTable.id))
        .leftJoin(schoolsTable, eq(participantsTable.schoolId, schoolsTable.id))
        .where(eq(eventParticipantsTable.eventId, eventId))
        .orderBy(sql`${eventParticipantsTable.registeredAt} DESC`),
    ]);

    res.json({ ...event, competitions, participants });
  } catch (error) {
    next(error);
  }
});

router.patch("/:eventId", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    const { name, festName, schoolId, categoryId, eventDate, venue, isCompetition, status, description } = req.body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (festName !== undefined) updateData.festName = festName;
    if (schoolId !== undefined) updateData.schoolId = schoolId;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (eventDate !== undefined) updateData.eventDate = eventDate;
    if (venue !== undefined) updateData.venue = venue;
    if (isCompetition !== undefined) updateData.isCompetition = isCompetition;
    if (status !== undefined) updateData.status = status;
    if (description !== undefined) updateData.description = description;

    const [updated] = await db
      .update(eventsTable)
      .set(updateData)
      .where(eq(eventsTable.id, eventId))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "not_found", message: "Event not found" });
      return;
    }

    const [eventWithDetails] = await db
      .select(eventSelect)
      .from(eventsTable)
      .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
      .leftJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
      .where(eq(eventsTable.id, eventId));

    res.json(eventWithDetails);
  } catch (error) {
    next(error);
  }
});

router.get("/:eventId/participants", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);

    const participants = await db
      .select({
        id: eventParticipantsTable.id,
        participantId: participantsTable.id,
        name: participantsTable.name,
        rollNumber: participantsTable.rollNumber,
        schoolName: schoolsTable.name,
        participantType: participantsTable.participantType,
        email: participantsTable.email,
        phone: participantsTable.phone,
        registeredAt: eventParticipantsTable.registeredAt,
      })
      .from(eventParticipantsTable)
      .innerJoin(participantsTable, eq(eventParticipantsTable.participantId, participantsTable.id))
      .leftJoin(schoolsTable, eq(participantsTable.schoolId, schoolsTable.id))
      .where(eq(eventParticipantsTable.eventId, eventId))
      .orderBy(sql`${eventParticipantsTable.registeredAt} DESC`);

    res.json(participants);
  } catch (error) {
    next(error);
  }
});

router.get("/:eventId/results", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);

    const results = await db
      .select({
        id: eventResultsTable.id,
        eventId: eventResultsTable.eventId,
        participantId: eventResultsTable.participantId,
        participantName: participantsTable.name,
        position: eventResultsTable.position,
        score: eventResultsTable.score,
        prizeAmount: eventResultsTable.prizeAmount,
        resultStatus: eventResultsTable.resultStatus,
      })
      .from(eventResultsTable)
      .leftJoin(participantsTable, eq(eventResultsTable.participantId, participantsTable.id))
      .where(eq(eventResultsTable.eventId, eventId))
      .orderBy(sql`${eventResultsTable.score} DESC NULLS LAST`);

    res.json(results);
  } catch (error) {
    next(error);
  }
});

router.post("/:eventId/results", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    const { participantId, teamId, position, score, prizeAmount } = req.body;

    const [result] = await db
      .insert(eventResultsTable)
      .values({
        eventId,
        participantId: participantId ?? null,
        position,
        score: score ? String(score) : null,
        prizeAmount: prizeAmount ? String(prizeAmount) : null,
        resultStatus: "Published",
      })
      .returning();

    const [resultWithDetails] = await db
      .select({
        id: eventResultsTable.id,
        eventId: eventResultsTable.eventId,
        participantId: eventResultsTable.participantId,
        participantName: participantsTable.name,
        position: eventResultsTable.position,
        score: eventResultsTable.score,
        prizeAmount: eventResultsTable.prizeAmount,
        resultStatus: eventResultsTable.resultStatus,
      })
      .from(eventResultsTable)
      .leftJoin(participantsTable, eq(eventResultsTable.participantId, participantsTable.id))
      .where(eq(eventResultsTable.id, result.id));

    res.status(201).json(resultWithDetails);
  } catch (error) {
    next(error);
  }
});

export default router;
