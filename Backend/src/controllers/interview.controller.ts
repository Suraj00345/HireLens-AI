import { Response } from "express";

import InterviewQuestion from "../models/InterviewQuestion";
import ResumeAnalysis from "../models/ResumeAnalysis";

import { AuthRequest } from "../middleware/auth.middleware";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
} from "../services/gemini.service";

// Generate interview questions
export const generateQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const { analysisId } = req.params;

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Resume analysis not found",
      });
    }

    // Generate questions using Gemini
    const result = await generateInterviewQuestions(
      analysis.resumeText,
      analysis.jobRole,
    );

    if (!Array.isArray(result.questions)) {
      throw new Error("Invalid AI response");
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
    console.error("Interview generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate interview questions",
    });
  }
};

// Get interview questions
export const getQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const { analysisId } = req.params;

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Resume analysis not found",
      });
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
    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview questions",
    });
  }
};

// Submit and evaluate answer
export const submitAnswer = async (req: AuthRequest, res: Response) => {
  try {
    const { questionId } = req.params;
    const { answer } = req.body;

    if (!answer?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Answer is required",
      });
    }

    const question = await InterviewQuestion.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Interview question not found",
      });
    }

    const analysis = await ResumeAnalysis.findOne({
      _id: question.analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Resume analysis not found",
      });
    }

    const evaluation = await evaluateInterviewAnswer(
      question.question,
      answer.trim(),
      analysis.jobRole,
    );

    const score = Number(evaluation.score);

    if (!Number.isInteger(score) || score < 0 || score > 100) {
      throw new Error("Invalid interview evaluation score");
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
    console.error("Answer evaluation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to evaluate answer",
    });
  }
};
