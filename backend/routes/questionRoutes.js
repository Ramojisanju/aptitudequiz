import express from "express";
import Question from "../models/Question.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { topic, topics, difficulty, limit } = req.query;
    const query = {};
    
    if (topic) {
      query.topic = topic;
    } else if (topics) {
      query.topic = { $in: topics.split(",") };
    }

    if (difficulty && difficulty !== "all") {
      query.difficulty = difficulty;
    }

    let q = Question.find(query);
    if (limit) {
      q = q.limit(Number(limit));
    }
    const questions = await q;

    res.json(questions);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;