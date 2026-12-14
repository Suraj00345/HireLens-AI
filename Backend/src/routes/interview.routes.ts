import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { aiLimiter } from "../middleware/rateLimit.middleware.js";
import {
  generateQuestions,
  getQuestions,
  submitAnswer,
} from "../controllers/interview.controller.js";

const router = express.Router();

router.use(authMiddleware);
//generate interview question
router.post("/:analysisId/generate", aiLimiter, generateQuestions);
//get interview question
router.get("/:analysisId/questions", getQuestions);
//submit answer
router.post("/question/:questionId/answer", aiLimiter, submitAnswer);

export default router;
