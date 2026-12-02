import express from "express";

import authMiddleware from "../middleware/auth.middleware";
import upload from "../middleware/upload.middleware";

import {
  analyzeResumeController,
  generateInterviewController,
  getResumeAnalysis,
  getResumeHistory,
  deleteResumeAnalysis,
  improveResumeController,
} from "../controllers/resume.controller";

const router = express.Router();

//all resume routes require authentication
router.use(authMiddleware);

//analyze uploaded resume
router.post("/analyze", upload.single("resume"), analyzeResumeController);

//Resume history
router.get("/history", getResumeHistory);

//get individual analysis
router.get("/:id", getResumeAnalysis);

//delete analysis
router.delete("/:id", deleteResumeAnalysis);

//improve resume
router.post("/improve/:id", improveResumeController);

//Generate interview questions
router.post("/interview/:id", generateInterviewController);

export default router;
