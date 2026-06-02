import mongoose from "mongoose";

const testResultSchema =
  new mongoose.Schema(
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      topic: String,

      score: Number,

      totalQuestions: Number,

      answers: Array,

      questions: Array,

      timeTaken: Number,

      completedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      timestamps: true,
    }
  );

export default mongoose.model(
  "TestResult",
  testResultSchema
);