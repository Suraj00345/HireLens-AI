import express from "express";

import authMiddleware from "../middleware/auth.middleware";

import {
  generateQuestions,
  getQuestions,
  submitAnswer,
} from "../controllers/interview.controller";

const router = express.Router();

router.use(authMiddleware);

router.post("/:analysisId/generate", generateQuestions);

router.get("/:analysisId/questions", getQuestions);

router.post("/question/:questionId/answer", submitAnswer);

export default router;
