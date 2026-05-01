import { Router } from "express";
import { db } from "@workspace/db";
import {
  eventsTable,
  participantsTable,
  eventParticipantsTable,
  eventResultsTable,
  schoolsTable,
  categoriesTable,
  usersTable,
  rolesTable,
} from "@workspace/db";
import { eq, sql, count, gte, lt } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [
      totalEventsResult,
      totalParticipantsResult,
      internalParticipantsResult,
      externalParticipantsResult,
      activeCoordinatorsResult,
      completedEventsResult,
      upcomingEventsResult,
      eventsPerSchoolResult,
      eventsPerCategoryResult,
      participantSplitResult,
      monthlyTrendsResult,
      leaderboardResult,
      recentEventsResult,
    ] = await Promise.all([
      db.select({ count: count() }).from(eventsTable),
      db.select({ count: count() }).from(participantsTable),
      db.select({ count: count() }).from(participantsTable).where(eq(participantsTable.participantType, "internal")),
      db.select({ count: count() }).from(participantsTable).where(eq(participantsTable.participantType, "external")),
      db
        .select({ count: count() })
        .from(usersTable)
        .innerJoin(rolesTable, eq(usersTable.roleId, rolesTable.id))
        .where(eq(rolesTable.name, "Coordinator")),
      db.select({ count: count() }).from(eventsTable).where(eq(eventsTable.status, "Completed")),
      db
        .select({ count: count() })
        .from(eventsTable)
        .where(sql`${eventsTable.eventDate} >= ${today}`),
      db
        .select({
          name: sql<string>`COALESCE(${schoolsTable.name}, 'School Wide')`,
          count: count(),
        })
        .from(eventsTable)
        .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
        .groupBy(schoolsTable.name)
        .orderBy(sql`count DESC`),
      db
        .select({
          name: categoriesTable.name,
          count: count(),
        })
        .from(eventsTable)
        .innerJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
        .groupBy(categoriesTable.name)
        .orderBy(sql`count DESC`),
      db
        .select({
          name: sql<string>`INITCAP(${participantsTable.participantType})`,
          value: count(),
        })
        .from(participantsTable)
        .groupBy(participantsTable.participantType),
      db
        .select({
          month: sql<string>`TO_CHAR(DATE_TRUNC('month', ${eventsTable.eventDate}::date), 'Mon YYYY')`,
          events: count(),
        })
        .from(eventsTable)
        .groupBy(sql`DATE_TRUNC('month', ${eventsTable.eventDate}::date)`)
        .orderBy(sql`DATE_TRUNC('month', ${eventsTable.eventDate}::date)`),
      db
        .select({
          rank: sql<number>`ROW_NUMBER() OVER (ORDER BY ${eventResultsTable.score} DESC NULLS LAST)`,
          name: participantsTable.name,
          event: eventsTable.name,
          type: sql<string>`'Solo'`,
          score: eventResultsTable.score,
          prize: eventResultsTable.prizeAmount,
        })
        .from(eventResultsTable)
        .innerJoin(eventsTable, eq(eventResultsTable.eventId, eventsTable.id))
        .innerJoin(participantsTable, eq(eventResultsTable.participantId, participantsTable.id))
        .orderBy(sql`${eventResultsTable.score} DESC NULLS LAST`)
        .limit(10),
      db
        .select({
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
        })
        .from(eventsTable)
        .leftJoin(schoolsTable, eq(eventsTable.schoolId, schoolsTable.id))
        .leftJoin(categoriesTable, eq(eventsTable.categoryId, categoriesTable.id))
        .orderBy(sql`${eventsTable.eventDate} DESC`)
        .limit(8),
    ]);

    res.json({
      metrics: {
        totalEvents: totalEventsResult[0]?.count ?? 0,
        totalParticipants: totalParticipantsResult[0]?.count ?? 0,
        internalParticipants: internalParticipantsResult[0]?.count ?? 0,
        externalParticipants: externalParticipantsResult[0]?.count ?? 0,
        activeCoordinators: activeCoordinatorsResult[0]?.count ?? 0,
        completedEvents: completedEventsResult[0]?.count ?? 0,
        upcomingEvents: upcomingEventsResult[0]?.count ?? 0,
      },
      eventsPerSchool: eventsPerSchoolResult,
      eventsPerCategory: eventsPerCategoryResult,
      participantSplit: participantSplitResult,
      monthlyTrends: monthlyTrendsResult.map((r) => ({
        month: r.month,
        events: Number(r.events),
      })),
      leaderboard: leaderboardResult.map((r) => ({
        rank: Number(r.rank),
        name: r.name ?? "Unknown",
        event: r.event ?? "Unknown",
        type: r.type,
        score: Number(r.score ?? 0),
        prize: Number(r.prize ?? 0),
      })),
      recentEvents: recentEventsResult,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
