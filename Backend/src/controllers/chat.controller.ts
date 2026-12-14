import { Response, NextFunction } from "express";

import Chat from "../models/Chat.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";

import { AppError } from "../middleware/error.middleware.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

import { chatWithAI } from "../services/gemini.service.js";

// Send message to AI
export const sendMessage = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { analysisId, message } = req.body;

    if (!analysisId || !message?.trim()) {
      throw new AppError("Analysis ID and message are required", 400);
    }

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user?.id,
    });

    if (!analysis) {
      throw new AppError("Resume analysis not found", 404);
    }

    // Get previous conversation
    const previousMessages = await Chat.find({
      userId: req.user?.id,
      analysisId,
    })
      .sort({ createdAt: 1 })
      .limit(20);

    const history = previousMessages.map((item) => ({
      role: item.role,
      content: item.content,
    }));

    // Save user message
    const userMessage = await Chat.create({
      userId: req.user?.id,
      analysisId,
      role: "user",
      content: message.trim(),
    });

    // Generate AI response
    const aiResponse = await chatWithAI(
      analysis.resumeText,
      message.trim(),
      history,
    );

    // Save AI response
    const assistantMessage = await Chat.create({
      userId: req.user?.id,
      analysisId,
      role: "assistant",
      content: aiResponse,
    });

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      data: {
        userMessage,
        assistantMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get chat history
export const getChatHistory = async (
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

    const messages = await Chat.find({
      userId: req.user?.id,
      analysisId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// Clear chat history
export const clearChatHistory = async (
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

    await Chat.deleteMany({
      userId: req.user?.id,
      analysisId,
    });

    return res.status(200).json({
      success: true,
      message: "Chat history cleared successfully",
    });
  } catch (error) {
    next(error);
  }
};
