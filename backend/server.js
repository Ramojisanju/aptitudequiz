import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import questionRoutes from "./routes/questionRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import mockRoutes from "./routes/mockRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import Question from "./models/Question.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/mock", mockRoutes);
app.use("/api/users", userRoutes);

// SEEDER FUNCTION
const seedDatabase = async () => {
  try {
    const count = await Question.countDocuments();
    const sample = await Question.find().limit(50);
    const hasCorrupt = sample.length > 0 && sample.some(q => !q.options.includes(q.correctAnswer));

    if (count === 0 || hasCorrupt) {
      console.log(`Database has ${count} questions (hasCorrupt: ${hasCorrupt}). Re-seeding...`);
      await Question.deleteMany({});
      const filePath = path.join(__dirname, "scraper", "questions.json");
      if (fs.existsSync(filePath)) {
        const rawData = fs.readFileSync(filePath, "utf-8");
        const questions = JSON.parse(rawData);

        const processedQuestions = questions.map((q) => {
          let correctAnswer = q.correctAnswer;
          if (!correctAnswer || correctAnswer.trim() === "" || !q.options.includes(correctAnswer)) {
            const found = q.options.find((opt) =>
              q.explanation
                ?.toLowerCase()
                .includes(opt.toLowerCase())
            );
            correctAnswer = found || q.options[0];
          }
          return {
            ...q,
            correctAnswer,
          };
        });

        await Question.insertMany(processedQuestions);
        console.log(`Successfully seeded ${processedQuestions.length} questions.`);
      } else {
        console.warn("questions.json file not found at", filePath);
      }
    } else {
      console.log(`Database already has ${count} questions with valid answers. Skipping seed.`);
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};

// CONNECT DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");
    await seedDatabase();
  })
  .catch((err) => console.log(err));

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running on port 5000");
});