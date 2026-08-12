import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/DashboardContent.css";
import "../styles/TakeTestPage.css";

/* =========================
   ONE backend base URL
   ========================= */
const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

/* =========================
   Small helpers
   ========================= */
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s);

const letterToIndex = (s) => {
  const m = String(s ?? "").trim().toLowerCase();
  return "abcd".indexOf(m);
};

const findCorrectIndex = (q) => {
  if (typeof q?.correctIndex === "number") return q.correctIndex;
  if (typeof q?.answerIndex === "number") return q.answerIndex;
  const byLetter = letterToIndex(q?.answer);
  if (byLetter >= 0) return byLetter;
  const opts = Array.isArray(q?.options) ? q.options : [];
  return opts.findIndex(
    (o) =>
      String(o).trim().toLowerCase() ===
      String(q?.answer ?? "").trim().toLowerCase()
  );
};

const getAuth = () => {
  try {
    const a = localStorage.getItem("auth");
    if (a) {
      const v = JSON.parse(a);
      if (v && (v.uid || v.email)) return v;
    }
    const su =
      localStorage.getItem("sucauser") || localStorage.getItem("suca:user");
    const role =
      localStorage.getItem("sucarole") ||
      localStorage.getItem("suca:role") ||
      "student";
    if (su) {
      const u = JSON.parse(su);
      if (u && (u.uid || u.email)) return { uid: u.uid, email: u.email, role };
    }
  } catch {}
  return {};
};

/* =========================
   Component
   ========================= */
export default function TakeTestPage() {
  // Identity (for submit payload + Student ID display)
  const [uid, setUid] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [studentId, setStudentId] = useState(""); // S###

  // Subjects / Topics
  const [subjects, setSubjects] = useState([]); // [{ name, units:[...] }]
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const topicsList = useMemo(() => {
    const s = subjects.find((x) => x.name === subject);
    return (s && Array.isArray(s.units) ? s.units : []).filter(Boolean);
  }, [subject, subjects]);

  const [difficulty, setDifficulty] = useState("Medium");

  // UI state
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Q&A state
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // { q1: 2, q2: 0, ... }
  const [answerKey, setAnswerKey] = useState({}); // { q1: 2, ... }
  const [scoreMessage, setScoreMessage] = useState("");
  const [showQuestions, setShowQuestions] = useState(false);

  /* 1) Load current user + resolve Student ID (S###) */
  useEffect(() => {
    (async () => {
      const auth = getAuth();
      setUid(auth.uid || "");
      setEmail(auth.email || "");
      setRole(auth.role || "student");

      try {
        // resolve S### from backend if available
        let qp = "";
        if (auth.uid) qp = `uid=${encodeURIComponent(auth.uid)}`;
        else if (auth.email) qp = `email=${encodeURIComponent(auth.email)}`;

        if (qp) {
          const res = await fetch(`${API_BASE}/api/recommendations/me?${qp}`, {
            credentials: "include",
          });
          if (res.ok) {
            const { student_id } = await res.json();
            setStudentId(student_id || auth.uid || "");
          } else {
            setStudentId(auth.uid || "");
          }
        } else {
          setStudentId(auth.uid || "");
        }
      } catch {
        setStudentId(auth.uid || "");
      }
    })();
  }, []);

  /* 2) Load subjects for dropdowns */
  const fetchSubjects = async () => {
    setLoadingSubjects(true);
    try {
      const res = await axios.get(`${API_BASE}/api/subjects`, {
        withCredentials: true,
      });
      const subs = Array.isArray(res.data?.subjects)
        ? res.data.subjects
        : Array.isArray(res.data)
        ? res.data
        : [];
      setSubjects(subs);

      if (subs.length > 0) {
        const defSubj = subs[0].name || "";
        setSubject(defSubj);
        const units = Array.isArray(subs[0].units) ? subs[0].units : [];
        setTopic(units[0] || "");
      } else {
        setSubject("");
        setTopic("");
      }
    } catch (e) {
      console.error("Failed to load subjects:", e);
      const msg =
        e?.response?.data?.detail ||
        e?.message ||
        "Failed to load subjects (network/CORS?)";
      alert(`Failed to load subjects: ${msg}`);
    } finally {
      setLoadingSubjects(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  /* 3) Keep topic in sync when subject changes */
  useEffect(() => {
    if (!topicsList.includes(topic)) {
      setTopic(topicsList[0] || "");
    }
  }, [topicsList]); // eslint-disable-line

  /* 4) Generate questions */
  const handleGenerateQuestions = async () => {
    if (!studentId || !subject || !topic || !difficulty) {
      alert("Please complete all fields");
      return;
    }
    setGenerating(true);
    try {
      const payload = {
        student_id: studentId,
        subject,
        topic,
        difficulty: cap(difficulty),
      };
      const res = await axios.post(`${API_BASE}/api/generate-from-file`, payload, {
        withCredentials: true,
      });

      const fetched = Array.isArray(res.data?.questions)
        ? res.data.questions
        : [];
      if (fetched.length === 0) throw new Error("No questions returned");

      // Store questions
      setQuestions(fetched);

      // Build answer key for q1..qn
      const key = {};
      fetched.forEach((q, i) => {
        key[`q${i + 1}`] = findCorrectIndex(q);
      });
      setAnswerKey(key);
      setAnswers({});
      setShowQuestions(true);
      setScoreMessage("");
    } catch (e) {
      console.error("Generate error:", e);
      const detail =
        e?.response?.data?.detail ||
        e?.response?.data ||
        e?.message ||
        "Unknown error";
      alert(`Failed to generate questions: ${detail}`);
    } finally {
      setGenerating(false);
    }
  };

  /* 5) Save answers */
  const handleOptionChange = (qid, idx) => {
    setAnswers((prev) => ({ ...prev, [qid]: Number(idx) }));
  };

  /* 6) Submit test */
  const handleSubmit = async () => {
    if (questions.length === 0) return alert("No questions");
    if (Object.keys(answers).length !== questions.length)
      return alert("Answer all questions");

    const payload = {
      studentId, // canonical S###
      originalStudentId: uid,
      email,
      role,
      subject,
      topic,
      difficulty: cap(difficulty),
      topics: [subject, topic], // subject + a single topic
      answers, // { q1: 2, ... }
      answer_key: answerKey, // { q1: 2, ... }
      questions: questions.map((q, i) => ({
        qid: `q${i + 1}`,
        text: q.question,
        options: q.options,
      })),
    };

    setSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE}/api/submit-test`, payload, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      });
      setScoreMessage(res.data?.message || "Test submitted successfully!");
    } catch (e) {
      console.error("Submit error:", e);
      const msg =
        e?.response?.data?.detail || e?.message || "Unknown submit error";
      alert(`Submission failed: ${msg}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    setShowQuestions(false);
    setQuestions([]);
    setAnswers({});
    setAnswerKey({});
    setScoreMessage("");
  };

  /* =========================
     UI
     ========================= */
  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />
        
        <div className="student-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Take a Test</h1>
            <p className="welcome-subtitle">Choose subject, topic, and difficulty</p>
          </div>

          {!showQuestions && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Test Settings</h2>
              </div>
              
              <div className="form-grid-vertical">
                {/* Student ID (read-only) */}
                <div className="form-group">
                  <label htmlFor="studentId">Student ID</label>
                  <input
                    id="studentId"
                    className="form-input"
                    type="text"
                    value={studentId}
                    disabled
                    placeholder="S###"
                  />
                </div>

                {/* Subject */}
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <select
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={loadingSubjects || subjects.length === 0}
                    className="form-select"
                  >
                    {subjects.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Topic */}
                <div className="form-group">
                  <label htmlFor="topic">Topic</label>
                  <select
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    disabled={loadingSubjects || topicsList.length === 0}
                    className="form-select"
                  >
                    {topicsList.map((t, i) => (
                      <option key={`${t}-${i}`} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Difficulty */}
                <div className="form-group">
                  <label htmlFor="difficulty">Difficulty</label>
                  <select
                    id="difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="form-select"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="actions-buttons">
                <button
                  className="dashboard-btn primary"
                  onClick={handleGenerateQuestions}
                  disabled={
                    generating ||
                    loadingSubjects ||
                    !subject ||
                    !topic ||
                    !studentId
                  }
                >
                  {generating ? "Generating Questions..." : "Generate Questions"}
                </button>

                <button
                  type="button"
                  className="dashboard-btn secondary"
                  onClick={fetchSubjects}
                  disabled={loadingSubjects}
                >
                  Refresh Subjects
                </button>
              </div>
            </div>
          )}

          {showQuestions && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Answer All Questions</h2>
              </div>

              <div className="question-list">
                {questions.map((q, idx) => {
                  const qid = `q${idx + 1}`;
                  return (
                    <div className="question-card" key={qid}>
                      <div className="question-number">Question {idx + 1}</div>
                      <p className="question-text">{q.question}</p>
                      <div className="options-list">
                        {(q.options || []).map((opt, optIdx) => (
                          <label className="option-label" key={optIdx}>
                            <input
                              type="radio"
                              name={qid}
                              value={optIdx}
                              checked={answers[qid] === optIdx}
                              onChange={() => handleOptionChange(qid, optIdx)}
                              className="option-radio"
                            />
                            <span className="option-text">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="actions-buttons">
                <button
                  className="dashboard-btn primary"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Test"}
                </button>
                <button className="dashboard-btn secondary" onClick={handleBack}>
                  Back to Test
                </button>
              </div>

              {scoreMessage && (
                <div className="score-message">
                  <div className="score-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span>{scoreMessage}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}