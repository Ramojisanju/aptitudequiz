import express from "express";

import User from "../models/User.js";
import Question from "../models/Question.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/generate/:topic",
  protect,
  async (req, res) => {
    try {
      const user = await User.findById(
        req.user.id
      );

      const limit = Number(req.query.limit) || 10;
      const difficulty = req.query.difficulty;
      const topicParam = req.params.topic;
      const topicsList = topicParam.split(",");
      const used = user.usedQuestions || [];

      const query = {
        topic: { $in: topicsList },
        _id: { $nin: used }
      };

      if (difficulty && difficulty !== "all") {
        query.difficulty = difficulty;
      }

      const questions =
        await Question.find(query).limit(limit);

      res.json(questions);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

export default router;