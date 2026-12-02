import express from "express";

import authMiddleware from "../middleware/auth.middleware";
import {
  sendMessage,
  getChatHistory,
  clearChatHistory,
} from "../controllers/chat.controller";

const router = express.Router();

router.use(authMiddleware);

router.post("/message", sendMessage);
router.get("/:analysisId", getChatHistory);
router.delete("/:analysisId", clearChatHistory);

export default router;
