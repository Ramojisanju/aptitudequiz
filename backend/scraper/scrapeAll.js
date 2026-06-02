import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";

// ================= TOPICS (14) =================
const topics = [
  "percentage",
  "profit-and-loss",
  "time-and-work",
  "ratio-and-proportion",
  "simple-interest",
  "compound-interest",
  "problems-on-ages",
  "time-and-distance",
  "average",
  "partnership",
  "boats-and-streams",
  "pipes-and-cistern",
  "permutation-and-combination",
  "probability",
];

// ================= STORAGE =================
const allQuestions = [];

// ================= CLEAN FUNCTION =================
const clean = (t = "") =>
  t.replace(/\s+/g, " ").replace(/\u00a0/g, " ").trim();

// ================= EXTRACT FROM PAGE =================
const extractQuestions = ($, topic) => {
  const data = [];

  $(".bix-div-container").each((_, el) => {
    const block = $(el);

    // QUESTION
    const question = clean(block.find(".bix-td-qtxt").text());

    // OPTIONS (NEW STRUCTURE FIX)
    const options = [];
    block.find(".bix-opt-row").each((_, opt) => {
      const text = clean($(opt).text())
        .replace(/^[A-D]\s*/, "")
        .trim();

      if (text) options.push(text);
    });

    // ANSWER
    let correctAnswer = clean(block.find(".jq-hdnakq").text());
    correctAnswer = correctAnswer.replace("Answer:", "").trim();

    // EXPLANATION
    const explanation = clean(
      block.find(".bix-ans-description").text()
    );

    // VALIDATION
    if (!question || options.length < 2) return;

    data.push({
      question,
      options,
      correctAnswer,
      explanation,
      topic,
      difficulty: "medium",
      source: "IndiaBix",
    });
  });

  return data;
};

// ================= SCRAPE SINGLE PAGE =================
const scrapePage = async (url, topic) => {
  try {
    console.log("Scraping:", url);

    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
    });

    const $ = cheerio.load(data);

    const questions = extractQuestions($, topic);

    if (questions.length === 0) return false;

    allQuestions.push(...questions);

    console.log(`Saved ${questions.length} questions`);
    return true;
  } catch (err) {
    console.log("Error:", err.message);
    return false;
  }
};

// ================= SCRAPE TOPIC =================
const scrapeTopic = async (topic) => {
  console.log(`\n========== ${topic.toUpperCase()} ==========`);

  // FIRST PAGE
  await scrapePage(
    `https://www.indiabix.com/aptitude/${topic}/`,
    topic
  );

  // PAGINATION
  let page = 1;

  while (true) {
    const pageNum = String(page).padStart(6, "0");

    const url = `https://www.indiabix.com/aptitude/${topic}/${pageNum}`;

    const ok = await scrapePage(url, topic);

    if (!ok) break;

    page++;
  }

  console.log(`Finished ${topic}`);
};

// ================= MAIN =================
const run = async () => {
  for (const topic of topics) {
    await scrapeTopic(topic);
  }

  // REMOVE DUPLICATES
  const unique = Array.from(
    new Map(allQuestions.map((q) => [q.question, q])).values()
  );

  // SAVE FILE
  fs.writeFileSync(
    "./scraper/questions.json",
    JSON.stringify(unique, null, 2)
  );
  console.log("===== TOPICS =====");
console.log([...new Set(questions.map(q => q.topic))]);
  console.log("\n========================");
  console.log("TOTAL QUESTIONS:", unique.length);
  console.log("Saved to questions.json");
};

run();