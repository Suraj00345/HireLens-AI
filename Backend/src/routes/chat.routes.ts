import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { aiLimiter } from "../middleware/rateLimit.middleware.js";
import {
  sendMessage,
  getChatHistory,
  clearChatHistory,
} from "../controllers/chat.controller.js";

const router = express.Router();

router.use(authMiddleware);
//post message
router.post("/message", aiLimiter, sendMessage);
//get chat history
router.get("/:analysisId", getChatHistory);
//clear chat
router.delete("/:analysisId", clearChatHistory);

export default router;
