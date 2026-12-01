import mongoose, { Schema, Document, Types } from "mongoose";

export interface IResumeAnalysis extends Document {
  userId: Types.ObjectId;
  jobRole: string;
  jobDescription: string;
  fileName: string;
  resumeText: string;
  atsScore: number;
  aiResult: Record<string, any>;
  createdAt: Date;
}

const resumeAnalysisSchema = new Schema<IResumeAnalysis>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    jobRole: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      default: "",
    },
    fileName: {
      type: String,
      required: true,
    },

    resumeText: {
      type: String,
      required: true,
    },
    atsScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    aiResult: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

const ResumeAnalysis = mongoose.model<IResumeAnalysis>(
  "ResumeAnalysis",
  resumeAnalysisSchema,
);

export default ResumeAnalysis;
