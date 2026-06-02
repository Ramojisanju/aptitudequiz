import express from "express";

import {
  saveTestResult,
  getUserResults,
} from "../controllers/testController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/save",
  protect,
  saveTestResult
);

router.get(
  "/my-results",
  protect,
  getUserResults
);

export default router;