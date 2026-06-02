import { useState, useEffect } from "react";
import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { ChevronLeft, ArrowRight, HelpCircle, Check, X, AlertCircle, Star } from "lucide-react";

function QuizSession() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const count = Number(searchParams.get("count")) || 10;
  const difficulty = searchParams.get("difficulty") || "all";

  const storageKey =
    `practiceUsed_${topicId}`;

  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [userAnswers, setUserAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savedQuestionIds, setSavedQuestionIds] = useState([]);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/questions?topic=${topicId}&difficulty=${difficulty}`);
        if (!response.ok) throw new Error("Failed to fetch questions");
        const data = await response.json();
        setQuestions(data);
      } catch (err) {
        console.error(err);
        alert("Failed to load questions");
      } finally {
        setLoadingQuestions(false);
      }
    };
    fetchQuestions();
  }, [topicId, difficulty]);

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

  const usedQuestions =
    JSON.parse(
      localStorage.getItem(
        storageKey
      )
    ) || [];

  const filtered = questions
    .filter(
      (qItem) =>
        !usedQuestions.includes(
          qItem.question
        )
    )
    .slice(0, count);

  const q = filtered[index];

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

  const getCorrectAnswer = (
    question
  ) => {
    if (
      question.correctAnswer &&
      question.correctAnswer.trim() !==
        ""
    ) {
      return question.correctAnswer;
    }

    const found =
      question.options.find((opt) =>
        question.explanation
          ?.toLowerCase()
          .includes(
            opt.toLowerCase()
          )
      );

    return (
      found || question.options[0]
    );
  };

  const correctAnswer = q
    ? getCorrectAnswer(q)
    : "";

  const handleSelect = (option) => {
    if (answered) return;

    setSelected(option);
    setAnswered(true);

    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[index] = option;
      return copy;
    });

    if (option === correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const nextQuestion = async () => {
    if (index + 1 < filtered.length) {
      setSelected(null);
      setAnswered(false);
      setIndex(index + 1);
    } else {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const finalScore = score;

        const answersAnalysis = filtered.map((qItem, idx) => {
          const selectedAnswer = idx === index ? selected : userAnswers[idx];
          const correctAns = getCorrectAnswer(qItem);
          return {
            question: qItem.question,
            selectedAnswer: selectedAnswer || "No Answer",
            correctAnswer: correctAns,
            isCorrect: selectedAnswer === correctAns,
            explanation: qItem.explanation,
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
              score: finalScore,
              totalQuestions: filtered.length,
              answers: answersAnalysis,
              questions: filtered,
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
            ...usedQuestions,
            ...newQuestions,
          ])
        );

        navigate("/result", {
          state: {
            score: finalScore,
            total: filtered.length,
            answers: answersAnalysis,
          },
        });
      } catch (error) {
        console.log(error);
        alert(
          "Failed to save result"
        );
      } finally {
        setLoading(false);
      }
    }
  };

  if (loadingQuestions) {
    return (
      <div className="page-center">
        <div className="glass" style={{ width: "100%", maxWidth: "420px", padding: "40px", textAlign: "center" }}>
          <h2 style={{ fontSize: "1.4rem", fontWeight: "700" }}>Loading Questions...</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "8px", fontSize: "0.9rem" }}>Fetching from MongoDB</p>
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
            <AlertCircle size={32} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "8px" }}>Practice Pool Completed</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5" }}>
            You have answered all available questions in this topic. We have reset your history so you can practice again!
          </p>

          <button
            className="btn-primary"
            style={{ marginTop: "24px", width: "100%" }}
            onClick={() => navigate("/topics")}
          >
            Start Again
          </button>
        </div>
      </div>
    );
  }

  if (!q) {
    return null;
  }

  const progressPercent = ((index + 1) / filtered.length) * 100;
  const isQuestionBookmarked = savedQuestionIds.includes(q._id);

  return (
    <div className="page-center" style={{ padding: "24px" }}>
      <div className="glass" style={{ width: "100%", maxWidth: "680px", padding: "40px" }}>
        
        {/* HEADER BAR */}
        <div className="flex-between" style={{ marginBottom: "15px" }}>
          <button 
            onClick={() => {
              if (window.confirm("Are you sure you want to quit this practice session?")) {
                navigate("/topics");
              }
            }} 
            className="btn-secondary"
            style={{ padding: "8px 12px", borderRadius: "10px", fontSize: "0.85rem" }}
          >
            <ChevronLeft size={16} />
            Quit Practice
          </button>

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

        {/* PROGRESS BAR */}
        <div className="progress-container" style={{ margin: "10px 0 30px" }}>
          <div className="progress-fill-bar" style={{ width: `${progressPercent}%` }}></div>
        </div>

        {/* QUESTION TEXT */}
        <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", marginBottom: "30px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "rgba(99, 102, 241, 0.15)", color: "var(--accent-indigo)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px" }}>
            <HelpCircle size={18} />
          </div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "600", lineHeight: "1.6" }}>
            {q.question}
          </h2>
        </div>

        {/* OPTIONS LIST */}
        <div style={{ marginBottom: "30px" }}>
          {q.options.map((opt, i) => {
            const isSelected = selected === opt;
            const isCorrectOption = opt === correctAnswer;
            
            let btnClass = "quiz-option-btn";
            if (answered) {
              if (isCorrectOption) btnClass += " correct";
              else if (isSelected) btnClass += " incorrect";
            } else if (isSelected) {
              btnClass += " selected";
            }

            return (
              <button
                key={i}
                className={btnClass}
                onClick={() => handleSelect(opt)}
                disabled={answered}
              >
                <span>{opt}</span>
                {answered && isCorrectOption && <Check size={18} style={{ color: "var(--accent-green)" }} />}
                {answered && isSelected && !isCorrectOption && <X size={18} style={{ color: "var(--accent-red)" }} />}
              </button>
            );
          })}
        </div>

        {/* EXPLANATION PANEL */}
        {answered && (
          <div className="explanation-card" style={{ marginBottom: "30px" }}>
            <h4 style={{ color: "var(--accent-yellow)", fontSize: "0.95rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px" }}>
              Concept Explanation
            </h4>
            <p style={{ color: "var(--text-primary)", fontSize: "0.95rem", lineHeight: "1.6", marginBottom: "12px" }}>
              {q.explanation}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--accent-green)", fontWeight: "600", fontSize: "0.9rem" }}>
              <Check size={16} />
              Correct Choice: {correctAnswer}
            </div>
          </div>
        )}

        {/* ACTION TRIGGER */}
        {answered && (
          <button
            className="btn-primary"
            style={{ width: "100%" }}
            onClick={nextQuestion}
          >
            {loading
              ? "Saving..."
              : index + 1 === filtered.length
              ? "Finish Practice"
              : "Next Question"}
            <ArrowRight size={16} />
          </button>
        )}

      </div>
    </div>
  );
}

export default QuizSession;