import { chromium } from "playwright";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONGO_URI = "mongodb://127.0.0.1:27017/quizapp";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  usedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
  savedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }]
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

async function ensureTestUser() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGO_URI);
  
  let user = await User.findOne({ email: "test@example.com" });
  if (!user) {
    console.log("Creating test user (test@example.com / password123)...");
    const hashedPassword = await bcrypt.hash("password123", 10);
    user = await User.create({
      name: "Ramoji Sanjana",
      email: "test@example.com",
      password: hashedPassword
    });
    console.log("Test user created!");
  } else {
    console.log("Test user already exists.");
  }
  
  await mongoose.disconnect();
}

async function run() {
  await ensureTestUser();

  const screenshotDir = path.join(__dirname, "..", "screenshots");
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir);
  }

  console.log("Launching Chromium browser via Playwright...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();

  console.log("Navigating to login page...");
  await page.goto("http://localhost:5173/login");
  await page.waitForSelector("input[type='email']");
  
  console.log("Submitting login form...");
  await page.fill("input[type='email']", "test@example.com");
  await page.fill("input[type='password']", "password123");
  await page.click("button[type='submit']");

  console.log("Waiting for dashboard redirect...");
  await page.waitForURL("**/home");
  await page.waitForTimeout(2000);

  console.log("Capturing Dashboard screenshot...");
  await page.screenshot({ path: path.join(screenshotDir, "home.png") });

  console.log("Navigating directly to mock session...");
  await page.goto("http://localhost:5173/mock-session/percentage?count=5&difficulty=all&time=10");
  await page.waitForSelector(".mock-session-layout");
  await page.waitForTimeout(2000);

  console.log("Capturing Mock Session layout...");
  await page.screenshot({ path: path.join(screenshotDir, "mock_session.png") });

  console.log("Selecting option choices for mock session...");
  const options = await page.$$(".quiz-option-btn");
  if (options.length > 0) {
    for (let i = 0; i < 5; i++) {
      const questionOptions = await page.$$(".quiz-option-btn");
      if (questionOptions.length > 0) {
        await questionOptions[0].click();
      }
      const nextBtn = await page.$("button:has-text('Next')");
      if (nextBtn && i < 4) {
        await nextBtn.click();
        await page.waitForTimeout(200);
      }
    }
  }

  page.on("dialog", async (dialog) => {
    console.log(`Accepting dialog: ${dialog.message()}`);
    await dialog.accept();
  });

  console.log("Submitting Mock exam...");
  const finishBtn = await page.$("button:has-text('Finish & Submit')");
  if (finishBtn) {
    await finishBtn.click();
  } else {
    await page.click("button.pulse-primary");
  }

  console.log("Waiting for Result page...");
  await page.waitForURL("**/result");
  await page.waitForTimeout(2500);

  console.log("Capturing Speed Analytics Result dashboard...");
  await page.screenshot({ path: path.join(screenshotDir, "result.png") });

  console.log("Navigating to Leaderboard...");
  await page.goto("http://localhost:5173/leaderboard");
  await page.waitForSelector(".glass");
  await page.waitForTimeout(1500);

  console.log("Capturing Leaderboard rankings...");
  await page.screenshot({ path: path.join(screenshotDir, "leaderboard.png") });

  console.log("Done. Closing browser...");
  await browser.close();
  console.log("Screenshots captured successfully!");
}

run().catch((err) => {
  console.error("Automation error:", err);
  process.exit(1);
});
