import { Router } from "express";
import { getDashboardSummary } from "../controllers/dashboardController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/summary", authMiddleware, getDashboardSummary);

export default router;
