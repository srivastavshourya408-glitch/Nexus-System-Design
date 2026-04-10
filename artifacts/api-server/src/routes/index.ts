import { Router, type IRouter } from "express";
import healthRouter from "./health";
import openaiRouter from "./openai";
import memoriesRouter from "./memories";
import dashboardRouter from "./dashboard";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(openaiRouter);
router.use(memoriesRouter);
router.use(dashboardRouter);
router.use(settingsRouter);

export default router;
