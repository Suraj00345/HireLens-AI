import mongoose, { Schema, Document, Types } from "mongoose";

export interface IInterviewQuestion extends Document {
  analysisId: Types.ObjectId;
  question: string;
  suggestedAnswer: string;
  difficulty: "Easy" | "Medium" | "Hard";
  userAnswer?: string;
  evaluation?: Record<string, any>;
}

const interviewQuestionSchema = new Schema<IInterviewQuestion>(
  {
    analysisId: {
      type: Schema.Types.ObjectId,
      ref: "ResumeAnalysis",
      required: true,
    },
    question: {
      type: String,
      required: true,
    },

    suggestedAnswer: {
      type: String,
      default: "",
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },

    userAnswer: {
      type: String,
      default: "",
    },

    evaluation: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const InterviewQuestion = mongoose.model<IInterviewQuestion>(
  "InterviewQuestion",
  interviewQuestionSchema,
);

export default InterviewQuestion;
