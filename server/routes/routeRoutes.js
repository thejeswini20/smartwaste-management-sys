import { Router } from "express";
import { getOptimizedRoute } from "../controllers/routeController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", authMiddleware, getOptimizedRoute);

export default router;
