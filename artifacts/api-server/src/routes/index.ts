import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import analyticsRouter from "./analytics";
import eventsRouter from "./events";
import competitionsRouter from "./competitions";
import registerRouter from "./register";
import lookupRouter from "./lookup";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/analytics", analyticsRouter);
router.use("/events", eventsRouter);
router.use("/events/:eventId/competitions", competitionsRouter);
router.use("/register", registerRouter);
router.use(lookupRouter);

export default router;
