import { Router } from "express";
import { db } from "@workspace/db";
import { competitionsTable, eventParticipantsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);

    const competitions = await db
      .select({
        id: competitionsTable.id,
        eventId: competitionsTable.eventId,
        name: competitionsTable.name,
        participationMode: competitionsTable.participationMode,
        maxTeamSize: competitionsTable.maxTeamSize,
        prize1st: competitionsTable.prize1st,
        prize2nd: competitionsTable.prize2nd,
        prize3rd: competitionsTable.prize3rd,
        participantCount: sql<number>`(SELECT COUNT(*) FROM ${eventParticipantsTable} ep WHERE ep.event_id = ${eventId} AND ep.competition_id = ${competitionsTable.id})`,
      })
      .from(competitionsTable)
      .where(eq(competitionsTable.eventId, eventId));

    res.json(competitions);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    const { name, participationMode, maxTeamSize, prize1st, prize2nd, prize3rd } = req.body;

    const [competition] = await db
      .insert(competitionsTable)
      .values({
        eventId,
        name,
        participationMode: participationMode ?? "Solo",
        maxTeamSize: maxTeamSize ? Number(maxTeamSize) : null,
        prize1st: prize1st ? String(prize1st) : null,
        prize2nd: prize2nd ? String(prize2nd) : null,
        prize3rd: prize3rd ? String(prize3rd) : null,
      })
      .returning();

    res.status(201).json(competition);
  } catch (error) {
    next(error);
  }
});

router.patch("/:competitionId", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    const competitionId = Number(req.params.competitionId);
    const { name, participationMode, maxTeamSize, prize1st, prize2nd, prize3rd } = req.body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (participationMode !== undefined) updateData.participationMode = participationMode;
    if (maxTeamSize !== undefined) updateData.maxTeamSize = maxTeamSize;
    if (prize1st !== undefined) updateData.prize1st = String(prize1st);
    if (prize2nd !== undefined) updateData.prize2nd = String(prize2nd);
    if (prize3rd !== undefined) updateData.prize3rd = String(prize3rd);

    const [updated] = await db
      .update(competitionsTable)
      .set(updateData)
      .where(and(eq(competitionsTable.id, competitionId), eq(competitionsTable.eventId, eventId)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "not_found", message: "Competition not found" });
      return;
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete("/:competitionId", async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    const competitionId = Number(req.params.competitionId);

    await db
      .delete(competitionsTable)
      .where(and(eq(competitionsTable.id, competitionId), eq(competitionsTable.eventId, eventId)));

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
