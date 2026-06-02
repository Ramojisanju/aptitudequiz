import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronDown, ChevronUp, Star, Trash2, HelpCircle, AlertCircle } from "lucide-react";

function SavedQuestions() {
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/users/bookmarks", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setBookmarks(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeBookmark = async (e, questionId) => {
    e.stopPropagation(); // Prevent accordion toggling when clicking delete icon
    if (!window.confirm("Remove this question from bookmarks?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/users/bookmark/${questionId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        setBookmarks(prev => prev.filter(q => q._id !== questionId));
        setExpandedIndex(null);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to unsave question");
    }
  };

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  return (
    <div className="container" style={{ padding: "40px 24px", maxWidth: "800px" }}>
      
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
          <h1 className="title-main" style={{ fontSize: "2.2rem" }}>Saved Questions</h1>
          <p className="subtitle">Review and practice bookmarked questions and explanations</p>
        </div>
      </div>

      {/* LIST PANEL */}
      {loading ? (
        <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>Loading bookmarks...</p>
      ) : bookmarks.length === 0 ? (
        <div className="glass" style={{ padding: "50px", textAlign: "center" }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "20px", background: "rgba(245, 158, 11, 0.15)", color: "var(--accent-yellow)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Star size={32} fill="var(--accent-yellow)" />
          </div>
          <h2 style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "8px" }}>No Bookmarked Questions</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5", maxWidth: "400px", margin: "0 auto" }}>
            Click the star icon during your Quiz or Mock Test sessions to save difficult questions here for revision.
          </p>
          <button onClick={() => navigate("/topics")} className="btn-primary" style={{ marginTop: "24px" }}>
            Explore Topics
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {bookmarks.map((q, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div
                key={idx}
                className="glass result-item-card"
                onClick={() => toggleExpand(idx)}
                style={{ 
                  padding: "20px 24px", 
                  marginTop: "0",
                  background: "rgba(255, 255, 255, 0.015)",
                  borderLeft: "4px solid var(--accent-indigo)"
                }}
              >
                
                {/* HEADER TITLE */}
                <div className="flex-between">
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
                    <Star size={18} fill="var(--accent-indigo)" style={{ color: "var(--accent-indigo)", flexShrink: 0 }} />
                    <span style={{ fontWeight: "600", fontSize: "0.95rem", textTransform: "capitalize", color: "var(--text-secondary)" }}>
                      {q.topic.replace(/-/g, " ")} • Q{idx + 1}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <button 
                      onClick={(e) => removeBookmark(e, q._id)}
                      className="btn-secondary"
                      style={{ padding: "6px 8px", borderRadius: "8px", border: "none", background: "transparent" }}
                      title="Unsave Question"
                    >
                      <Trash2 size={16} style={{ color: "var(--accent-red)" }} />
                    </button>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                {/* EXPANDABLE BODY */}
                {isExpanded && (
                  <div 
                    style={{ 
                      marginTop: "20px", 
                      paddingTop: "15px", 
                      borderTop: "1px dashed var(--border-card)",
                      animation: "slideInUp 0.25s ease"
                    }}
                    onClick={(e) => e.stopPropagation()} // Prevent toggling accordion on body click
                  >
                    
                    {/* QUESTION TEXT */}
                    <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "20px" }}>
                      <HelpCircle size={18} style={{ color: "var(--accent-indigo)", marginTop: "2px", flexShrink: 0 }} />
                      <p style={{ fontSize: "1.05rem", lineHeight: "1.6", fontWeight: "500" }}>
                        {q.question}
                      </p>
                    </div>

                    {/* OPTIONS DISPLAY */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = opt === q.correctAnswer;
                        return (
                          <div 
                            key={oIdx}
                            style={{ 
                              padding: "12px 16px", 
                              borderRadius: "10px", 
                              background: isCorrect ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.01)", 
                              border: isCorrect ? "1px solid var(--accent-green)" : "1px solid var(--border-card)",
                              color: isCorrect ? "#a7f3d0" : "var(--text-primary)",
                              fontSize: "0.95rem"
                            }}
                          >
                            <span style={{ fontSize: "0.75rem", color: isCorrect ? "var(--accent-green)" : "var(--text-secondary)", display: "block" }}>
                              OPTION {String.fromCharCode(65 + oIdx)}
                            </span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>

                    {/* EXPLANATION DETAIL */}
                    <div style={{ padding: "16px 20px", borderRadius: "12px", background: "rgba(245, 158, 11, 0.04)", border: "1px solid rgba(245, 158, 11, 0.12)" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--accent-yellow)", fontWeight: "700", display: "block", marginBottom: "6px" }}>CONCEPT EXPLANATION</span>
                      <p style={{ fontSize: "0.9rem", color: "var(--text-primary)", lineHeight: "1.5" }}>
                        {q.explanation}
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
  );
}

export default SavedQuestions;
