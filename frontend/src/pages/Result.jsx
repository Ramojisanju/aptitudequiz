import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronDown, ChevronUp, CheckCircle2, XCircle, Home, Award, Clock } from "lucide-react";

function Result() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    score = 0,
    total = 0,
    answers = [],
    isMockTest = false,
    timeTaken = null
  } = location.state || {};

  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  };

  const avgSpeed = total > 0 && timeTaken !== null ? (timeTaken / total).toFixed(1) : 0;

  return (
    <div className="container" style={{ padding: "40px 24px", maxWidth: "850px" }}>
      
      {/* CARD BODY */}
      <div className="glass" style={{ padding: "45px", textAlign: "center" }}>
        
        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", padding: "6px 12px", borderRadius: "999px", fontSize: "0.85rem", fontWeight: "600", marginBottom: "25px" }}>
          <Award size={14} />
          {isMockTest ? "Mock Examination Complete" : "Practice Session Complete"}
        </div>

        <h1 className="title-main" style={{ fontSize: "2.4rem", marginBottom: "30px" }}>Performance Report</h1>

        {/* METRICS DASHBOARD */}
        {timeTaken !== null && timeTaken !== undefined ? (
          <div style={{ 
            display: "flex", 
            flexWrap: "wrap",
            gap: "20px", 
            justifyContent: "center", 
            alignItems: "center",
            marginBottom: "35px",
            marginTop: "10px"
          }}>
            {/* Accuracy Card */}
            <div className="glass" style={{ 
              padding: "20px", 
              width: "220px", 
              height: "196px",
              display: "flex", 
              flexDirection: "column", 
              alignItems: "center",
              justifyContent: "space-between",
              background: "rgba(255, 255, 255, 0.01)",
              border: "1px solid var(--border-card)"
            }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Accuracy
              </span>
              <div className="circular-progress-wrap" style={{ width: "100px", height: "100px", margin: "0" }}>
                <svg className="circular-progress-svg" width="100" height="100" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--accent-indigo)" />
                      <stop offset="100%" stopColor="var(--accent-blue)" />
                    </linearGradient>
                  </defs>
                  <circle className="progress-bg-circle" cx="50" cy="50" r="38" style={{ strokeWidth: "6" }} />
                  <circle
                    className="progress-fill-circle"
                    cx="50"
                    cy="50"
                    r="38"
                    style={{ 
                      strokeWidth: "6",
                      strokeDasharray: 2 * Math.PI * 38,
                      strokeDashoffset: 2 * Math.PI * 38 - (percentage / 100) * (2 * Math.PI * 38)
                    }}
                  />
                </svg>
                <div className="circular-score-text">
                  <span className="circular-score-num" style={{ fontSize: "1.4rem" }}>{score}/{total}</span>
                  <span className="circular-score-lbl" style={{ fontSize: "0.65rem" }}>{percentage}% Score</span>
                </div>
              </div>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Cleared {score} questions
              </span>
            </div>

            {/* Time Taken Card */}
            <div className="glass" style={{ 
              padding: "20px", 
              width: "220px", 
              height: "196px",
              display: "flex", 
              flexDirection: "column", 
              alignItems: "center",
              justifyContent: "space-between",
              background: "rgba(255, 255, 255, 0.01)",
              border: "1px solid var(--border-card)"
            }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Total Time
              </span>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "auto 0" }}>
                <Clock size={28} style={{ color: "var(--accent-blue)", marginBottom: "8px" }} />
                <span style={{ fontSize: "1.6rem", fontWeight: "800", fontFamily: "monospace", color: "var(--text-primary)" }}>
                  {formatTime(timeTaken)}
                </span>
              </div>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                For {total} questions
              </span>
            </div>

            {/* Pace/Speed Card */}
            <div className="glass" style={{ 
              padding: "20px", 
              width: "220px", 
              height: "196px",
              display: "flex", 
              flexDirection: "column", 
              alignItems: "center",
              justifyContent: "space-between",
              background: "rgba(255, 255, 255, 0.01)",
              border: "1px solid var(--border-card)"
            }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Pace Rating
              </span>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "auto 0" }}>
                <span style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
                  {avgSpeed < 15 ? "⚡" : avgSpeed < 45 ? "⏱️" : "🐢"}
                </span>
                <span style={{ 
                  fontSize: "1.05rem", 
                  fontWeight: "700", 
                  color: avgSpeed < 15 ? "var(--accent-blue)" : avgSpeed < 45 ? "var(--accent-green)" : "var(--accent-yellow)"
                }}>
                  {avgSpeed < 15 ? "Lightning Fast" : avgSpeed < 45 ? "Optimal Pace" : "Leisurely"}
                </span>
              </div>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Avg: {avgSpeed}s / question
              </span>
            </div>
          </div>
        ) : (
          /* CIRCULAR SCORE ACCURACY METER (for practice test where timeTaken is not tracked) */
          <div className="circular-progress-wrap" style={{ width: "160px", height: "160px" }}>
            <svg className="circular-progress-svg" width="160" height="160">
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--accent-indigo)" />
                  <stop offset="100%" stopColor="var(--accent-blue)" />
                </linearGradient>
              </defs>
              <circle className="progress-bg-circle" cx="80" cy="80" r={radius} />
              <circle
                className="progress-fill-circle"
                cx="80"
                cy="80"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="circular-score-text">
              <span className="circular-score-num">{score}/{total}</span>
              <span className="circular-score-lbl">{percentage}% Accuracy</span>
            </div>
          </div>
        )}

        {/* ACCENT METRICS DESCRIPTION */}
        <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", maxWidth: "500px", margin: "0 auto 35px", lineHeight: "1.6" }}>
          {percentage >= 80 
            ? "Outstanding performance! You have grasped this topic exceptionally well. Keep up the high standard! 🌟" 
            : percentage >= 50 
            ? "Solid attempt! You have cleared more than half the questions. Review the explanations below to seal any conceptual gaps. 👍" 
            : "Room to improve! Do not worry—review the detailed step-by-step solutions below and practice again to build confidence. 🚀"}
        </p>

        {/* BUTTON ACTIONS */}
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginBottom: "45px" }}>
          <button onClick={() => navigate("/home")} className="btn-secondary">
            <Home size={16} />
            Dashboard
          </button>
          
          <button onClick={() => navigate(isMockTest ? "/mock-test" : "/topics")} className="btn-primary">
            Retake / Try Another
            <ArrowRight size={16} />
          </button>
        </div>

        {/* DETAILED QUESTION BREAKDOWN */}
        <div style={{ textAlign: "left", borderTop: "1px solid var(--border-card)", paddingTop: "35px" }}>
          <h2 style={{ fontSize: "1.3rem", fontWeight: "700", marginBottom: "10px" }}>Question Breakdown</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "20px" }}>
            Click on any question to view its full context, choices, and conceptual explanation.
          </p>

          {answers.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>No detailed analysis available.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {answers.map((item, idx) => {
                const isExpanded = expandedIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`glass result-item-card ${item.isCorrect ? "correct" : "incorrect"}`}
                    onClick={() => toggleExpand(idx)}
                    style={{ 
                      padding: "20px 24px", 
                      marginTop: "0",
                      background: "rgba(255, 255, 255, 0.015)"
                    }}
                  >
                    
                    {/* COLLAPSED HEADER */}
                    <div className="flex-between">
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {item.isCorrect ? (
                          <CheckCircle2 size={20} style={{ color: "var(--accent-green)", flexShrink: 0 }} />
                        ) : (
                          <XCircle size={20} style={{ color: "var(--accent-red)", flexShrink: 0 }} />
                        )}
                        <span style={{ fontWeight: "600", fontSize: "0.95rem" }}>
                          Question {idx + 1}
                        </span>
                      </div>
                      
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>

                    {/* EXPANDED CONTENT PANEL */}
                    {isExpanded && (
                      <div 
                        style={{ 
                          marginTop: "20px", 
                          paddingTop: "15px", 
                          borderTop: "1px dashed var(--border-card)",
                          animation: "slideInUp 0.25s ease"
                        }}
                        onClick={(e) => e.stopPropagation()} // Prevent collapse on container click
                      >
                        <p style={{ fontSize: "1.05rem", lineHeight: "1.6", fontWeight: "500", marginBottom: "16px" }}>
                          {item.question}
                        </p>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "18px" }}>
                          <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block" }}>YOUR ANSWER</span>
                            <span style={{ fontSize: "0.95rem", fontWeight: "600", color: item.isCorrect ? "var(--accent-green)" : "var(--accent-red)" }}>
                              {item.selectedAnswer}
                            </span>
                          </div>

                          <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block" }}>CORRECT ANSWER</span>
                            <span style={{ fontSize: "0.95rem", fontWeight: "600", color: "var(--accent-green)" }}>
                              {item.correctAnswer}
                            </span>
                          </div>
                        </div>

                        {/* EXPLANATION */}
                        <div style={{ padding: "16px 20px", borderRadius: "12px", background: "rgba(245, 158, 11, 0.04)", border: "1px solid rgba(245, 158, 11, 0.12)" }}>
                          <span style={{ fontSize: "0.8rem", color: "var(--accent-yellow)", fontWeight: "700", display: "block", marginBottom: "6px" }}>EXPLANATION</span>
                          <p style={{ fontSize: "0.9rem", color: "var(--text-primary)", lineHeight: "1.5" }}>
                            {item.explanation}
                          </p>
                        </div>

                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

// Inline helper for right arrow in retake button
function ArrowRight(props) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={props.size || "24"} 
      height={props.size || "24"} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  );
}

export default Result;