import { useState } from "react";
import { useNavigate } from "react-router-dom";
import topics from "../data/getTopics";
import { ChevronLeft, Play, Sparkles } from "lucide-react";

function MockTest() {
  const navigate = useNavigate();
  const [selectedTopics, setSelectedTopics] = useState([topics[0] || ""]);
  const [count, setCount] = useState(10);
  const [time, setTime] = useState(10);
  const [difficulty, setDifficulty] = useState("all");

  const toggleTopic = (topicName) => {
    if (selectedTopics.includes(topicName)) {
      if (selectedTopics.length === 1) return; // Prevent empty selection
      setSelectedTopics((prev) => prev.filter((t) => t !== topicName));
    } else {
      setSelectedTopics((prev) => [...prev, topicName]);
    }
  };

  const startMockTest = () => {
    if (selectedTopics.length === 0) return alert("Please select at least one topic");
    const topicsParam = selectedTopics.join(",");
    navigate(
      `/mock-session/${topicsParam}?count=${count}&time=${time}&difficulty=${difficulty}`
    );
  };

  return (
    <div className="page-center">
      <div className="glass" style={{ width: "100%", maxWidth: "480px", padding: "40px" }}>

        {/* HEADER */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "25px" }}>
          <button 
            onClick={() => navigate("/home")} 
            className="btn-secondary"
            style={{ padding: "8px", borderRadius: "8px", border: "none", background: "transparent" }}
          >
            <ChevronLeft size={18} />
          </button>
          <h1 style={{ fontSize: "1.45rem", fontWeight: "800" }}>🧪 Configure Mock Exam</h1>
        </div>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "0.9rem",
            marginBottom: "24px",
            lineHeight: "1.5"
          }}
        >
          Simulate a real-time exam with locked choices, a strict countdown timer, and a status palette.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          
          {/* MULTI-TOPIC SELECTION */}
          <div className="form-group" style={{ margin: "0" }}>
            <label className="label-text">Select Exam Topics (Choose multiple)</label>
            <div style={{ 
              maxHeight: "150px", 
              overflowY: "auto", 
              padding: "12px", 
              borderRadius: "14px", 
              background: "rgba(15, 23, 42, 0.4)",
              border: "1px solid var(--border-card)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              marginTop: "4px"
            }}>
              {topics.map((t, idx) => {
                const checked = selectedTopics.includes(t);
                return (
                  <label key={idx} style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "0.95rem" }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTopic(t)}
                      style={{ width: "16px", height: "16px", accentColor: "var(--accent-indigo)", cursor: "pointer" }}
                    />
                    <span style={{ textTransform: "capitalize", fontWeight: "500" }}>{t.replace(/-/g, " ")}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* DIFFICULTY FILTER */}
          <div className="form-group" style={{ margin: "0" }}>
            <label className="label-text">Exam Difficulty</label>
            <select
              className="form-input"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              style={{ cursor: "pointer", marginTop: "4px" }}
            >
              <option value="all">All Difficulties (Mixed)</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {/* QUESTIONS COUNT */}
          <div className="form-group" style={{ margin: "0" }}>
            <label className="label-text">Number of Questions</label>
            <input
              className="form-input"
              type="number"
              min="1"
              max="30"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              style={{ marginTop: "4px" }}
            />
          </div>

          {/* TIMER */}
          <div className="form-group" style={{ margin: "0" }}>
            <label className="label-text">Time Limit (Minutes)</label>
            <input
              className="form-input"
              type="number"
              min="1"
              max="60"
              value={time}
              onChange={(e) => setTime(Number(e.target.value))}
              style={{ marginTop: "4px" }}
            />
          </div>
        </div>

        <button
          className="btn-primary pulse-primary"
          style={{
            marginTop: "30px",
            width: "100%"
          }}
          onClick={startMockTest}
        >
          <Play size={16} fill="white" />
          Start Mock Test
        </button>

      </div>
    </div>
  );
}

export default MockTest;