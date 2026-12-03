import express from "express";
import upload from "../middleware/upload.middleware";
import authMiddleware from "../middleware/auth.middleware";
import {
  generalLimiter,
  aiLimiter,
  uploadLimiter,
} from "../middleware/rateLimit.middleware";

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
router.post(
  "/analyze",
  uploadLimiter,
  aiLimiter,
  upload.single("resume"),
  analyzeResumeController,
);

//Resume history
router.get("/history", generalLimiter, getResumeHistory);

//get individual analysis
router.get("/:id", generalLimiter, getResumeAnalysis);

//delete analysis
router.delete("/:id", generalLimiter, deleteResumeAnalysis);

//improve resume
router.post("/improve/:id", aiLimiter, improveResumeController);

//Generate interview questions
router.post("/interview/:id", generateInterviewController);

export default router;
