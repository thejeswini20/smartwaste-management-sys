import { Router } from "express";
import { getBins, updateBin } from "../controllers/binController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", authMiddleware, getBins);
router.post("/update", authMiddleware, updateBin);

export default router;
