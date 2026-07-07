import { Router } from "express";
import { chat } from "../controllers/chatController.js";

const router = Router();

// Chat endpoint (kept simple and public for demo/testing).
router.post("/", chat);

export default router;

