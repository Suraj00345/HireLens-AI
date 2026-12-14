import { NextFunction, Response } from "express";
import fs from "fs/promises";

import ResumeAnalysis from "../models/ResumeAnalysis.js";
import InterviewQuestion from "../models/InterviewQuestion.js";

import { AuthRequest } from "../middleware/auth.middleware.js";
import { AppError } from "../middleware/error.middleware.js";

import extractResumeText from "../services/resumeParser.service.js";

import {
  analyzeResume,
  improveResume,
  generateInterviewQuestions,
} from "../services/gemini.service.js";

// Analyze resume
export const analyzeResumeController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const filePath = req.file?.path;

  try {
    const { jobRole, jobDescription } = req.body;

    if (!req.file || !filePath) {
      return next(new AppError("Please upload a PDF resume", 400));
    }

    if (!jobRole?.trim()) {
      return next(new AppError("Job role is required", 400));
    }

    const resumeText = await extractResumeText(filePath);

    const aiResult = await analyzeResume(
      resumeText,
      jobRole.trim(),
      jobDescription?.trim() || "",
    );

    const score = Number(aiResult.atsScore);

    if (!Number.isInteger(score) || score < 0 || score > 100) {
      return next(new AppError("AI returned an invalid score", 502));
    }

    const analysis = await ResumeAnalysis.create({
      userId: req.user?.id,
      jobRole: jobRole.trim(),
      jobDescription: jobDescription?.trim() || "",
      fileName: req.file.originalname,
      resumeText,
      atsScore: score,
      aiResult,
    });

    return res.status(201).json({
      success: true,
      message: "Resume analyzed successfully",
      analysis,
    });
  } catch (error) {
    next(error);
  } finally {
    if (filePath) {
      await fs.unlink(filePath).catch(() => {});
    }
  }
};

// Get resume history
export const getResumeHistory = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const history = await ResumeAnalysis.find({
      userId: req.user?.id,
    })
      .select("-resumeText")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    next(error);
  }
};

// Get single analysis
export const getResumeAnalysis = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const analysis = await ResumeAnalysis.findOne({
      _id: req.params.id,
      userId: req.user?.id,
    }).select("-resumeText");

    if (!analysis) {
      return next(new AppError("Analysis not found", 404));
    }

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

// Delete analysis
export const deleteResumeAnalysis = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const analysis = await ResumeAnalysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.user?.id,
    });

    if (!analysis) {
      return next(new AppError("Analysis not found", 404));
    }

    await InterviewQuestion.deleteMany({
      analysisId: analysis._id,
    });

    return res.status(200).json({
      success: true,
      message: "Analysis deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Improve resume
export const improveResumeController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const analysis = await ResumeAnalysis.findOne({
      _id: req.params.id,
      userId: req.user?.id,
    });

    if (!analysis) {
      return next(new AppError("Analysis not found", 404));
    }

    const result = await improveResume(analysis.resumeText);

    return res.status(200).json({
      success: true,
      improvements: result,
    });
  } catch (error) {
    next(error);
  }
};

// Generate interview questions
export const generateInterviewController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const analysis = await ResumeAnalysis.findOne({
      _id: req.params.id,
      userId: req.user?.id,
    });

    if (!analysis) {
      return next(new AppError("Analysis not found", 404));
    }

    const result = await generateInterviewQuestions(
      analysis.resumeText,
      analysis.jobRole,
    );

    if (!Array.isArray(result.questions)) {
      return next(new AppError("Invalid interview questions response", 502));
    }

    const questions = await InterviewQuestion.insertMany(
      result.questions.map((item: any) => ({
        analysisId: analysis._id,
        question: item.question,
        suggestedAnswer: item.suggestedAnswer,
        difficulty: ["Easy", "Medium", "Hard"].includes(item.difficulty)
          ? item.difficulty
          : "Medium",
      })),
    );

    return res.status(201).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};
