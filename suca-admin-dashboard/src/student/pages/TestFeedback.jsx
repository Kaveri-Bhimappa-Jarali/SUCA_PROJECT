// import React, { useEffect, useMemo, useState } from "react";
// import Sidebar from "../components/Sidebar";
// import Navbar from "../components/Navbar";
// import "../styles/DashboardContent.css";

// /** ---------- Config ---------- */
// const API_BASE = "http://127.0.0.1:8000";

// /** Read whatever your login stored */
// const getAuth = () => {
//   try {
//     const a = JSON.parse(localStorage.getItem("auth") || "{}");
//     if (a?.uid || a?.email) return a;

//     const b = JSON.parse(localStorage.getItem("sucauser") || "{}");
//     if (b?.uid || b?.email)
//       return { uid: b.uid, email: b.email, role: b.role || "student" };

//     const c = JSON.parse(localStorage.getItem("suca:user") || "{}");
//     if (c?.uid || c?.email) return c;
//   } catch {}
//   return {};
// };

// const fmtDate = (val) => {
//   if (!val) return "—";
//   const d = new Date(val);
//   return isNaN(d.getTime())
//     ? "—"
//     : d.toLocaleDateString() + ", " + d.toLocaleTimeString();
// };

// /** Safer number → percent 0..100 (rounded) */
// const pct = (n) => Math.max(0, Math.min(100, Math.round(Number(n || 0))));

// /** ---------- Helpers to normalize server data ---------- */
// function buildUiFromRawDoc(rawDoc) {
//   // rawDoc is the Mongo document your /api/tests/{id} returns inside { raw: doc }
//   if (!rawDoc) return null;

//   const ak = rawDoc.answer_key || {};
//   const ans = rawDoc.answers || {};
//   const qs = Array.isArray(rawDoc.questions) ? rawDoc.questions : [];

//   // Build details like your FastAPI helper does
//   const details = qs.map((q, idx) => {
//     const qid = `q${idx + 1}`;
//     const options = Array.isArray(q?.options) ? q.options : [];
//     const selected = ans[qid];
//     const correct = ak[qid];
//     return {
//       qid,
//       question: q?.question,
//       options,
//       yourIndex: selected,
//       correctIndex: correct,
//       is_correct: selected === correct,
//       explanation: q?.explanation || "",
//     };
//   });

//   // Compute totals
//   const total = Number(
//     rawDoc.questionCount || Object.keys(ak).length || details.length || 0
//   );
//   const correct = details.reduce((c, d) => c + (d.is_correct ? 1 : 0), 0);
//   // If server already had a score, use it; else compute %
//   const score =
//     rawDoc.score != null
//       ? Number(rawDoc.score)
//       : total
//       ? Math.round((correct / total) * 100)
//       : 0;

//   return {
//     id: String(rawDoc._id || ""),
//     studentId: rawDoc.studentId || "",
//     subject: rawDoc.subject || "",
//     topic: rawDoc.topic || "",
//     difficulty: rawDoc.difficulty || "",
//     createdAt: rawDoc.createdAt,
//     total,
//     correct,
//     score,
//     details,
//     questions: qs,
//     answers: ans,
//     answer_key: ak,
//   };
// }

// /** ---------- Component ---------- */
// export default function TestFeedback() {
//   const [loading, setLoading] = useState(false);
//   const [loadingPrevious, setLoadingPrevious] = useState(false);
//   const [err, setErr] = useState("");
//   const [data, setData] = useState(null);
//   const [previousTests, setPreviousTests] = useState([]);
//   const [selectedTestId, setSelectedTestId] = useState("latest");
//   const [hoverStates, setHoverStates] = useState({});

//   /** Fetch previous tests for dropdown */
//   useEffect(() => {
//     const ctrl = new AbortController();
//     (async () => {
//       setLoadingPrevious(true);
//       try {
//         const auth = getAuth();
//         const qs = new URLSearchParams();
//         if (auth?.uid) qs.set("uid", auth.uid);
//         if (auth?.email) qs.set("email", auth.email);
//         if (auth?.studentId) qs.set("student_id", auth.studentId);

//         const url = `${API_BASE}/api/tests/recent?${qs.toString()}&limit=20`;
//         const res = await fetch(url, {
//           credentials: "include",
//           signal: ctrl.signal,
//         });
//         if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

//         const json = await res.json();
//         const tests = (json.recent || []).map((t) => ({
//           id: String(t.id), // server id, used for fetching a specific result
//           keyId: String(t.id), // keep same for clarity
//           subject: t.subject,
//           topic: t.topic,
//           score: t.score,
//           correct: t.correct,
//           total: t.total,
//           difficulty: t.difficulty,
//           createdAt: t.createdAt,
//           studentId: t.studentId,
//         }));
//         setPreviousTests(tests);
//       } catch (e) {
//         if (e.name !== "AbortError") {
//           setErr(e.message || "Could not load previous tests.");
//         }
//       } finally {
//         setLoadingPrevious(false);
//       }
//     })();
//     return () => ctrl.abort();
//   }, []);

//   /** Fetch test data based on selection (no mock data) */
//   const fetchTestData = async (testId = "latest") => {
//     const ctrl = new AbortController();
//     setLoading(true);
//     setErr("");
//     try {
//       const auth = getAuth();

//       if (testId === "latest") {
//         const qs = new URLSearchParams();
//         if (auth?.uid) qs.set("uid", auth.uid);
//         if (auth?.email) qs.set("email", auth.email);
//         if (auth?.studentId) qs.set("student_id", auth.studentId);

//         const url = `${API_BASE}/api/tests/latest?${qs.toString()}`;
//         const res = await fetch(url, {
//           credentials: "include",
//           signal: ctrl.signal,
//         });
//         if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
//         const json = await res.json();
//         setData(json);
//         return;
//       }

//       // previous specific test selected: try BY ID first
//       const selected = previousTests.find(
//         (t) => String(t.id) === String(testId)
//       );
//       if (!selected) throw new Error("Selected test not found.");

//       let loaded = null;
//       try {
//         const byIdUrl = `${API_BASE}/api/tests/${encodeURIComponent(
//           selected.id
//         )}`;
//         const r = await fetch(byIdUrl, {
//           credentials: "include",
//           signal: ctrl.signal,
//         });
//         if (r.ok) {
//           const { raw } = await r.json();
//           loaded = buildUiFromRawDoc(raw);
//         }
//       } catch {}

//       // Fallback: by-topic (returns most recent for that topic)
//       if (!loaded) {
//         const qs = new URLSearchParams();
//         if (auth?.uid) qs.set("uid", auth.uid);
//         if (auth?.email) qs.set("email", auth.email);
//         if (auth?.studentId) qs.set("student_id", auth.studentId);
//         qs.set("topic", selected.topic || "");

//         const byTopicUrl = `${API_BASE}/api/tests/by-topic?${qs.toString()}`;
//         const r2 = await fetch(byTopicUrl, {
//           credentials: "include",
//           signal: ctrl.signal,
//         });
//         if (!r2.ok) throw new Error(`HTTP ${r2.status}: ${await r2.text()}`);
//         loaded = await r2.json();
//       }

//       if (!loaded) throw new Error("No data returned for this test.");
//       setData(loaded);
//     } catch (e) {
//       if (e.name !== "AbortError") {
//         setErr(
//           e.message || "Could not load test feedback. Please try again later."
//         );
//         setData(null);
//       }
//     } finally {
//       setLoading(false);
//     }
//     return () => ctrl.abort();
//   };

//   /** Fetch latest test on initial load */
//   useEffect(() => {
//     fetchTestData("latest");
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   /** Handle test selection change */
//   const handleTestChange = (event) => {
//     const testId = event.target.value;
//     setSelectedTestId(testId);
//     fetchTestData(testId);
//   };

//   const handleMouseEnter = (index) => {
//     setHoverStates((prev) => ({ ...prev, [index]: true }));
//   };

//   const handleMouseLeave = (index) => {
//     setHoverStates((prev) => ({ ...prev, [index]: false }));
//   };

//   /** Build normalized rows for rendering */
//   const rows = useMemo(() => {
//     if (!data) return [];

//     const getText = (obj) =>
//       (
//         obj?.text ??
//         obj?.question ??
//         obj?.questionText ??
//         obj?.title ??
//         obj?.name ??
//         obj?.label ??
//         obj?.prompt ??
//         obj?.desc ??
//         obj?.description ??
//         ""
//       )
//         .toString()
//         .trim();

//     const getOptions = (obj) => {
//       const raw =
//         obj?.options ??
//         obj?.choices ??
//         obj?.answers ??
//         obj?.answerOptions ??
//         obj?.opts ??
//         [];
//       return Array.isArray(raw)
//         ? raw.map((o) =>
//             typeof o === "string" ? o : o?.text ?? o?.label ?? String(o)
//           )
//         : [];
//     };

//     const getQArray = (d) => {
//       if (Array.isArray(d?.questions)) return d.questions;
//       if (Array.isArray(d?.paper?.questions)) return d.paper.questions;
//       if (Array.isArray(d?.quiz?.questions)) return d.quiz.questions;
//       if (Array.isArray(d?.exam?.questions)) return d.exam.questions;
//       if (Array.isArray(d?.mcqs)) return d.mcqs;
//       return [];
//     };

//     /** === FIXED: safer normalization (prevents off-by-one) === */
//     const normalizeIdx = (idx, optionsLen) => {
//       if (idx == null) return null;
//       const n = typeof idx === "string" ? parseInt(idx, 10) : Number(idx);
//       if (Number.isNaN(n)) return null;
//       if (n >= 0 && n < optionsLen) return n; // already 0-based
//       if (n >= 1 && n <= optionsLen) return n - 1; // clearly 1-based
//       return null;
//     };

//     // Prefer server-provided details; else reconstruct from answers & key
//     let details = Array.isArray(data.details) ? data.details.slice() : [];
//     if (!details.length) {
//       const answers = data.answers || {};
//       const key = data.answer_key || {};
//       const qids = Object.keys(key);
//       details = qids.map((qid, idx) => ({
//         qid: String(qid),
//         yourIndex: answers[qid],
//         correctIndex: key[qid],
//         is_correct:
//           answers[qid] != null && key[qid] != null && answers[qid] === key[qid],
//         explanation: data?.explanations?.[qid],
//         _fallbackIndex: idx,
//       }));
//     }

//     // Keep a consistent shape
//     details = details.map((d, i) => ({
//       qid: d?.qid != null ? String(d.qid) : undefined,
//       selectedIndex: d?.yourIndex ?? d?.selectedIndex,
//       correctIndex: d?.correctIndex,
//       is_correct: typeof d?.is_correct === "boolean" ? d.is_correct : null,
//       explanation: d?.explanation,
//       _fallbackIndex: i,
//     }));

//     const questions = getQArray(data);
//     const qById = new Map(
//       questions
//         .filter(
//           (q) =>
//             q &&
//             (q.qid != null ||
//               q.id != null ||
//               q.key != null ||
//               q.questionId != null ||
//               q._id != null)
//         )
//         .map((q) => {
//           const id = String(q.qid ?? q.id ?? q.key ?? q.questionId ?? q._id);
//           return [id, { text: getText(q), options: getOptions(q) }];
//         })
//     );

//     const qByPos = questions.map((q) => ({
//       text: getText(q),
//       options: getOptions(q),
//     }));

//     const merged = details.map((d, i) => {
//       let qInfo = d.qid && qById.get(d.qid);
//       if (!qInfo && d.qid) {
//         const m = String(d.qid).match(/(\d+)/);
//         if (m) {
//           const pos = parseInt(m[1], 10) - 1;
//           if (!Number.isNaN(pos) && qByPos[pos]) qInfo = qByPos[pos];
//         }
//       }
//       if (!qInfo) qInfo = qByPos[i] || { text: "", options: [] };

//       const opts = Array.isArray(qInfo.options) ? qInfo.options : [];
//       const selIdx = normalizeIdx(d.selectedIndex, opts.length);
//       const corIdx = normalizeIdx(d.correctIndex, opts.length);
//       const ok =
//         d.is_correct != null
//           ? d.is_correct
//           : selIdx != null && corIdx != null && selIdx === corIdx;

//       const selectedLabel =
//         opts?.[selIdx] ?? (selIdx != null ? `Option ${selIdx + 1}` : "—");
//       const correctLabel =
//         opts?.[corIdx] ?? (corIdx != null ? `Option ${corIdx + 1}` : "—");
//       const questionText = qInfo.text || `Question ${i + 1}`;

//       return {
//         index: i,
//         question: questionText,
//         selectedLabel: String(selectedLabel),
//         correctLabel: String(correctLabel),
//         is_correct: !!ok,
//         explanation: d.explanation,
//       };
//     });

//     return merged;
//   }, [data]);

//   /** Total questions */
//   const totalQ = useMemo(() => {
//     if (!data) return 0;
//     return Number(data.total || data.questionCount || rows.length || 0);
//   }, [data, rows.length]);

//   /** Score (use backend if present, else compute) */
//   const scorePct = useMemo(() => {
//     if (!data) return 0;
//     if (rows.length) {
//       const correct = rows.filter((r) => r.is_correct).length;
//       return totalQ
//         ? pct((correct / totalQ) * 100)
//         : pct((correct / rows.length) * 100);
//     }
//     if (data.score != null && data.total != null) {
//       const s = Number(data.score);
//       const t = Number(data.total);
//       return t > 0 ? pct((s / t) * 100) : 0;
//     }
//     if (data.score != null) {
//       const s = Number(data.score);
//       return s <= 1 ? pct(s * 100) : pct(s);
//     }
//     const right = Number(data.correct || 0);
//     const total = Number(data.total || data.questionCount || 0);
//     return total ? pct((right / total) * 100) : 0;
//   }, [data, rows, totalQ]);

//   return (
//     <div className="dashboard-container">
//       <Sidebar />
//       <div className="dashboard-main">
//         <Navbar />

//         <div className="student-dashboard">
//           {/* Welcome Section */}
//           <div className="welcome-section">
//             <h1 className="welcome-title">Test Feedback</h1>
//             <p className="welcome-subtitle">
//               Review your performance and understand areas for improvement
//             </p>
//           </div>

//           {/* Loading state */}
//           {loading && (
//             <div className="card loading-state">
//               <div className="loading-spinner"></div>
//               <p>Loading test feedback...</p>
//             </div>
//           )}

//           {/* Error state */}
//           {!loading && err && (
//             <div className="card error-state">
//               <svg
//                 width="24"
//                 height="24"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//               >
//                 <circle cx="12" cy="12" r="10" />
//                 <line x1="12" y1="8" x2="12" y2="12" />
//                 <line x1="12" y1="16" x2="12.01" y2="16" />
//               </svg>
//               <p>{err}</p>
//               <button
//                 className="retry-btn"
//                 onClick={() => fetchTestData(selectedTestId)}
//               >
//                 Try Again
//               </button>
//             </div>
//           )}

//           {/* Combined Test Summary Card */}
//           {!loading && !err && data && (
//             <div className="test-summary-card">
//               <div className="summary-header">
//                 <h2 className="summary-title">
//                   <svg
//                     className="card-title-icon"
//                     width="20"
//                     height="20"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                   >
//                     <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
//                     <polyline points="22 4 12 14.01 9 11.01" />
//                   </svg>
//                   Test Summary - {data.topic || data.subject}
//                 </h2>
//               </div>
//               <div className="summary-content">
//                 <div className="score-section">
//                   <div className="score-circle">
//                     <div className="score-value">{scorePct}%</div>
//                     <div className="score-label">Overall Score</div>
//                   </div>
//                   <div className="score-details">
//                     <div className="detail-item">
//                       <span className="detail-label">Correct Answers:</span>
//                       <span className="detail-value correct">
//                         {rows.filter((r) => r.is_correct).length}
//                       </span>
//                     </div>
//                     <div className="detail-item">
//                       <span className="detail-label">Total Questions:</span>
//                       <span className="detail-value total">{totalQ}</span>
//                     </div>
//                     <div className="detail-item">
//                       <span className="detail-label">Subject:</span>
//                       <span className="detail-value subject">
//                         {data.subject || "General"}
//                       </span>
//                     </div>
//                     <div className="detail-item">
//                       <span className="detail-label">Topic:</span>
//                       <span className="detail-value topic">
//                         {data.topic || "Mixed Topics"}
//                       </span>
//                     </div>
//                     <div className="detail-item">
//                       <span className="detail-label">Difficulty:</span>
//                       <span className="detail-value difficulty">
//                         {data.difficulty || "Mixed"}
//                       </span>
//                     </div>
//                     {data.createdAt && (
//                       <div className="detail-item">
//                         <span className="detail-label">Test Date:</span>
//                         <span className="detail-value date">
//                           {fmtDate(data.createdAt)}
//                         </span>
//                       </div>
//                     )}

//                     {/* Previous Results Dropdown */}
//                     <div className="detail-item previous-results-dropdown">
//                       <span className="detail-label">Previous Results:</span>
//                       <div className="dropdown-container">
//                         <select
//                           value={selectedTestId}
//                           onChange={handleTestChange}
//                           className="test-dropdown"
//                           disabled={loadingPrevious}
//                         >
//                           <option value="latest">
//                             {loadingPrevious
//                               ? "Loading previous tests..."
//                               : "Latest Test"}
//                           </option>
//                           {previousTests.map((test) => (
//                             <option key={test.id} value={test.id}>
//                               {test.subject} - {test.topic} ({test.score}%) -{" "}
//                               {fmtDate(test.createdAt)}
//                             </option>
//                           ))}
//                         </select>
//                         {loadingPrevious && (
//                           <div className="dropdown-loading">
//                             <div className="loading-spinner small"></div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Questions Section */}
//           {!loading && !err && data && (
//             <div className="card">
//               <div className="card-header">
//                 <h2 className="card-title">
//                   <svg
//                     className="card-title-icon"
//                     width="20"
//                     height="20"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                   >
//                     <circle cx="12" cy="12" r="10" />
//                     <line x1="12" y1="16" x2="12" y2="12" />
//                     <line x1="12" y1="8" x2="12.01" y2="8" />
//                   </svg>
//                   Question-by-Question Review
//                 </h2>
//               </div>
//               <p className="section-subtitle">
//                 Review your answers and understand where you can improve
//               </p>

//               {rows.length === 0 ? (
//                 <div className="empty-state">
//                   <svg
//                     width="48"
//                     height="48"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     className="empty-icon"
//                   >
//                     <circle cx="12" cy="12" r="10" />
//                     <line x1="12" y1="8" x2="12" y2="12" />
//                     <line x1="12" y1="16" x2="12.01" y2="16" />
//                   </svg>
//                   <p>No per-question detail available for this test.</p>
//                 </div>
//               ) : (
//                 <div className="feedback-grid">
//                   {rows.map((r) => {
//                     const ok = r.is_correct;
//                     const isHovered = hoverStates[`question-${r.index}`];

//                     return (
//                       <div
//                         key={r.index}
//                         className={`feedback-card ${
//                           ok ? "correct" : "incorrect"
//                         } ${isHovered ? "card-hover" : ""}`}
//                         onMouseEnter={() =>
//                           handleMouseEnter(`question-${r.index}`)
//                         }
//                         onMouseLeave={() =>
//                           handleMouseLeave(`question-${r.index}`)
//                         }
//                       >
//                         <div className="card-header-inner">
//                           <div className="card-title-wrapper">
//                             <div className="question-number">
//                               Q{r.index + 1}
//                             </div>
//                             <div className="question-text">{r.question}</div>
//                           </div>
//                           <span className={`risk-pill ${ok ? "low" : "high"}`}>
//                             {ok ? (
//                               <>
//                                 <svg
//                                   width="14"
//                                   height="14"
//                                   viewBox="0 0 24 24"
//                                   fill="none"
//                                   stroke="currentColor"
//                                   strokeWidth="2"
//                                 >
//                                   <polyline points="20 6 9 17 4 12" />
//                                 </svg>
//                                 Correct
//                               </>
//                             ) : (
//                               <>
//                                 <svg
//                                   width="14"
//                                   height="14"
//                                   viewBox="0 0 24 24"
//                                   fill="none"
//                                   stroke="currentColor"
//                                   strokeWidth="2"
//                                 >
//                                   <circle cx="12" cy="12" r="10" />
//                                   <line x1="15" y1="9" x2="9" y2="15" />
//                                   <line x1="9" y1="9" x2="15" y2="15" />
//                                 </svg>
//                                 Incorrect
//                               </>
//                             )}
//                           </span>
//                         </div>

//                         <div className="answer-details">
//                           <div className="answer-row">
//                             <div className="answer-label">
//                               <svg
//                                 width="16"
//                                 height="16"
//                                 viewBox="0 0 24 24"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 strokeWidth="2"
//                                 className="detail-icon"
//                               >
//                                 <circle cx="12" cy="12" r="10" />
//                                 <line x1="12" y1="8" x2="12" y2="12" />
//                                 <line x1="12" y1="16" x2="12.01" y2="16" />
//                               </svg>
//                               Your answer:
//                             </div>
//                             <div className="answer-value">
//                               {r.selectedLabel}
//                             </div>
//                           </div>
//                           <div className="answer-row">
//                             <div className="answer-label">
//                               <svg
//                                 width="16"
//                                 height="16"
//                                 viewBox="0 0 24 24"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 strokeWidth="2"
//                                 className="detail-icon"
//                               >
//                                 <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
//                                 <polyline points="22 4 12 14.01 9 11.01" />
//                               </svg>
//                               Correct answer:
//                             </div>
//                             <div className="answer-value correct-answer">
//                               {r.correctLabel}
//                             </div>
//                           </div>
//                         </div>

//                         {r.explanation && (
//                           <div className="explanation-section">
//                             <div className="explanation-header">
//                               <svg
//                                 width="16"
//                                 height="16"
//                                 viewBox="0 0 24 24"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 strokeWidth="2"
//                                 className="detail-icon"
//                               >
//                                 <circle cx="12" cy="12" r="10" />
//                                 <line x1="12" y1="16" x2="12" y2="12" />
//                                 <line x1="12" y1="8" x2="12.01" y2="8" />
//                               </svg>
//                               Explanation
//                             </div>
//                             <div className="explanation-text">
//                               {r.explanation}
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Quick Actions */}
//           {!loading && !err && (
//             <div className="card">
//               <div className="card-header">
//                 <h2 className="card-title">
//                   <svg
//                     className="card-title-icon"
//                     width="20"
//                     height="20"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                   >
//                     <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
//                     <line x1="12" y1="9" x2="12" y2="13" />
//                     <line x1="12" y1="17" x2="12.01" y2="17" />
//                   </svg>
//                   Quick Actions
//                 </h2>
//               </div>
//               <div className="actions-buttons">
//                 <button
//                   className="dashboard-btn primary"
//                   onClick={() => (window.location.href = "/student/take-test")}
//                 >
//                   <svg
//                     className="btn-icon"
//                     width="16"
//                     height="16"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                   >
//                     <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
//                   </svg>
//                   Take Another Test
//                 </button>
//                 <button
//                   className="dashboard-btn secondary"
//                   onClick={() =>
//                     (window.location.href = "/student/performance")
//                   }
//                 >
//                   <svg
//                     className="btn-icon"
//                     width="16"
//                     height="16"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                   >
//                     <line x1="18" y1="20" x2="18" y2="10" />
//                     <line x1="12" y1="20" x2="12" y2="4" />
//                     <line x1="6" y1="20" x2="6" y2="14" />
//                   </svg>
//                   View Performance
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <style jsx>{`
//         /* ==== Test Feedback Page Styling ==== */
//         .test-summary-card {
//           background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
//           border-radius: 16px;
//           padding: 2rem;
//           color: #1e293b;
//           box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
//           margin-bottom: 2rem;
//           border: 1px solid #e2e8f0;
//           position: relative;
//           overflow: hidden;
//         }
//         .test-summary-card::before {
//           content: "";
//           position: absolute;
//           top: 0;
//           left: 0;
//           right: 0;
//           height: 4px;
//           background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
//         }
//         .summary-header {
//           margin-bottom: 1.5rem;
//         }
//         .summary-title {
//           display: flex;
//           align-items: center;
//           gap: 0.75rem;
//           font-size: 1.5rem;
//           font-weight: 700;
//           margin: 0;
//           color: #1e293b;
//         }
//         .card-title-icon {
//           color: #3b82f6;
//         }
//         .summary-content {
//           display: flex;
//           align-items: center;
//           gap: 3rem;
//         }
//         .score-section {
//           display: flex;
//           align-items: center;
//           gap: 3rem;
//           width: 100%;
//         }
//         .score-circle {
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//           background: white;
//           border-radius: 50%;
//           width: 140px;
//           height: 140px;
//           border: 4px solid #e2e8f0;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//           position: relative;
//         }
//         .score-value {
//           font-size: 2.5rem;
//           font-weight: 800;
//           line-height: 1;
//           margin-bottom: 0.25rem;
//           background: linear-gradient(135deg, #3b82f6, #1d4ed8);
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//           background-clip: text;
//         }
//         .score-label {
//           font-size: 0.9rem;
//           color: #64748b;
//           font-weight: 600;
//         }
//         .score-details {
//           display: grid;
//           grid-template-columns: repeat(2, 1fr);
//           gap: 1rem 2rem;
//           flex: 1;
//         }
//         .detail-item {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 0.75rem 0;
//           border-bottom: 1px solid #f1f5f9;
//         }
//         .previous-results-dropdown {
//           grid-column: 1 / -1;
//           margin-top: 0.5rem;
//           padding-top: 1rem;
//           border-top: 2px solid #e2e8f0;
//         }
//         .dropdown-container {
//           position: relative;
//           min-width: 300px;
//         }
//         .detail-label {
//           font-weight: 600;
//           color: #475569;
//         }
//         .detail-value {
//           font-weight: 700;
//           padding: 0.25rem 0.75rem;
//           border-radius: 8px;
//           background: white;
//           border: 1px solid #e2e8f0;
//           color: #374151;
//           font-size: 0.9rem;
//         }
//         .detail-value.correct {
//           background: #f0fdf4;
//           border-color: #bbf7d0;
//           color: #16a34a;
//         }
//         .detail-value.total {
//           background: #f8fafc;
//           border-color: #e2e8f0;
//           color: #475569;
//         }
//         .detail-value.subject {
//           background: #eff6ff;
//           border-color: #bfdbfe;
//           color: #1d4ed8;
//         }
//         .detail-value.topic {
//           background: #faf5ff;
//           border-color: #e9d5ff;
//           color: #7c3aed;
//         }
//         .detail-value.difficulty {
//           text-transform: capitalize;
//           background: #fef7ed;
//           border-color: #fed7aa;
//           color: #ea580c;
//         }
//         .test-dropdown {
//           width: 100%;
//           padding: 0.75rem 1rem;
//           border: 2px solid #e2e8f0;
//           border-radius: 12px;
//           background: white;
//           color: #374151;
//           font-size: 0.9rem;
//           font-weight: 500;
//           transition: all 0.3s ease;
//           appearance: none;
//           background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
//           background-position: right 0.5rem center;
//           background-repeat: no-repeat;
//           background-size: 1.5em 1.5em;
//           padding-right: 2.5rem;
//         }
//         .test-dropdown:focus {
//           outline: none;
//           border-color: #3b82f6;
//           box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
//         }
//         .test-dropdown:hover {
//           border-color: #cbd5e1;
//         }
//         .test-dropdown:disabled {
//           background-color: #f8fafc;
//           color: #9ca3af;
//           cursor: not-allowed;
//         }
//         .dropdown-loading {
//           position: absolute;
//           right: 2.5rem;
//           top: 50%;
//           transform: translateY(-50%);
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }
//         .loading-spinner.small {
//           width: 16px;
//           height: 16px;
//           border-width: 2px;
//         }
//         .feedback-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
//           gap: 1.5rem;
//           margin-top: 1rem;
//         }
//         .feedback-card {
//           background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
//           border-radius: 16px;
//           padding: 1.75rem;
//           border: 1px solid #e1e8f7;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
//           transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
//           cursor: pointer;
//           position: relative;
//           overflow: hidden;
//           animation: slideInLeft 0.6s ease-out backwards;
//         }
//         @keyframes slideInLeft {
//           from {
//             opacity: 0;
//             transform: translateX(-30px);
//           }
//           to {
//             opacity: 1;
//             transform: translateX(0);
//           }
//         }
//         .feedback-card::before {
//           content: "";
//           position: absolute;
//           top: 0;
//           left: 0;
//           bottom: 0;
//           width: 5px;
//           background: linear-gradient(180deg, #3b82f6, #8b5cf6, #ec4899);
//           background-size: 100% 200%;
//           animation: gradient-vertical 3s ease infinite;
//         }
//         @keyframes gradient-vertical {
//           0%,
//           100% {
//             background-position: 50% 0%;
//           }
//           50% {
//             background-position: 50% 100%;
//           }
//         }
//         .feedback-card:hover {
//           box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
//           transform: translateY(-6px);
//           border-color: #3b82f6;
//         }
//         .feedback-card.correct::before {
//           background: linear-gradient(180deg, #16a34a, #22c55e, #4ade80);
//         }
//         .feedback-card.incorrect::before {
//           background: linear-gradient(180deg, #dc2626, #ef4444, #f87171);
//         }
//         .card-header-inner {
//           display: flex;
//           justify-content: space-between;
//           align-items: flex-start;
//           gap: 1rem;
//           margin-bottom: 1rem;
//         }
//         .card-title-wrapper {
//           flex: 1;
//           display: flex;
//           align-items: flex-start;
//           gap: 0.75rem;
//         }
//         .question-number {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           width: 32px;
//           height: 32px;
//           background: linear-gradient(135deg, #3b82f6, #2563eb);
//           color: white;
//           border-radius: 8px;
//           font-size: 0.85rem;
//           font-weight: 700;
//           flex-shrink: 0;
//           margin-top: 2px;
//         }
//         .question-text {
//           font-weight: 600;
//           color: #102a43;
//           font-size: 1.1rem;
//           line-height: 1.4;
//           transition: color 0.3s ease;
//           flex: 1;
//         }
//         .answer-details {
//           display: flex;
//           flex-direction: column;
//           gap: 1rem;
//           margin-bottom: 1rem;
//         }
//         .answer-row {
//           display: flex;
//           align-items: flex-start;
//           gap: 0.75rem;
//           padding: 1rem;
//           background: linear-gradient(135deg, #f8fafc, #f1f5f9);
//           border-radius: 12px;
//           border: 1px solid #e1e8f7;
//           transition: all 0.3s ease;
//         }
//         .answer-label {
//           font-weight: 600;
//           color: #475569;
//           min-width: 140px;
//           flex-shrink: 0;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }
//         .answer-value {
//           color: #374151;
//           line-height: 1.5;
//           flex: 1;
//         }
//         .correct-answer {
//           color: #16a34a;
//           font-weight: 600;
//         }
//         .explanation-section {
//           margin-top: 0.5rem;
//           padding: 1.25rem;
//           background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
//           border-radius: 12px;
//           border-left: 4px solid #3b82f6;
//         }
//         .explanation-header {
//           font-weight: 700;
//           color: #374151;
//           margin-bottom: 0.75rem;
//           font-size: 0.9rem;
//           text-transform: uppercase;
//           letter-spacing: 0.5px;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }
//         .explanation-text {
//           color: #475569;
//           line-height: 1.6;
//         }
//         .loading-state {
//           text-align: center;
//           padding: 3rem 2rem;
//           color: #334e68;
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           gap: 1rem;
//           background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
//           border-radius: 16px;
//           border: 2px dashed #cbd5e1;
//         }
//         .loading-spinner {
//           width: 50px;
//           height: 50px;
//           border: 4px solid #e5e7eb;
//           border-top: 4px solid #3b82f6;
//           border-radius: 50%;
//           animation: spin 1s linear infinite;
//         }
//         @keyframes spin {
//           0% {
//             transform: rotate(0deg);
//           }
//           100% {
//             transform: rotate(360deg);
//           }
//         }
//         .error-state {
//           text-align: center;
//           padding: 2.5rem 2rem;
//           color: #dc2626;
//           background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
//           border-radius: 16px;
//           border: 2px solid #fca5a5;
//           box-shadow: 0 8px 24px rgba(220, 38, 38, 0.15);
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           gap: 1rem;
//         }
//       `}</style>
//     </div>
//   );
// }
import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/DashboardContent.css";

/** ---------- Config ---------- */
const API_BASE = "http://127.0.0.1:8000";

/** Read whatever your login stored */
const getAuth = () => {
  try {
    const a = JSON.parse(localStorage.getItem("auth") || "{}");
    if (a?.uid || a?.email) return a;

    const b = JSON.parse(localStorage.getItem("sucauser") || "{}");
    if (b?.uid || b?.email)
      return { uid: b.uid, email: b.email, role: b.role || "student" };

    const c = JSON.parse(localStorage.getItem("suca:user") || "{}");
    if (c?.uid || c?.email) return c;
  } catch {}
  return {};
};

const fmtDate = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString() + ", " + d.toLocaleTimeString();
};
const HEX24 = /^[a-fA-F0-9]{24}$/;

const authQuery = () => {
  const a = getAuth();
  const qs = new URLSearchParams();
  if (a?.uid) qs.set("uid", a.uid);
  if (a?.email) qs.set("email", a.email);
  if (a?.studentId) qs.set("student_id", a.studentId);
  return qs.toString();
};

/** Safer number → percent 0..100 (rounded) */
const pct = (n) => Math.max(0, Math.min(100, Math.round(Number(n || 0))));

/** ---------- Helpers to normalize server data ---------- */
function buildUiFromRawDoc(rawDoc) {
  if (!rawDoc) return null;

  const ak = rawDoc.answer_key || {};
  const ans = rawDoc.answers || {};
  const qs = Array.isArray(rawDoc.questions) ? rawDoc.questions : [];

  const details = qs.map((q, idx) => {
    const qid = `q${idx + 1}`;
    const options = Array.isArray(q?.options) ? q.options : [];
    const selected = ans[qid];
    const correct = ak[qid];
    return {
      qid,
      question: q?.question,
      options,
      yourIndex: selected,
      correctIndex: correct,
      is_correct: selected === correct,
      explanation: q?.explanation || "",
    };
  });

  const total = Number(
    rawDoc.questionCount || Object.keys(ak).length || details.length || 0
  );
  const correct = details.reduce((c, d) => c + (d.is_correct ? 1 : 0), 0);

  const score =
    rawDoc.score != null
      ? Number(rawDoc.score)
      : total
      ? Math.round((correct / total) * 100)
      : 0;

  return {
    id: String(rawDoc._id || ""),
    studentId: rawDoc.studentId || "",
    subject: rawDoc.subject || "",
    topic: rawDoc.topic || "",
    difficulty: rawDoc.difficulty || "",
    createdAt: rawDoc.createdAt,
    total,
    correct,
    score,
    details,
    questions: qs,
    answers: ans,
    answer_key: ak,
  };
}

/** ---------- Component ---------- */
export default function TestFeedback() {
  const [loading, setLoading] = useState(false);
  const [loadingPrevious, setLoadingPrevious] = useState(false);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);
  const [previousTests, setPreviousTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState("latest"); // default
  const [hoverStates, setHoverStates] = useState({});

  /** Fetch previous tests for dropdown */
  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      setLoadingPrevious(true);
      try {
        const auth = getAuth();
        const qs = new URLSearchParams();
        if (auth?.uid) qs.set("uid", auth.uid);
        if (auth?.email) qs.set("email", auth.email);
        if (auth?.studentId) qs.set("student_id", auth.studentId);

        const url = `${API_BASE}/api/tests/recent?${qs.toString()}&limit=20`;
        const res = await fetch(url, {
          credentials: "include",
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

        const json = await res.json();

        // Build safe entries: prefer real 24-hex id; else fall back to topic value
        const tests = (json.recent || [])
          .map((t) => {
            const id = t?.id && HEX24.test(String(t.id)) ? String(t.id) : "";
            const topicValue = t?.topic ? String(t.topic) : "";
            const keyId =
              id ||
              `${topicValue || "no-topic"}-${
                t.createdAt || "no-date"
              }-${Math.random().toString(36).slice(2)}`;
            return {
              id, // used for /id/{id}
              topicValue, // used for /feedback?topic=...
              keyId, // React key
              subject: t.subject,
              topic: t.topic,
              score: t.score,
              correct: t.correct,
              total: t.total,
              difficulty: t.difficulty,
              createdAt: t.createdAt,
              studentId: t.studentId,
            };
          })
          .filter((t) => t.id || t.topicValue); // keep usable ones only

        setPreviousTests(tests);
      } catch (e) {
        if (e.name !== "AbortError") {
          setErr(e.message || "Could not load previous tests.");
        }
      } finally {
        setLoadingPrevious(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  /** Fetch test data based on selection */
  const fetchTestData = async (value = "latest") => {
    setLoading(true);
    setErr("");

    try {
      let url = "";

      if (value === "latest") {
        url = `${API_BASE}/api/tests/latest?${authQuery()}`;
      } else if (HEX24.test(String(value))) {
        // If you DID NOT rename the backend route, change /id/ below back to /api/tests/${value}
        // url = `${API_BASE}/api/tests/id/${encodeURIComponent(String(value))}`;
        url = `${API_BASE}/api/tests/${encodeURIComponent(String(value))}`;
      } else if (value && value !== "undefined") {
        const qs = new URLSearchParams(authQuery());
        qs.set("topic", String(value));
        url = `${API_BASE}/api/tests/feedback?${qs.toString()}`;
      } else {
        throw new Error("Please pick a valid previous result.");
      }

      const r = await fetch(url, { credentials: "include" });
      if (!r.ok) {
        throw new Error(`HTTP ${r.status}: ${await r.text()}`);
      }

      const json = await r.json();
      const normalized = json.raw ? buildUiFromRawDoc(json.raw) : json;
      if (!normalized) throw new Error("No data returned for this test.");
      setData(normalized);
    } catch (e) {
      setErr(
        e?.message || "Could not load test feedback. Please try again later."
      );
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  /** Fetch latest test on initial load */
  useEffect(() => {
    fetchTestData("latest");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Handle test selection change */
  const handleTestChange = (e) => {
    const val = e.target.value; // "latest" | <24hex id> | <topic string>
    setSelectedTestId(val);
    if (!val) return;
    fetchTestData(val);
  };

  const handleMouseEnter = (index) => {
    setHoverStates((prev) => ({ ...prev, [index]: true }));
  };
  const handleMouseLeave = (index) => {
    setHoverStates((prev) => ({ ...prev, [index]: false }));
  };

  /** Build normalized rows for rendering */
  const rows = useMemo(() => {
    if (!data) return [];

    const getText = (obj) =>
      (
        obj?.text ??
        obj?.question ??
        obj?.questionText ??
        obj?.title ??
        obj?.name ??
        obj?.label ??
        obj?.prompt ??
        obj?.desc ??
        obj?.description ??
        ""
      )
        .toString()
        .trim();

    const getOptions = (obj) => {
      const raw =
        obj?.options ??
        obj?.choices ??
        obj?.answers ??
        obj?.answerOptions ??
        obj?.opts ??
        [];
      return Array.isArray(raw)
        ? raw.map((o) =>
            typeof o === "string" ? o : o?.text ?? o?.label ?? String(o)
          )
        : [];
    };

    const getQArray = (d) => {
      if (Array.isArray(d?.questions)) return d.questions;
      if (Array.isArray(d?.paper?.questions)) return d.paper.questions;
      if (Array.isArray(d?.quiz?.questions)) return d.quiz.questions;
      if (Array.isArray(d?.exam?.questions)) return d.exam.questions;
      if (Array.isArray(d?.mcqs)) return d.mcqs;
      return [];
    };

    // UPDATED normalizeIdx: handles 0/1-based numbers, A/B/C/D, and "Option 2"
    const normalizeIdx = (idx, optionsLen) => {
      if (idx == null) return null;

      // numeric or numeric string
      if (typeof idx === "number" || /^[+-]?\d+$/.test(String(idx).trim())) {
        const n = Number(idx);
        if (n >= 0 && n < optionsLen) return n; // 0-based
        if (n >= 1 && n <= optionsLen) return n - 1; // 1-based
      }

      // single letter: A/B/C/D...
      const s = String(idx).trim();
      const mAlpha = s.match(/^[A-Za-z]$/);
      if (mAlpha) {
        const n = s.toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
        if (n >= 0 && n < optionsLen) return n;
      }

      // forms like "Option 2" / "opt-3" / "choice 4"
      const mNum = s.match(/(\d+)/);
      if (mNum) {
        const n = Number(mNum[1]);
        if (!Number.isNaN(n)) {
          if (n >= 0 && n < optionsLen) return n;
          if (n >= 1 && n <= optionsLen) return n - 1;
        }
      }

      return null;
    };

    let details = Array.isArray(data.details) ? data.details.slice() : [];
    if (!details.length) {
      const answers = data.answers || {};
      const key = data.answer_key || {};
      const qids = Object.keys(key);
      details = qids.map((qid, idx) => ({
        qid: String(qid),
        yourIndex: answers[qid],
        correctIndex: key[qid],
        is_correct:
          answers[qid] != null && key[qid] != null && answers[qid] === key[qid],
        explanation: data?.explanations?.[qid],
        _fallbackIndex: idx,
      }));
    }

    details = details.map((d, i) => ({
      qid: d?.qid != null ? String(d.qid) : undefined,
      question: d?.question, // keep for fallback
      options: d?.options, // keep for fallback
      selectedIndex: d?.yourIndex ?? d?.selectedIndex,
      correctIndex: d?.correctIndex,
      is_correct: typeof d?.is_correct === "boolean" ? d.is_correct : null,
      explanation: d?.explanation,
      _fallbackIndex: i,
    }));

    const questions = getQArray(data);
    const qById = new Map(
      questions
        .filter(
          (q) =>
            q &&
            (q.qid != null ||
              q.id != null ||
              q.key != null ||
              q.questionId != null ||
              q._id != null)
        )
        .map((q) => {
          const id = String(q.qid ?? q.id ?? q.key ?? q.questionId ?? q._id);
          return [id, { text: getText(q), options: getOptions(q) }];
        })
    );

    const qByPos = questions.map((q) => ({
      text: getText(q),
      options: getOptions(q),
    }));

    // helper to turn any option object into a label
    const toLabel = (o) =>
      typeof o === "string" ? o : o?.text ?? o?.label ?? o?.value ?? String(o);

    const merged = details.map((d, i) => {
      let qInfo = d.qid && qById.get(d.qid);
      if (!qInfo && d.qid) {
        const m = String(d.qid).match(/(\d+)/);
        if (m) {
          const pos = parseInt(m[1], 10) - 1;
          if (!Number.isNaN(pos) && qByPos[pos]) qInfo = qByPos[pos];
        }
      }

      // Fallback: use detail's own question/options when no global questions array
      if (!qInfo) {
        const dText = getText(d); // <- use the same robust extractor (question, text, title, prompt, etc.)
        qInfo = {
          text: dText || qByPos[i]?.text || "",
          options: Array.isArray(d.options)
            ? d.options.map(toLabel)
            : Array.isArray(qByPos[i]?.options)
            ? qByPos[i].options.map(toLabel)
            : [],
        };
      } else {
        qInfo = {
          text: getText(qInfo), // normalize any structure to text
          options: Array.isArray(qInfo.options)
            ? qInfo.options.map(toLabel)
            : [],
        };
      }

      const opts = qInfo.options;
      const selIdx = normalizeIdx(d.selectedIndex, opts.length);
      const corIdx = normalizeIdx(d.correctIndex, opts.length);

      const ok =
        d.is_correct != null
          ? d.is_correct
          : selIdx != null && corIdx != null && selIdx === corIdx;

      const selectedLabel =
        opts?.[selIdx] ?? (selIdx != null ? `Option ${selIdx + 1}` : "—");
      const correctLabel =
        opts?.[corIdx] ?? (corIdx != null ? `Option ${corIdx + 1}` : "—");
      const questionText =
        (qInfo.text && String(qInfo.text)) || `Question ${i + 1}`;

      return {
        index: i,
        question: questionText,
        selectedLabel: String(selectedLabel),
        correctLabel: String(correctLabel),
        is_correct: !!ok,
        explanation: d.explanation,
      };
    });

    return merged;
  }, [data]);

  /** Total questions */
  const totalQ = useMemo(() => {
    if (!data) return 0;
    return Number(data.total || data.questionCount || rows.length || 0);
  }, [data, rows.length]);

  /** Score (use backend if present, else compute) */
  const scorePct = useMemo(() => {
    if (!data) return 0;
    if (rows.length) {
      const correct = rows.filter((r) => r.is_correct).length;
      return totalQ
        ? pct((correct / totalQ) * 100)
        : pct((correct / rows.length) * 100);
    }
    if (data.score != null && data.total != null) {
      const s = Number(data.score);
      const t = Number(data.total);
      return t > 0 ? pct((s / t) * 100) : 0;
    }
    if (data.score != null) {
      const s = Number(data.score);
      return s <= 1 ? pct(s * 100) : pct(s);
    }
    const right = Number(data.correct || 0);
    const total = Number(data.total || data.questionCount || 0);
    return total ? pct((right / total) * 100) : 0;
  }, [data, rows, totalQ]);

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />

        <div className="student-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Test Feedback</h1>
            <p className="welcome-subtitle">
              Review your performance and understand areas for improvement
            </p>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="card loading-state">
              <div className="loading-spinner"></div>
              <p>Loading test feedback...</p>
            </div>
          )}

          {/* Error state */}
          {!loading && err && (
            <div className="card error-state">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p>{err}</p>
              <button
                className="retry-btn"
                onClick={() => fetchTestData(selectedTestId)}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Summary */}
          {!loading && !err && data && (
            <div className="test-summary-card">
              <div className="summary-header">
                <h2 className="summary-title">
                  <svg
                    className="card-title-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  Test Summary - {data.topic || data.subject}
                </h2>
              </div>
              <div className="summary-content">
                <div className="score-section">
                  <div className="score-circle">
                    <div className="score-value">{scorePct}%</div>
                    <div className="score-label">Overall Score</div>
                  </div>
                  <div className="score-details">
                    <div className="detail-item">
                      <span className="detail-label">Correct Answers:</span>
                      <span className="detail-value correct">
                        {rows.filter((r) => r.is_correct).length}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Total Questions:</span>
                      <span className="detail-value total">{totalQ}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Subject:</span>
                      <span className="detail-value subject">
                        {data.subject || "General"}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Topic:</span>
                      <span className="detail-value topic">
                        {data.topic || "Mixed Topics"}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Difficulty:</span>
                      <span className="detail-value difficulty">
                        {data.difficulty || "Mixed"}
                      </span>
                    </div>
                    {data.createdAt && (
                      <div className="detail-item">
                        <span className="detail-label">Test Date:</span>
                        <span className="detail-value date">
                          {fmtDate(data.createdAt)}
                        </span>
                      </div>
                    )}

                    {/* Previous Results Dropdown */}
                    <div className="detail-item previous-results-dropdown">
                      <span className="detail-label">Previous Results:</span>
                      <div className="dropdown-container">
                        <select
                          value={selectedTestId}
                          onChange={handleTestChange}
                          className="test-dropdown"
                          disabled={loadingPrevious}
                        >
                          <option value="latest">
                            {loadingPrevious
                              ? "Loading previous tests..."
                              : "Latest Test"}
                          </option>
                          {previousTests.map((test) => (
                            <option
                              key={test.keyId}
                              value={test.id || test.topicValue}
                            >
                              {test.subject} - {test.topic} ({test.score}%)
                              {" - "}
                              {fmtDate(test.createdAt)}
                            </option>
                          ))}
                        </select>
                        {loadingPrevious && (
                          <div className="dropdown-loading">
                            <div className="loading-spinner small"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Questions Section */}
          {!loading && !err && data && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <svg
                    className="card-title-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  Question-by-Question Review
                </h2>
              </div>
              <p className="section-subtitle">
                Review your answers and understand where you can improve
              </p>

              {rows.length === 0 ? (
                <div className="empty-state">
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="empty-icon"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <p>No per-question detail available for this test.</p>
                </div>
              ) : (
                <div className="feedback-grid">
                  {rows.map((r) => {
                    const ok = r.is_correct;
                    const isHovered = hoverStates[`question-${r.index}`];

                    return (
                      <div
                        key={r.index}
                        className={`feedback-card ${
                          ok ? "correct" : "incorrect"
                        } ${isHovered ? "card-hover" : ""}`}
                        onMouseEnter={() =>
                          handleMouseEnter(`question-${r.index}`)
                        }
                        onMouseLeave={() =>
                          handleMouseLeave(`question-${r.index}`)
                        }
                      >
                        <div className="card-header-inner">
                          <div className="card-title-wrapper">
                            <div className="question-number">
                              Q{r.index + 1}
                            </div>
                            <div className="question-text">{r.question}</div>
                          </div>
                          <span className={`risk-pill ${ok ? "low" : "high"}`}>
                            {ok ? (
                              <>
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Correct
                              </>
                            ) : (
                              <>
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <circle cx="12" cy="12" r="10" />
                                  <line x1="15" y1="9" x2="9" y2="15" />
                                  <line x1="9" y1="9" x2="15" y2="15" />
                                </svg>
                                Incorrect
                              </>
                            )}
                          </span>
                        </div>

                        <div className="answer-details">
                          <div className="answer-row">
                            <div className="answer-label">
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="detail-icon"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                              </svg>
                              Your answer:
                            </div>
                            <div className="answer-value">
                              {r.selectedLabel}
                            </div>
                          </div>
                          <div className="answer-row">
                            <div className="answer-label">
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="detail-icon"
                              >
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                              </svg>
                              Correct answer:
                            </div>
                            <div className="answer-value correct-answer">
                              {r.correctLabel}
                            </div>
                          </div>
                        </div>

                        {r.explanation && (
                          <div className="explanation-section">
                            <div className="explanation-header">
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="detail-icon"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="16" x2="12" y2="12" />
                                <line x1="12" y1="8" x2="12.01" y2="8" />
                              </svg>
                              Explanation
                            </div>
                            <div className="explanation-text">
                              {r.explanation}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          {!loading && !err && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <svg
                    className="card-title-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  Quick Actions
                </h2>
              </div>
              <div className="actions-buttons">
                <button
                  className="dashboard-btn primary"
                  onClick={() => (window.location.href = "/student/take-test")}
                >
                  <svg
                    className="btn-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                  Take Another Test
                </button>
                <button
                  className="dashboard-btn secondary"
                  onClick={() =>
                    (window.location.href = "/student/performance")
                  }
                >
                  <svg
                    className="btn-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                  View Performance
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NOTE: replaced <style jsx> with plain <style> to avoid the warning */}
      <style>{`
        /* ==== Test Feedback Page Styling ==== */
        .test-summary-card { background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border-radius: 16px; padding: 2rem; color: #1e293b; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08); margin-bottom: 2rem; border: 1px solid #e2e8f0; position: relative; overflow: hidden; }
        .test-summary-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); }
        .summary-header { margin-bottom: 1.5rem; }
        .summary-title { display: flex; align-items: center; gap: 0.75rem; font-size: 1.5rem; font-weight: 700; margin: 0; color: #1e293b; }
        .card-title-icon { color: #3b82f6; }
        .summary-content { display: flex; align-items: center; gap: 3rem; }
        .score-section { display: flex; align-items: center; gap: 3rem; width: 100%; }
        .score-circle { display: flex; flex-direction: column; align-items: center; justify-content: center; background: white; border-radius: 50%; width: 140px; height: 140px; border: 4px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); position: relative; }
        .score-value { font-size: 2.5rem; font-weight: 800; line-height: 1; margin-bottom: 0.25rem; background: linear-gradient(135deg, #3b82f6, #1d4ed8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .score-label { font-size: 0.9rem; color: #64748b; font-weight: 600; }
        .score-details { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem 2rem; flex: 1; }
        .detail-item { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid #f1f5f9; }
        .previous-results-dropdown { grid-column: 1 / -1; margin-top: 0.5rem; padding-top: 1rem; border-top: 2px solid #e2e8f0; }
        .dropdown-container { position: relative; min-width: 300px; }
        .detail-label { font-weight: 600; color: #475569; }
        .detail-value { font-weight: 700; padding: 0.25rem 0.75rem; border-radius: 8px; background: white; border: 1px solid #e2e8f0; color: #374151; font-size: 0.9rem; }
        .detail-value.correct { background: #f0fdf4; border-color: #bbf7d0; color: #16a34a; }
        .detail-value.total { background: #f8fafc; border-color: #e2e8f0; color: #475569; }
        .detail-value.subject { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
        .detail-value.topic { background: #faf5ff; border-color: #e9d5ff; color: #7c3aed; }
        .detail-value.difficulty { text-transform: capitalize; background: #fef7ed; border-color: #fed7aa; color: #ea580c; }
        .test-dropdown { width: 100%; padding: 0.75rem 1rem; border: 2px solid #e2e8f0; border-radius: 12px; background: white; color: #374151; font-size: 0.9rem; font-weight: 500; transition: all 0.3s ease; appearance: none; background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e"); background-position: right 0.5rem center; background-repeat: no-repeat; background-size: 1.5em 1.5em; padding-right: 2.5rem; }
        .test-dropdown:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        .test-dropdown:hover { border-color: #cbd5e1; }
        .test-dropdown:disabled { background-color: #f8fafc; color: #9ca3af; cursor: not-allowed; }
        .dropdown-loading { position: absolute; right: 2.5rem; top: 50%; transform: translateY(-50%); display: flex; align-items: center; gap: 0.5rem; }
        .loading-spinner.small { width: 16px; height: 16px; border-width: 2px; }
        .feedback-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(450px, 1fr)); gap: 1.5rem; margin-top: 1rem; }
        .feedback-card { background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%); border-radius: 16px; padding: 1.75rem; border: 1px solid #e1e8f7; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06); transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1); cursor: pointer; position: relative; overflow: hidden; animation: slideInLeft 0.6s ease-out backwards; }
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(-30px); } to { opacity: 1; transform: translateX(0); } }
        .feedback-card::before { content: ""; position: absolute; top: 0; left: 0; bottom: 0; width: 5px; background: linear-gradient(180deg, #3b82f6, #8b5cf6, #ec4899); background-size: 100% 200%; animation: gradient-vertical 3s ease infinite; }
        @keyframes gradient-vertical { 0%, 100% { background-position: 50% 0%; } 50% { background-position: 50% 100%; } }
        .feedback-card:hover { box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12); transform: translateY(-6px); border-color: #3b82f6; }
        .feedback-card.correct::before { background: linear-gradient(180deg, #16a34a, #22c55e, #4ade80); }
        .feedback-card.incorrect::before { background: linear-gradient(180deg, #dc2626, #ef4444, #f87171); }
        .card-header-inner { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1rem; }
        .card-title-wrapper { flex: 1; display: flex; align-items: flex-start; gap: 0.75rem; }
        .question-number { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; border-radius: 8px; font-size: 0.85rem; font-weight: 700; flex-shrink: 0; margin-top: 2px; }
        .question-text { font-weight: 600; color: #102a43; font-size: 1.1rem; line-height: 1.4; transition: color 0.3s ease; flex: 1; }
        .answer-details { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1rem; }
        .answer-row { display: flex; align-items: flex-start; gap: 0.75rem; padding: 1rem; background: linear-gradient(135deg, #f8fafc, #f1f5f9); border-radius: 12px; border: 1px solid #e1e8f7; transition: all 0.3s ease; }
        .answer-label { font-weight: 600; color: #475569; min-width: 140px; flex-shrink: 0; display: flex; align-items: center; gap: 0.5rem; }
        .answer-value { color: #374151; line-height: 1.5; flex: 1; }
        .correct-answer { color: #16a34a; font-weight: 600; }
        .explanation-section { margin-top: 0.5rem; padding: 1.25rem; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 12px; border-left: 4px solid #3b82f6; }
        .explanation-header { font-weight: 700; color: #374151; margin-bottom: 0.75rem; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 0.5rem; }
        .explanation-text { color: #475569; line-height: 1.6; }
        .loading-state { text-align: center; padding: 3rem 2rem; color: #334e68; display: flex; flex-direction: column; align-items: center; gap: 1rem; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 16px; border: 2px dashed #cbd5e1; }
        .loading-spinner { width: 50px; height: 50px; border: 4px solid #e5e7eb; border-top: 4px solid #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .error-state { text-align: center; padding: 2.5rem 2rem; color: #dc2626; background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); border-radius: 16px; border: 2px solid #fca5a5; box-shadow: 0 8px 24px rgba(220, 38, 38, 0.15); display: flex; flex-direction: column; align-items: center; gap: 1rem; }
      `}</style>
    </div>
  );
}
