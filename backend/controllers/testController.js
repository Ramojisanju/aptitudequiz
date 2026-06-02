import TestResult from "../models/TestResult.js";
import User from "../models/User.js";

export const saveTestResult = async (
  req,
  res
) => {
  try {
    const {
      topic,
      score,
      totalQuestions,
      answers,
      questions,
      timeTaken,
    } = req.body;

    // USER FROM TOKEN
    const userId = req.user.id;

    // SAVE TEST RESULT
    const result =
      await TestResult.create({
        userId,
        topic,
        score,
        totalQuestions,
        answers,
        questions,
        timeTaken,
      });

    // FIND USER
    const user =
      await User.findById(userId);

    // GET QUESTION IDS
    const questionIds =
      questions.map((q) => q._id);

    // SAVE USED QUESTIONS
    user.usedQuestions.push(
      ...questionIds
    );

    // REMOVE DUPLICATES
    user.usedQuestions = [
      ...new Set(
        user.usedQuestions.map((id) =>
          id.toString()
        )
      ),
    ];

    await user.save();

    res.status(201).json(result);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

export const getUserResults =
  async (req, res) => {
    try {
      const userId =
        req.user.id;

      const results =
        await TestResult.find({
          userId,
        }).sort({
          createdAt: -1,
        });

      res.json(results);
    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  };