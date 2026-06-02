import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Trophy,
  Percent,
  BookOpen,
  Brain,
  ArrowUpRight,
  ArrowDownRight,
  Activity
} from "lucide-react";

function Profile() {
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:5000/api/tests/my-results",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      setResults(data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // STATS
  const totalTests = results.length;
  const totalQuestions = results.reduce((acc, item) => acc + item.totalQuestions, 0);
  const totalScore = results.reduce((acc, item) => acc + item.score, 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const bestScore = results.length > 0 ? Math.max(...results.map((r) => r.score)) : 0;

  // TOPIC PERFORMANCE
  const topicMap = {};
  results.forEach((test) => {
    if (!topicMap[test.topic]) {
      topicMap[test.topic] = {
        score: 0,
        total: 0,
      };
    }
    topicMap[test.topic].score += test.score;
    topicMap[test.topic].total += test.totalQuestions;
  });

  const topicStats = Object.entries(topicMap).map(([topic, value]) => ({
    topic,
    accuracy: Math.round((value.score / value.total) * 100),
  }));

  const strongestTopic = [...topicStats].sort((a, b) => b.accuracy - a.accuracy)[0];
  const weakestTopic = [...topicStats].sort((a, b) => a.accuracy - b.accuracy)[0];

  return (
    <div className="container" style={{ padding: "40px 24px" }}>
      
      {/* HEADER */}
      <div className="flex-between" style={{ marginBottom: "35px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button 
            onClick={() => navigate("/home")} 
            className="btn-secondary"
            style={{ padding: "10px", borderRadius: "10px" }}
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="title-main" style={{ fontSize: "2.2rem" }}>Performance Analytics</h1>
            <p className="subtitle">Detailed stats and past assessment history for {user?.name || "User"}</p>
          </div>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid-cols-4" style={{ marginBottom: "30px" }}>
        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Total Accuracy</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(16, 185, 129, 0.1)", color: "var(--accent-green)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Percent size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{accuracy}%</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Average across all topics</p>
        </div>

        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Total Questions</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(56, 189, 248, 0.1)", color: "var(--accent-blue)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{totalQuestions}</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Attempted questions pool</p>
        </div>

        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Total Sessions</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Brain size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{totalTests}</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Completed assessments</p>
        </div>

        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Best Session Score</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(245, 158, 11, 0.1)", color: "var(--accent-yellow)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Trophy size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{bestScore}/10</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Highest test score</p>
        </div>
      </div>

      {/* STRONGEST & WEAKEST TOPICS */}
      <div className="grid-cols-2" style={{ marginBottom: "35px" }}>
        
        <div className="glass" style={{ padding: "30px", borderLeft: "4px solid var(--accent-green)" }}>
          <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(16, 185, 129, 0.1)", color: "var(--accent-green)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <ArrowUpRight size={22} />
            </div>
            <div>
              <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase" }}>Strongest Category</span>
              <h3 style={{ fontSize: "1.3rem", fontWeight: "700", textTransform: "capitalize", margin: "4px 0 6px" }}>
                {strongestTopic?.topic?.replace(/-/g, " ") || "No Data"}
              </h3>
              <p style={{ fontSize: "1.05rem", fontWeight: "700", color: "var(--accent-green)" }}>
                {strongestTopic ? `${strongestTopic.accuracy}% Accuracy` : "N/A"}
              </p>
            </div>
          </div>
        </div>

        <div className="glass" style={{ padding: "30px", borderLeft: "4px solid var(--accent-red)" }}>
          <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(239, 68, 68, 0.1)", color: "var(--accent-red)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <ArrowDownRight size={22} />
            </div>
            <div>
              <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase" }}>Needs Focus Category</span>
              <h3 style={{ fontSize: "1.3rem", fontWeight: "700", textTransform: "capitalize", margin: "4px 0 6px" }}>
                {weakestTopic?.topic?.replace(/-/g, " ") || "No Data"}
              </h3>
              <p style={{ fontSize: "1.05rem", fontWeight: "700", color: "var(--accent-red)" }}>
                {weakestTopic ? `${weakestTopic.accuracy}% Accuracy` : "N/A"}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* TOPIC ACCURACY & HISTORY */}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1.4fr", gap: "30px" }}>
        
        {/* TOPIC ACCURACIES */}
        <div className="glass" style={{ padding: "30px" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "20px" }}>Topic Accuracy Breakdown</h2>
          
          {topicStats.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>No topic data available yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {topicStats.map((item, i) => (
                <div key={i}>
                  <div className="flex-between" style={{ marginBottom: "6px" }}>
                    <span style={{ textTransform: "capitalize", fontSize: "0.95rem", fontWeight: "600" }}>
                      {item.topic.replace(/-/g, " ")}
                    </span>
                    <span style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--accent-indigo)" }}>
                      {item.accuracy}%
                    </span>
                  </div>
                  <div className="progress-container" style={{ margin: "0", height: "6px" }}>
                    <div className="progress-fill-bar" style={{ width: `${item.accuracy}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* LOG HISTORY */}
        <div className="glass" style={{ padding: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
            <Activity size={20} style={{ color: "var(--accent-indigo)" }} />
            <h2 style={{ fontSize: "1.25rem", fontWeight: "700" }}>Past Attempt History</h2>
          </div>

          {loading ? (
            <p style={{ color: "var(--text-secondary)" }}>Loading history...</p>
          ) : results.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>No attempts recorded.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto", maxHeight: "420px", paddingRight: "6px" }}>
              {results.map((item, i) => {
                const percent = Math.round((item.score / item.totalQuestions) * 100);
                return (
                  <div 
                    key={i} 
                    className="flex-between"
                    style={{ 
                      padding: "16px", 
                      borderRadius: "16px", 
                      background: "rgba(255, 255, 255, 0.015)", 
                      border: "1px solid var(--border-card)"
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: "0.95rem", fontWeight: "600", textTransform: "capitalize" }}>
                        {item.topic.replace(/-/g, " ")}
                      </h4>
                      <small style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
                        {new Date(item.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "0.95rem", fontWeight: "700", color: percent >= 70 ? "var(--accent-green)" : percent >= 40 ? "var(--accent-yellow)" : "var(--accent-red)" }}>
                        {item.score}/{item.totalQuestions}
                      </span>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        {percent}% Acc
                      </div>
                    </div>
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

export default Profile;