import mongoose, { Schema, Document, Types } from "mongoose";

export interface IChat extends Document {
  userId: Types.ObjectId;
  analysisId: Types.ObjectId;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

const chatSchema = new Schema<IChat>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    analysisId: {
      type: Schema.Types.ObjectId,
      ref: "ResumeAnalysis",
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },

    content: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

chatSchema.index({ userId: 1, analysisId: 1, createdAt: 1 });

const Chat = mongoose.model<IChat>("Chat", chatSchema);

export default Chat;
