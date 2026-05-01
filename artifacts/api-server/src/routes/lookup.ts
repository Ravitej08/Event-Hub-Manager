import { Router } from "express";
import { db } from "@workspace/db";
import { schoolsTable, categoriesTable } from "@workspace/db";

const router = Router();

router.get("/schools", async (req, res, next) => {
  try {
    const schools = await db
      .select({ id: schoolsTable.id, name: schoolsTable.name })
      .from(schoolsTable)
      .orderBy(schoolsTable.name);
    res.json(schools);
  } catch (error) {
    next(error);
  }
});

router.get("/categories", async (req, res, next) => {
  try {
    const categories = await db
      .select({ id: categoriesTable.id, name: categoriesTable.name })
      .from(categoriesTable)
      .orderBy(categoriesTable.name);
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

export default router;
