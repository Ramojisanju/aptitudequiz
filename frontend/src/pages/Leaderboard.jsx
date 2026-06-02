import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Trophy, Medal, Users } from "lucide-react";

function Leaderboard() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/users/leaderboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setList(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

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
          <h1 className="title-main" style={{ fontSize: "2.2rem" }}>Global Leaderboard</h1>
          <p className="subtitle">Rankings based on overall accuracy across all sessions</p>
        </div>
      </div>

      {/* LEADERS BOARD CARD */}
      <div className="glass" style={{ padding: "35px" }}>
        
        {loading ? (
          <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>Loading standings...</p>
        ) : list.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-secondary)" }}>
            <Users size={48} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
            <p>No statistics logged yet.</p>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Attempt some tests to initialize rankings!</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            
            {/* TABLE HEADER */}
            <div 
              className="flex-between" 
              style={{ 
                padding: "10px 16px", 
                borderBottom: "1px solid var(--border-card)", 
                color: "var(--text-secondary)",
                fontSize: "0.85rem",
                fontWeight: "600"
              }}
            >
              <div style={{ display: "flex", gap: "24px" }}>
                <span style={{ width: "40px" }}>RANK</span>
                <span>USERNAME</span>
              </div>
              <div style={{ display: "flex", gap: "40px", textAlign: "right" }}>
                <span style={{ width: "80px" }}>TESTS</span>
                <span style={{ width: "80px" }}>ACCURACY</span>
              </div>
            </div>

            {/* LIST ENTRIES */}
            {list.map((item, idx) => {
              const rank = idx + 1;
              const isTop3 = rank <= 3;
              const medalColor = rank === 1 ? "#fbbf24" : rank === 2 ? "#94a3b8" : "#d97706"; // Gold, Silver, Bronze

              return (
                <div 
                  key={idx}
                  className="flex-between"
                  style={{
                    padding: "18px 16px",
                    borderRadius: "16px",
                    background: isTop3 ? "rgba(99, 102, 241, 0.04)" : "rgba(255, 255, 255, 0.01)",
                    border: isTop3 ? "1px solid rgba(99, 102, 241, 0.15)" : "1px solid var(--border-card)",
                    transition: "all 0.2s"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                    {/* RANK POSITION */}
                    <div style={{ width: "40px", display: "flex", alignItems: "center" }}>
                      {rank === 1 ? (
                        <Trophy size={20} style={{ color: medalColor }} />
                      ) : isTop3 ? (
                        <Medal size={20} style={{ color: medalColor }} />
                      ) : (
                        <span style={{ fontWeight: "700", color: "var(--text-secondary)", marginLeft: "4px" }}>{rank}</span>
                      )}
                    </div>
                    
                    {/* NAME */}
                    <span style={{ fontWeight: isTop3 ? "700" : "500", fontSize: "0.95rem" }}>
                      {item.name}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "40px", textAlign: "right", alignItems: "center" }}>
                    {/* TESTS COUNT */}
                    <span style={{ width: "80px", color: "var(--text-secondary)", fontWeight: "500", fontSize: "0.95rem" }}>
                      {item.totalTests}
                    </span>
                    
                    {/* ACCURACY */}
                    <span style={{ width: "80px", fontWeight: "800", color: item.accuracy >= 70 ? "var(--accent-green)" : item.accuracy >= 40 ? "var(--accent-yellow)" : "var(--accent-red)", fontSize: "1.05rem" }}>
                      {item.accuracy}%
                    </span>
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>

    </div>
  );
}

export default Leaderboard;
