import { useState } from "react";
import { useNavigate } from "react-router-dom";
import topics from "../data/getTopics";
import {
  Percent,
  TrendingUp,
  Clock,
  Scale,
  DollarSign,
  Coins,
  Calendar,
  Compass,
  Calculator,
  Users,
  Waves,
  Droplet,
  Shuffle,
  Dices,
  ChevronLeft,
  Play,
  BookOpen
} from "lucide-react";

const iconMap = {
  "percentage": Percent,
  "profit-and-loss": TrendingUp,
  "time-and-work": Clock,
  "ratio-and-proportion": Scale,
  "simple-interest": DollarSign,
  "compound-interest": Coins,
  "problems-on-ages": Calendar,
  "time-and-distance": Compass,
  "average": Calculator,
  "partnership": Users,
  "boats-and-streams": Waves,
  "pipes-and-cistern": Droplet,
  "permutation-and-combination": Shuffle,
  "probability": Dices
};

function Topics() {
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useState(topics[0] || "");
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("all");

  const startQuiz = () => {
    if (!selectedTopic) return alert("Please select a topic");
    navigate(`/quiz/${selectedTopic}?count=${count}&difficulty=${difficulty}`);
  };

  return (
    <div className="container" style={{ padding: "40px 24px" }}>
      
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "35px" }}>
        <button 
          onClick={() => navigate("/home")} 
          className="btn-secondary"
          style={{ padding: "10px", borderRadius: "10px" }}
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="title-main" style={{ fontSize: "2.2rem" }}>Select Practice Topic</h1>
          <p className="subtitle">Choose a domain to start reviewing aptitude problems</p>
        </div>
      </div>

      {/* TOPIC GRID & DRAWER CONFIG */}
      <div style={{ display: "grid", gridTemplateColumns: "2.1fr 0.9fr", gap: "30px" }}>
        
        {/* TOPICS GRID */}
        <div>
          <div className="grid-cols-3">
            {topics.map((t, i) => {
              const IconComp = iconMap[t] || BookOpen;
              const isSelected = selectedTopic === t;
              return (
                <div
                  key={i}
                  className={`glass glass-interactive topic-grid-card ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelectedTopic(t)}
                >
                  <div className="topic-icon-wrap">
                    <IconComp size={24} />
                  </div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: "600", textTransform: "capitalize" }}>
                    {t.replace(/-/g, " ")}
                  </h3>
                </div>
              );
            })}
          </div>
        </div>

        {/* SIDEBAR PANEL */}
        <div style={{ position: "sticky", top: "24px", height: "fit-content" }}>
          <div className="glass" style={{ padding: "30px" }}>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "16px" }}>Configure Quiz</h3>
            
            <div className="form-group" style={{ marginBottom: "18px" }}>
              <label className="label-text">Selected Topic</label>
              <input
                className="form-input"
                type="text"
                readOnly
                value={selectedTopic.replace(/-/g, " ").toUpperCase() || "None"}
                style={{ background: "rgba(255,255,255,0.03)", textTransform: "uppercase", fontSize: "0.9rem", fontWeight: "600", color: "var(--accent-indigo)" }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: "18px" }}>
              <label className="label-text">Select Difficulty</label>
              <select
                className="form-input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                style={{ cursor: "pointer" }}
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: "24px" }}>
              <label className="label-text">Questions Count</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max="50"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              />
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                Select between 1 and 50 questions
              </span>
            </div>

            <button 
              onClick={startQuiz}
              className="btn-primary"
              style={{ width: "100%" }}
              disabled={!selectedTopic}
            >
              <Play size={16} fill="white" />
              Start Quiz
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

export default Topics;