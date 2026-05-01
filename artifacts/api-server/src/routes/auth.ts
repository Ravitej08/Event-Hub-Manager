import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, rolesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/login", async (req, res, next) => {
  try {
    const { role, id, password } = req.body;

    const DEMO_CREDENTIALS: Record<string, { id: string; password: string; role: string }> = {
      admin: { id: "ad123", password: "ad123", role: "admin" },
      coordinator: { id: "coord123", password: "coord123", role: "coordinator" },
      student: { id: "cu123", password: "cu123", role: "student" },
    };

    const cred = DEMO_CREDENTIALS[role];
    if (!cred || id !== cred.id || password !== cred.password) {
      res.status(401).json({ error: "unauthorized", message: "Invalid credentials" });
      return;
    }

    const roleName = role === "coordinator" ? "Coordinator" : role === "admin" ? "Admin" : "Student";
    const [dbUser] = await db
      .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email })
      .from(usersTable)
      .innerJoin(rolesTable, eq(usersTable.roleId, rolesTable.id))
      .where(eq(rolesTable.name, roleName))
      .limit(1);

    res.json({
      success: true,
      role,
      user: dbUser ?? { id: 0, name: roleName, email: "" },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
