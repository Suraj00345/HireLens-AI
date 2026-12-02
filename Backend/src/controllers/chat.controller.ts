import { Response } from "express";

import Chat from "../models/Chat.js";
import ResumeAnalysis from "../models/ResumeAnalysis";

import { AuthRequest } from "../middleware/auth.middleware";
import { chatWithAI } from "../services/gemini.service";


//send message to AI
export const sendMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { analysisId, message } = req.body;

    if (!analysisId || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Analysis ID and Messsage are required",
      });
    }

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

    // get previous conversation
    const previousMessage = await Chat.find({
      userId: req.user?.id,
      analysisId,
    })
      .sort({ createdAt: 1 })
      .limit(20);

    const history = previousMessage.map((item) => ({
      role: item.role,
      content: "item.content",
    }));

    //save user message
    const userMessage = await Chat.create({
      userId: req.user?.id,
      analysisId,
      role: "user",
      content: message.trim(),
    });

    //generate AI response
    const aiResponse = await chatWithAI(
      analysis.resumeText,
      message.trim(),
      history,
    );

    //save AI response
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
    console.error("Chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI response",
    });
  }
};

//get chat history
export const getChatHistory = async (req: AuthRequest, res: Response) => {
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
    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat history",
    });
  }
};

// Clear chat history
export const clearChatHistory = async (req: AuthRequest, res: Response) => {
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

    await Chat.deleteMany({
      userId: req.user?.id,
      analysisId,
    });

    return res.status(200).json({
      success: true,
      message: "Chat history cleared successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear chat history",
    });
  }
};
