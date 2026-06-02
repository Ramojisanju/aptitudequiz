import express from "express";
import User from "../models/User.js";
import TestResult from "../models/TestResult.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// 1. SAVE BOOKMARK
router.post("/bookmark/:questionId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { questionId } = req.params;
    
    // Add if not already saved
    if (!user.savedQuestions.includes(questionId)) {
      user.savedQuestions.push(questionId);
      await user.save();
    }
    
    res.json({ message: "Question saved successfully", savedQuestions: user.savedQuestions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. REMOVE BOOKMARK
router.delete("/bookmark/:questionId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { questionId } = req.params;
    
    user.savedQuestions = user.savedQuestions.filter(id => id.toString() !== questionId);
    await user.save();
    
    res.json({ message: "Question removed from bookmarks", savedQuestions: user.savedQuestions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. GET ALL BOOKMARKS
router.get("/bookmarks", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("savedQuestions");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user.savedQuestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. GET LEADERBOARD
router.get("/leaderboard", protect, async (req, res) => {
  try {
    const leaderboard = await TestResult.aggregate([
      {
        $group: {
          _id: "$userId",
          totalTests: { $sum: 1 },
          totalScore: { $sum: "$score" },
          totalQuestions: { $sum: "$totalQuestions" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 1,
          name: "$user.name",
          totalTests: 1,
          totalQuestions: 1,
          accuracy: {
            $cond: [
              { $gt: ["$totalQuestions", 0] },
              { $round: [{ $multiply: [{ $divide: ["$totalScore", "$totalQuestions"] }, 100] }] },
              0
            ]
          }
        }
      },
      { $sort: { accuracy: -1, totalTests: -1 } },
      { $limit: 10 }
    ]);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
