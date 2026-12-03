import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import { aiLimiter } from "../middleware/rateLimit.middleware";
import {
  sendMessage,
  getChatHistory,
  clearChatHistory,
} from "../controllers/chat.controller";

const router = express.Router();

router.use(authMiddleware);
//post message
router.post("/message", aiLimiter, sendMessage);
//get chat history
router.get("/:analysisId", getChatHistory);
//clear chat
router.delete("/:analysisId", clearChatHistory);

export default router;
