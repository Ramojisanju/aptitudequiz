import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  BookOpen,
  Brain,
  Trophy,
  User,
  LogOut,
  ChevronRight,
  Sparkles,
  Activity,
  ArrowRight,
  Star,
  AlertCircle
} from "lucide-react";

function Home() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        console.error("Error fetching results:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // CALCULATE STATS
  const totalTests = results.length;
  const totalQuestions = results.reduce((acc, item) => acc + item.totalQuestions, 0);
  const totalScore = results.reduce((acc, item) => acc + item.score, 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const bestScore = results.length > 0 ? Math.max(...results.map((r) => r.score)) : 0;

  return (
    <div className="container" style={{ padding: "40px 24px" }}>
      
      {/* TOP NAVBAR */}
      <div className="flex-between" style={{ marginBottom: "40px" }}>
        <div>
          <h1 className="title-main" style={{ fontSize: "2.4rem", fontWeight: "800" }}>
            Aptitude Dashboard
          </h1>
          <p className="subtitle">
            Welcome back, <span style={{ color: "var(--accent-indigo)", fontWeight: "600" }}>{user?.name || "User"}</span>!
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button 
            onClick={() => navigate("/leaderboard")} 
            className="btn-secondary" 
            style={{ padding: "10px 16px", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <Trophy size={16} style={{ color: "var(--accent-yellow)" }} />
            Leaderboard
          </button>
          
          <button 
            onClick={() => navigate("/saved-questions")} 
            className="btn-secondary" 
            style={{ padding: "10px 16px", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <Star size={16} style={{ color: "var(--accent-indigo)" }} />
            Saved
          </button>

          <button 
            onClick={handleLogout} 
            className="btn-danger"
            style={{ padding: "10px 16px", fontSize: "0.9rem" }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      {/* HERO SECTION */}
      <div 
        className="glass" 
        style={{ 
          padding: "45px", 
          marginBottom: "35px",
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(56, 189, 248, 0.05) 100%)",
          borderColor: "rgba(99, 102, 241, 0.25)",
          boxShadow: "var(--shadow-lg), 0 0 30px rgba(99, 102, 241, 0.05)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{ position: "relative", zIndex: 1, maxWidth: "650px" }}>
          
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-blue)", border: "1px solid rgba(99, 102, 241, 0.25)", padding: "6px 14px", borderRadius: "999px", fontSize: "0.85rem", fontWeight: "600", marginBottom: "20px" }}>
            <Sparkles size={14} />
            Learning Mode Active
          </div>

          <h2 style={{ fontSize: "2.5rem", fontWeight: "800", lineHeight: "1.2", marginBottom: "12px" }}>
            Master Quantitative & Logical Aptitude
          </h2>
          <p style={{ color: "var(--text-secondary)", lineHeight: "1.6", marginBottom: "28px" }}>
            Practice questions curated from standard patterns, attempt timed mock tests, and get real-time detailed analytics to score higher in your assessments.
          </p>
          
          <div style={{ display: "flex", gap: "16px" }}>
            <button 
              onClick={() => navigate("/topics")} 
              className="btn-primary"
              style={{ padding: "16px 32px" }}
            >
              Start Practice
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        
        {/* Glow Decor */}
        <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px", borderRadius: "50%", background: "var(--accent-indigo)", filter: "blur(80px)", opacity: 0.3 }}></div>
      </div>

      {/* QUICK STATS GRID */}
      <div className="grid-cols-4" style={{ marginBottom: "35px" }}>
        
        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Average Accuracy</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(16, 185, 129, 0.1)", color: "var(--accent-green)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Trophy size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{accuracy}%</h3>
          <div className="progress-container" style={{ height: "4px", marginTop: "12px", marginBottom: "0" }}>
            <div className="progress-fill-bar" style={{ width: `${accuracy}%`, background: "var(--accent-green)" }}></div>
          </div>
        </div>

        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Questions Answered</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(56, 189, 248, 0.1)", color: "var(--accent-blue)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{totalQuestions}</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Across all sessions</p>
        </div>

        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Tests Attempted</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Brain size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{totalTests}</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Practice + Mock modes</p>
        </div>

        <div className="glass" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "500" }}>Best Mock Score</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(245, 158, 11, 0.1)", color: "var(--accent-yellow)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Trophy size={18} />
            </div>
          </div>
          <h3 style={{ fontSize: "2rem", fontWeight: "800" }}>{bestScore}/10</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Maximum accuracy record</p>
        </div>

      </div>

      {/* DUAL COLUMNS: ACTIONS & RECENT ACTIVITY */}
      <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.2fr", gap: "30px" }}>
        
        {/* LEFT COLUMN: FEATURES */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          <div className="glass glass-interactive" style={{ padding: "30px", display: "flex", gap: "24px", alignItems: "flex-start" }}>
            <div style={{ width: "54px", height: "54px", borderRadius: "16px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <BookOpen size={26} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: "0.8rem", color: "var(--accent-indigo)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>Practice Mode</span>
              <h3 style={{ fontSize: "1.4rem", fontWeight: "700", margin: "4px 0 8px" }}>Topic-wise Practice</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5", marginBottom: "20px" }}>
                Solve aptitude questions grouped by core categories. Review explanations step-by-step with no timers, allowing you to learn concepts at your own pace.
              </p>
              <button onClick={() => navigate("/topics")} className="btn-secondary">
                Explore Topics
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="glass glass-interactive" style={{ padding: "30px", display: "flex", gap: "24px", alignItems: "flex-start" }}>
            <div style={{ width: "54px", height: "54px", borderRadius: "16px", background: "rgba(56, 189, 248, 0.15)", color: "var(--accent-blue)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Brain size={26} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: "0.8rem", color: "var(--accent-blue)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>Timed assessment</span>
              <h3 style={{ fontSize: "1.4rem", fontWeight: "700", margin: "4px 0 8px" }}>Timed Mock Exams</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5", marginBottom: "20px" }}>
                Simulate real test environments with strict timers. Answers are locked until completion, followed by an in-depth score analysis.
              </p>
              <button onClick={() => navigate("/mock-test")} className="btn-secondary" style={{ borderColor: "rgba(56, 189, 248, 0.25)" }}>
                Configure Test
                <ArrowRight size={16} style={{ color: "var(--accent-blue)" }} />
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: RECENT TESTS */}
        <div className="glass" style={{ padding: "30px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
            <Activity size={20} style={{ color: "var(--accent-indigo)" }} />
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700" }}>Recent Activity</h3>
          </div>

          {loading ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Loading activity...</p>
          ) : results.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-secondary)" }}>
              <Trophy size={36} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
              <p style={{ fontSize: "0.95rem" }}>No tests completed yet.</p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Start practicing to see logs!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
              {results.slice(0, 3).map((item, i) => {
                const percent = Math.round((item.score / item.totalQuestions) * 100);
                return (
                  <div 
                    key={i} 
                    className="flex-between"
                    style={{ 
                      padding: "16px", 
                      borderRadius: "16px", 
                      background: "rgba(255, 255, 255, 0.02)", 
                      border: "1px solid var(--border-card)"
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: "0.95rem", fontWeight: "600", textTransform: "capitalize" }}>
                        {item.topic.replace(/-/g, " ")}
                      </h4>
                      <small style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
                        {new Date(item.createdAt).toLocaleDateString()}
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
              
              <button 
                onClick={() => navigate("/profile")}
                className="btn-secondary"
                style={{ width: "100%", marginTop: "auto", padding: "12px" }}
              >
                View Full Profile
                <User size={16} />
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Home;