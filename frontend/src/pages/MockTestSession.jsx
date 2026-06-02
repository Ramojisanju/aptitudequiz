import { useState, useEffect, useRef } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import { ChevronLeft, ArrowRight, ArrowLeft, Clock, Award, AlertCircle, HelpCircle, Star } from "lucide-react";

function MockTestSession() {
  const navigate = useNavigate();
  const { topicId } = useParams();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const count = Number(searchParams.get("count")) || 10;
  const timeLimit = Number(searchParams.get("time")) || 10;
  const difficulty = searchParams.get("difficulty") || "all";

  const storageKey =
    `mockUsed_${topicId}`;

  const [filtered, setFiltered] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60);
  const [loading, setLoading] = useState(false);
  const [savedQuestionIds, setSavedQuestionIds] = useState([]);
  
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:5000/api/mock/generate/${topicId}?limit=${count}&difficulty=${difficulty}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!response.ok) throw new Error("Failed to fetch questions");
        const data = await response.json();
        setFiltered(data);
      } catch (err) {
        console.error(err);
        alert("Failed to load questions");
      } finally {
        setLoadingQuestions(false);
      }
    };
    fetchQuestions();
  }, [topicId, count, difficulty]);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/users/bookmarks", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setSavedQuestionIds((data || []).map(qItem => qItem._id));
      } catch (err) {
        console.error(err);
      }
    };
    fetchSaved();
  }, []);

  const finishTestRef = useRef();

  const getCorrectAnswer = (question) => {
    if (question.correctAnswer && question.correctAnswer.trim() !== "") {
      return question.correctAnswer;
    }
    const found = question.options.find((opt) =>
      question.explanation?.toLowerCase().includes(opt.toLowerCase())
    );
    return found || question.options[0];
  };

  const finishTest = async () => {
    try {
      setLoading(true);

      let score = 0;

      filtered.forEach(
        (question, i) => {
          const correct = getCorrectAnswer(question);

          if (
            answers[i] === correct
          ) {
            score++;
          }
        }
      );

      const token =
        localStorage.getItem(
          "token"
        );

      const elapsedSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);

      const answersAnalysis = filtered.map((question, i) => {
        const correctAns = getCorrectAnswer(question);
        return {
          question: question.question,
          selectedAnswer: answers[i] || "No Answer",
          correctAnswer: correctAns,
          isCorrect: answers[i] === correctAns,
          explanation: question.explanation,
        };
      });

      await fetch(
        "http://localhost:5000/api/tests/save",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            topic: topicId,

            score,

            totalQuestions:
              filtered.length,

            answers: answersAnalysis,

            questions: filtered,

            timeTaken: elapsedSeconds,
          }),
        }
      );

      const newQuestions =
        filtered.map(
          (qItem) => qItem.question
        );

      localStorage.setItem(
        storageKey,
        JSON.stringify([
          ...storedQuestions,
          ...newQuestions,
        ])
      );

      navigate("/result", {
        state: {
          score,
          total:
            filtered.length,

          answers: answersAnalysis,

          isMockTest: true,

          timeTaken: elapsedSeconds,
        },
      });
    } catch (error) {
      console.log(error);

      alert(
        "Failed to save test"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    finishTestRef.current = finishTest;
  }, [answers, filtered]);

  useEffect(() => {
    if (loadingQuestions || filtered.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);

          finishTestRef.current();

          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () =>
      clearInterval(timer);
  }, [loadingQuestions, filtered]);

  const toggleBookmark = async () => {
    if (!q || !q._id) return;
    
    const isBookmarked = savedQuestionIds.includes(q._id);
    const method = isBookmarked ? "DELETE" : "POST";
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/users/bookmark/${q._id}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        setSavedQuestionIds(prev => 
          isBookmarked 
            ? prev.filter(id => id !== q._id)
            : [...prev, q._id]
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const storedQuestions =
    JSON.parse(
      localStorage.getItem(
        storageKey
      )
    ) || [];

  const handleSelect = (option) => {
    const updatedAnswers = [
      ...answers,
    ];

    updatedAnswers[index] =
      option;

    setAnswers(updatedAnswers);
  };

  const nextQuestion = () => {
    if (index + 1 < filtered.length) {
      setIndex(index + 1);
    }
  };

  const prevQuestion = () => {
    if (index > 0) {
      setIndex(index - 1);
    }
  };

  if (loadingQuestions) {
    return (
      <div className="page-center">
        <div className="glass" style={{ width: "100%", maxWidth: "420px", padding: "40px", textAlign: "center" }}>
          <h2 style={{ fontSize: "1.4rem", fontWeight: "700" }}>Generating Mock Test...</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "8px", fontSize: "0.9rem" }}>Loading fresh questions</p>
        </div>
      </div>
    );
  }

  if (filtered.length === 0) {
    localStorage.removeItem(
      storageKey
    );

    return (
      <div className="page-center">
        <div className="glass" style={{ width: "100%", maxWidth: "460px", padding: "40px", textAlign: "center" }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "20px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Award size={32} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "8px" }}>Mock Test Pool Reset</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5" }}>
            You have completed all questions in this topic. We have reset your mock history so you can generate new tests.
          </p>

          <button
            className="btn-primary"
            style={{ marginTop: "24px", width: "100%" }}
            onClick={() => navigate("/mock-test")}
          >
            Start Fresh Test
          </button>
        </div>
      </div>
    );
  }

  const q = filtered[index];

  if (!q) {
    return null;
  }

  const timerColor = timeLeft <= 60 ? "var(--accent-red)" : "var(--accent-yellow)";
  const isQuestionBookmarked = savedQuestionIds.includes(q._id);

  return (
    <div className="mock-session-layout">
      
      {/* LEFT PANEL: QUESTION PANEL */}
      <div className="mock-content-panel">
        
        <div className="glass" style={{ padding: "40px", minHeight: "480px", display: "flex", flexDirection: "column" }}>
          
          {/* HEADER ROW */}
          <div className="flex-between" style={{ marginBottom: "25px", borderBottom: "1px solid var(--border-card)", paddingBottom: "15px" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-indigo)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
              Exam Simulation
            </span>
            
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <button 
                onClick={toggleBookmark}
                className="btn-secondary"
                style={{ padding: "6px 8px", borderRadius: "8px", border: "none", background: "transparent" }}
                title={isQuestionBookmarked ? "Remove Bookmark" : "Bookmark Question"}
              >
                <Star 
                  size={18} 
                  fill={isQuestionBookmarked ? "var(--accent-yellow)" : "none"} 
                  style={{ color: isQuestionBookmarked ? "var(--accent-yellow)" : "var(--text-secondary)" }} 
                />
              </button>

              <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "600" }}>
                Question {index + 1} of {filtered.length}
              </span>
            </div>
          </div>

          {/* QUESTION TEXT */}
          <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", marginBottom: "30px", flexGrow: 1 }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px" }}>
              <HelpCircle size={18} />
            </div>
            <h2 style={{ fontSize: "1.2rem", fontWeight: "600", lineHeight: "1.6" }}>
              {q.question}
            </h2>
          </div>

          {/* OPTIONS LIST */}
          <div style={{ marginBottom: "40px" }}>
            {q.options.map((opt, i) => {
              const isSelected = answers[index] === opt;
              return (
                <button
                  key={i}
                  className={`quiz-option-btn ${isSelected ? "selected" : ""}`}
                  onClick={() => handleSelect(opt)}
                  style={{ marginBottom: "12px" }}
                >
                  <span>{opt}</span>
                  <div style={{ width: "18px", height: "18px", borderRadius: "50%", border: isSelected ? "5px solid var(--accent-indigo)" : "2px solid var(--border-card)", transition: "all 0.2s" }}></div>
                </button>
              );
            })}
          </div>

          {/* NAVIGATION FOOTER */}
          <div className="flex-between" style={{ borderTop: "1px solid var(--border-card)", paddingTop: "25px", marginTop: "auto" }}>
            <button
              onClick={prevQuestion}
              className="btn-secondary"
              disabled={index === 0}
              style={{ opacity: index === 0 ? 0.5 : 1 }}
            >
              <ArrowLeft size={16} />
              Previous
            </button>

            <button
              onClick={nextQuestion}
              className="btn-secondary"
              disabled={index + 1 === filtered.length}
              style={{ opacity: index + 1 === filtered.length ? 0.5 : 1 }}
            >
              Next
              <ArrowRight size={16} />
            </button>
          </div>

        </div>

      </div>

      {/* RIGHT PANEL: EXAM CONTROL PANEL */}
      <div className="mock-sidebar glass">
        
        {/* TIMER DISPLAY */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "18px", borderRadius: "16px", background: "rgba(255, 255, 255, 0.02)", border: `1px solid ${timeLeft <= 60 ? "rgba(239, 68, 68, 0.15)" : "var(--border-card)"}`, marginBottom: "30px", justifyContent: "center" }}>
          <Clock size={20} style={{ color: timerColor }} />
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: "500" }}>TIME REMAINING</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "800", color: timerColor, fontFamily: "monospace" }}>
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
            </div>
          </div>
        </div>

        {/* QUESTION PALETTE */}
        <h3 style={{ fontSize: "1rem", fontWeight: "700", color: "var(--text-secondary)", marginBottom: "8px" }}>Question Palette</h3>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "16px" }}>Click to navigate directly to any question</p>

        <div className="palette-grid" style={{ marginBottom: "35px" }}>
          {filtered.map((_, idx) => {
            const isCurrent = index === idx;
            const isAnswered = answers[idx] !== undefined && answers[idx] !== null;
            
            let btnClass = "palette-btn";
            if (isCurrent) btnClass += " active";
            else if (isAnswered) btnClass += " answered";

            return (
              <button
                key={idx}
                className={btnClass}
                onClick={() => setIndex(idx)}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* FINISH BUTTON */}
        <button
          onClick={() => {
            if (window.confirm("Are you sure you want to finish and submit your mock test?")) {
              finishTest();
            }
          }}
          className="btn-primary pulse-primary"
          style={{ width: "100%", padding: "16px", background: "linear-gradient(135deg, var(--accent-yellow), #d97706)" }}
        >
          {loading ? "Submitting..." : "Finish & Submit Exam"}
        </button>

        <button
          onClick={() => {
            if (window.confirm("Quit Mock Test? Your progress will not be saved.")) {
              navigate("/mock-test");
            }
          }}
          className="btn-secondary"
          style={{ width: "100%", marginTop: "12px", border: "1px dashed var(--accent-red)", color: "#fca5a5" }}
        >
          Cancel Test
        </button>

      </div>

    </div>
  );
}

export default MockTestSession;