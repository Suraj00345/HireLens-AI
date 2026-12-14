import { Response, NextFunction } from "express";

import InterviewQuestion from "../models/InterviewQuestion.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";

import { AppError } from "../middleware/error.middleware.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
} from "../services/gemini.service.js";

// Generate interview questions
export const generateQuestions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { analysisId } = req.params;

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      throw new AppError("Resume analysis not found", 404);
    }

    // Generate questions using Gemini
    const result = await generateInterviewQuestions(
      analysis.resumeText,
      analysis.jobRole,
    );

    if (!Array.isArray(result.questions)) {
      throw new AppError("Invalid AI response", 502);
    }

    // Save generated questions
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
      message: "Interview questions generated successfully",
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};

// Get interview questions
export const getQuestions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { analysisId } = req.params;

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      throw new AppError("Resume analysis not found", 404);
    }

    const questions = await InterviewQuestion.find({
      analysisId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};

// Submit and evaluate answer
export const submitAnswer = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { questionId } = req.params;
    const { answer } = req.body;

    if (!answer?.trim()) {
      throw new AppError("Answer is required", 400);
    }

    const question = await InterviewQuestion.findById(questionId);

    if (!question) {
      throw new AppError("Interview question not found", 404);
    }

    const analysis = await ResumeAnalysis.findOne({
      _id: question.analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      throw new AppError("Resume analysis not found", 404);
    }

    const evaluation = await evaluateInterviewAnswer(
      question.question,
      answer.trim(),
      analysis.jobRole,
    );

    const score = Number(evaluation.score);

    if (!Number.isInteger(score) || score < 0 || score > 100) {
      throw new AppError("Invalid interview evaluation score", 502);
    }

    question.userAnswer = answer.trim();
    question.evaluation = evaluation;

    await question.save();

    return res.status(200).json({
      success: true,
      message: "Answer evaluated successfully",
      evaluation,
    });
  } catch (error) {
    next(error);
  }
};
