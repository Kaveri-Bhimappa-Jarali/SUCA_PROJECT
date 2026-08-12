// import React, { useEffect, useMemo, useState } from "react";
// import Sidebar from "../components/Sidebar";
// import Navbar from "../components/Navbar";
// import "../styles/DashboardContent.css";
// import "../styles/Performance.css";

// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Legend,
//   CartesianGrid,
// } from "recharts";

// // Icon imports - using lucide-react
// import { 
//   TrendingUp, 
//   Clock, 
//   Filter,
//   BarChart3,
//   BookOpen,
//   Target,
//   Calendar,
//   Award,
//   AlertCircle,
//   CheckCircle2
// } from "lucide-react";

// const API_BASE =
//   (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
//   "http://127.0.0.1:8000";

// const getAuth = () => {
//   try {
//     const a = JSON.parse(localStorage.getItem("auth") || "{}");
//     if (a?.uid || a?.email) return a;
//     const b = JSON.parse(localStorage.getItem("suca:user") || "{}");
//     if (b?.uid || b?.email) return { uid: b.uid, email: b.email, role: b.role };
//   } catch {}
//   return {};
// };

// const COLORS = {
//   score: "#3b82f6",  // blue-500
// };

// const fmtDate = (iso) => {
//   try {
//     const d = new Date(iso);
//     return d.toLocaleString();
//   } catch {
//     return iso;
//   }
// };

// const CustomTooltip = ({ active, payload }) => {
//   if (active && payload && payload.length) {
//     const data = payload[0].payload;
//     return (
//       <div style={{
//         backgroundColor: 'white',
//         padding: '12px 16px',
//         borderRadius: '8px',
//         border: '1px solid #e5e7eb',
//         boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
//       }}>
//         <p style={{ margin: 0, fontWeight: 'bold', color: '#111827' }}>
//           Test #{data.testNumber}
//         </p>
//         <p style={{ margin: '4px 0 0 0', color: '#3b82f6' }}>
//           Score: {data.score}%
//         </p>
//       </div>
//     );
//   }
//   return null;
// };

// export default function Performance() {
//   const [loading, setLoading] = useState(false);
//   const [err, setErr] = useState("");
//   const [data, setData] = useState(null);
//   const [selectedSubject, setSelectedSubject] = useState("All");
//   const [recent, setRecent] = useState([]);
//   const [loadingRecent, setLoadingRecent] = useState(false);
//   const [hoveredCard, setHoveredCard] = useState(null);

//   const subjects = useMemo(() => {
//     const base = (data?.summary?.subjects || []).filter(Boolean);
//     return ["All", ...base];
//   }, [data]);

//   const chartData = useMemo(() => {
//     const tests = Array.isArray(data?.tests) ? data.tests : [];
    
//     return tests.map((test, idx) => ({
//       name: `${idx + 1}`,
//       testNumber: idx + 1,
//       score: Number(test.score || 0),
//       subject: test.subject || "",
//       topic: test.topic || "",
//       correct: test.correct || 0,
//       total: test.total || 0,
//     }));
//   }, [data]);

//   useEffect(() => {
//     const load = async () => {
//       setLoading(true);
//       setErr("");
//       try {
//         const auth = getAuth();
//         const qp =
//           auth?.uid
//             ? `uid=${encodeURIComponent(auth.uid)}`
//             : auth?.email
//             ? `email=${encodeURIComponent(auth.email)}`
//             : "";

//         const sub =
//           selectedSubject && selectedSubject !== "All"
//             ? (qp ? "&" : "?") + `subject=${encodeURIComponent(selectedSubject)}`
//             : "";

//         const url = `${API_BASE}/api/performance/me${qp ? "?" + qp : ""}${sub}`;
//         const res = await fetch(url, { credentials: "include" });
//         const text = await res.text();
//         if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
//         const json = JSON.parse(text);
//         setData(json);
//       } catch (e) {
//         console.error("[performance] fetch error:", e);
//         setErr("Failed to load performance.");
//         setData(null);
//       } finally {
//         setLoading(false);
//       }
//     };
//     load();
//   }, [selectedSubject]);

//   useEffect(() => {
//     const loadRecent = async () => {
//       setLoadingRecent(true);
//       try {
//         const auth = getAuth();
//         const params = new URLSearchParams();

//         if (auth?.uid) params.set("uid", auth.uid);
//         if (auth?.email) params.set("email", auth.email);

//         if (data?.summary?.student_id) {
//           params.set("student_id", data.summary.student_id);
//         }

//         params.set("limit", "6");
//         if (selectedSubject && selectedSubject !== "All") {
//           params.set("subject", selectedSubject);
//         }

//         const url = `${API_BASE}/api/tests/recent?${params.toString()}`;
//         const res = await fetch(url, { credentials: "include" });
//         const json = await res.json();
//         if (!res.ok) throw new Error(json?.detail || `HTTP ${res.status}`);

//         setRecent(Array.isArray(json.recent) ? json.recent : []);
//       } catch (e) {
//         console.warn("[recent] load error:", e);
//         setRecent([]);
//       } finally {
//         setLoadingRecent(false);
//       }
//     };

//     loadRecent();
//   }, [selectedSubject, data?.summary?.student_id]);

//   return (
//     <div className="dashboard-container">
//       <Sidebar />
//       <div className="dashboard-main">
//         <Navbar />
        
//         <div className="student-dashboard">
//           {/* Welcome Section */}
//           <div className="welcome-section">
//             <h1 className="welcome-title">Performance Overview</h1>
//             <p className="welcome-subtitle">Track your progress and identify areas for improvement</p>
//           </div>

//           {/* Subject Filter Card - Centered */}
//           <div className="card">
//             <div className="card-header">
//               <h2 className="card-title">
//                 <Filter className="card-title-icon" size={20} />
//                 Filter by Subject
//               </h2>
//             </div>
//             <div className="filter-content-centered">
//               <div className="form-group-centered">
//                 <label htmlFor="subject-filter">Select Subject</label>
//                 <select
//                   id="subject-filter"
//                   className="form-select-centered"
//                   value={selectedSubject}
//                   onChange={(e) => setSelectedSubject(e.target.value)}
//                 >
//                   {subjects.map((s) => (
//                     <option key={s} value={s}>{s}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* Loading state */}
//           {loading && (
//             <div className="card loading-state">
//               <div className="loading-spinner"></div>
//               <p>Loading performance data...</p>
//             </div>
//           )}

//           {/* Error state */}
//           {!loading && err && (
//             <div className="card error-state">
//               <AlertCircle size={24} />
//               <p>{err}</p>
//             </div>
//           )}

//           {/* Performance Trend Chart */}
//           {!loading && !err && chartData.length > 0 && (
//             <div className="card">
//               <div className="card-header">
//                 <h2 className="card-title">
//                   <BarChart3 className="card-title-icon" size={20} />
//                   Performance Trend
//                 </h2>
//               </div>
//               <p className="section-subtitle">Your test scores over time - Hover over points for details</p>
//               <div className="chart-container">
//                 <ResponsiveContainer width="100%" height={300}>
//                   <LineChart
//                     data={chartData}
//                     margin={{ top: 20, right: 12, bottom: 24, left: 0 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
//                     <XAxis 
//                       dataKey="name" 
//                       angle={-15} 
//                       textAnchor="end" 
//                       height={60} 
//                       interval={0}
//                       fontSize={10}
//                     />
//                     <YAxis 
//                       domain={[0, 100]} 
//                       tickFormatter={(v) => `${v}%`}
//                       fontSize={12}
//                     />
//                     <Tooltip content={<CustomTooltip />} />
//                     <Legend wrapperStyle={{ marginTop: 12 }} />
//                     <Line 
//                       type="linear"
//                       dataKey="score" 
//                       name="Test Score" 
//                       stroke={COLORS.score}
//                       strokeWidth={2}
//                       dot={{ fill: COLORS.score, r: 4 }}
//                       activeDot={{ r: 6 }}
//                     />
//                   </LineChart>
//                 </ResponsiveContainer>
//               </div>
//             </div>
//           )}

//           {/* Empty state */}
//           {!loading && !err && chartData.length === 0 && (
//             <div className="card empty-state">
//               <BarChart3 size={48} className="empty-icon" />
//               <p>No performance data available for the selected criteria.</p>
//             </div>
//           )}

//           {/* Recent Test History */}
//           <div className="card">
//             <div className="card-header">
//               <h2 className="card-title">
//                 <BookOpen className="card-title-icon" size={20} />
//                 Recent Test History
//               </h2>
//             </div>
//             <p className="section-subtitle">Your most recent test attempts and performance</p>

//             {loadingRecent && (
//               <div className="loading-state">
//                 <div className="loading-spinner"></div>
//                 <p>Loading recent tests…</p>
//               </div>
//             )}
            
//             {!loadingRecent && recent.length === 0 && (
//               <div className="empty-state">
//                 <BookOpen size={48} className="empty-icon" />
//                 <p>No tests found for this selection.</p>
//               </div>
//             )}

//             {!loadingRecent && recent.length > 0 && (
//               <div className="recent-tests-grid">
//                 {recent.map((t, i) => {
//                   const riskLevel = t.risk ? t.risk.toLowerCase() : 'low';
//                   const riskClass = ['high', 'medium', 'low'].includes(riskLevel) ? riskLevel : 'low';
                  
//                   return (
//                     <div 
//                       key={`${t.subject}-${t.createdAt}-${i}`} 
//                       className={`recent-test-card ${hoveredCard === i ? 'card-hover' : ''}`}
//                       onMouseEnter={() => setHoveredCard(i)}
//                       onMouseLeave={() => setHoveredCard(null)}
//                     >
//                       <div className="card-header-inner">
//                         <div className="card-title-wrapper">
//                           <div className="test-subject">{t.subject || "Untitled"}</div>
//                           {t.topic && <div className="test-topic">{t.topic}</div>}
//                         </div>
//                         <span
//                           className={`risk-pill ${riskClass}`}
//                           title={`Score ${t.score}%`}
//                         >
//                           {riskClass === 'low' && <CheckCircle2 size={14} />}
//                           {riskClass === 'medium' && <AlertCircle size={14} />}
//                           {riskClass === 'high' && <AlertCircle size={14} />}
//                           {t.risk || 'Low'} Risk
//                         </span>
//                       </div>
//                       <div className="test-details">
//                         <div className="detail-item">
//                           <Target size={16} className="detail-icon" />
//                           <span>
//                             Score:{" "}
//                             <strong>
//                               {t.correct || 0}/{t.total || 0} ({Math.round(t.score || 0)}%)
//                             </strong>
//                           </span>
//                         </div>
//                         <div className="detail-item">
//                           <Calendar size={16} className="detail-icon" />
//                           <span>Date: {fmtDate(t.createdAt)}</span>
//                         </div>
//                         {t.difficulty && (
//                           <div className="detail-item">
//                             <Award size={16} className="detail-icon" />
//                             <span>Difficulty: {t.difficulty}</span>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </div>

//           {/* Quick Actions */}
//           {/* <div className="card">
//             <div className="card-header">
//               <h2 className="card-title">
//                 <TrendingUp className="card-title-icon" size={20} />
//                 Quick Actions
//               </h2>
//             </div>
//             <div className="actions-buttons">
//               <button 
//                 className="dashboard-btn primary" 
//                 onClick={() => window.location.href = "/student/take-test"}
//               >
//                 <BookOpen className="btn-icon" size={16} />
//                 Take a Test
//               </button>
//               <button 
//                 className="dashboard-btn secondary" 
//                 onClick={() => window.location.href = "/student/dashboard"}
//               >
//                 <BarChart3 className="btn-icon" size={16} />
//                 Back to Dashboard
//               </button>
//             </div>
//           </div> */}
//         </div>
//       </div>
//     </div>
//   );
// }






import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/DashboardContent.css";
import "../styles/Performance.css";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

import {
  BarChart3,
  Filter,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Calendar,
  Target,
  Award,
  TrendingUp,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

const getAuth = () => {
  try {
    const a = JSON.parse(localStorage.getItem("auth") || "{}");
    if (a?.uid || a?.email) return a;
    const b = JSON.parse(localStorage.getItem("suca:user") || "{}");
    if (b?.uid || b?.email) return { uid: b.uid, email: b.email, role: b.role };
  } catch {}
  return {};
};

const COLORS = { score: "#3b82f6" };


const fmtDate = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "12px 16px",
          borderRadius: "8px",
          border: "1px solid #e5e7eb",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <p style={{ margin: 0, fontWeight: "bold", color: "#111827" }}>
          Test #{data.testNumber}
        </p>
        <p style={{ margin: "4px 0 0 0", color: "#3b82f6" }}>
          Score: {data.score}%
        </p>
      </div>
    );
  }
  return null;
};

export default function Performance() {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
const [allSubjects, setAllSubjects] = useState(["All"]);

  // Grade Predictor state
  const [gpOpen, setGpOpen] = useState(false);
  const [gpLoading, setGpLoading] = useState(false);
  const [gpError, setGpError] = useState("");
  const [gpResult, setGpResult] = useState(null);

  const subjects = useMemo(() => {
    const base = (data?.summary?.subjects || []).filter(Boolean);
    return ["All", ...base];
  }, [data]);

  const chartData = useMemo(() => {
    const tests = Array.isArray(data?.tests) ? data.tests : [];
    return tests.map((test, idx) => ({
      name: `${idx + 1}`,
      testNumber: idx + 1,
      score: Number(test.score || 0),
      subject: test.subject || "",
      topic: test.topic || "",
      correct: test.correct || 0,
      total: test.total || 0,
      createdAt: test.createdAt,
    }));
  }, [data]);
useEffect(() => {
  (async () => {
    try {
      const auth = getAuth();
      const qp =
        auth?.uid
          ? `uid=${encodeURIComponent(auth.uid)}`
          : auth?.email
          ? `email=${encodeURIComponent(auth.email)}`
          : "";

      // IMPORTANT: do NOT append &subject=... here
      const url = `${API_BASE}/api/performance/me${qp ? "?" + qp : ""}`;
      const res = await fetch(url, { credentials: "include" });
      const text = await res.text();
      if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
      const json = JSON.parse(text);

      // Build a unique, clean list
      const base = Array.from(new Set((json?.summary?.subjects || []).filter(Boolean)));
      setAllSubjects(["All", ...base]);
    } catch {
      setAllSubjects(["All"]); // safe fallback
    }
  })();
}, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErr("");
      try {
        const auth = getAuth();
        const qp =
          auth?.uid
            ? `uid=${encodeURIComponent(auth.uid)}`
            : auth?.email
            ? `email=${encodeURIComponent(auth.email)}`
            : "";

        const sub =
          selectedSubject && selectedSubject !== "All"
            ? (qp ? "&" : "?") + `subject=${encodeURIComponent(selectedSubject)}`
            : "";

        const url = `${API_BASE}/api/performance/me${qp ? "?" + qp : ""}${sub}`;
        const res = await fetch(url, { credentials: "include" });
        const text = await res.text();
        if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
        const json = JSON.parse(text);
        setData(json);
      } catch (e) {
        console.error("[performance] fetch error:", e);
        setErr("Failed to load performance.");
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedSubject]);


  useEffect(() => {
    const loadRecent = async () => {
      setLoadingRecent(true);
      try {
        const auth = getAuth();
        const params = new URLSearchParams();

        if (auth?.uid) params.set("uid", auth.uid);
        if (auth?.email) params.set("email", auth.email);
        if (data?.summary?.student_id) params.set("student_id", data.summary.student_id);

        params.set("limit", "6");
        if (selectedSubject && selectedSubject !== "All") {
          params.set("subject", selectedSubject);
        }

        const url = `${API_BASE}/api/tests/recent?${params.toString()}`;
        const res = await fetch(url, { credentials: "include" });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.detail || `HTTP ${res.status}`);

        setRecent(Array.isArray(json.recent) ? json.recent : []);
      } catch (e) {
        console.warn("[recent] load error:", e);
        setRecent([]);
      } finally {
        setLoadingRecent(false);
      }
    };
    loadRecent();
  }, [selectedSubject, data?.summary?.student_id]);

  // Build subjects map (avg per subject; optionally for one subject)
  function buildSubjectsFromTests(tests, onlySubject = null) {
    const bySubj = {};
    const counts = {};
    (tests || []).forEach((t) => {
      const s = (t.subject || "").trim();
      if (!s) return;
      if (onlySubject && s.toLowerCase() !== onlySubject.toLowerCase()) return;
      const score = Number(t.score || 0);
      if (!bySubj[s]) {
        bySubj[s] = 0;
        counts[s] = 0;
      }
      bySubj[s] += score;
      counts[s] += 1;
    });
    const avgs = {};
    Object.keys(bySubj).forEach((s) => {
      avgs[s] = Math.round((bySubj[s] / counts[s]) * 100) / 100;
    });
    return avgs;
  }

  // Try preferred path, then fallback to /grade/grade/*
  async function postPredictMinimal(payload) {
    const primary = `${API_BASE}/grade/predict-minimal`;
    const fallback = `${API_BASE}/grade/grade/predict-minimal`;

    let res = await fetch(primary, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await fetch(fallback, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
    }
    return res;
  }

  async function runGradePredictor() {
    try {
      setGpLoading(true);
      setGpError("");
      setGpResult(null);

      const auth = getAuth();
      const studentId =
        data?.summary?.student_id || (auth?.uid ? auth.uid : auth?.email || "0");

      const subjectsMap = buildSubjectsFromTests(
        data?.tests || [],
        selectedSubject !== "All" ? selectedSubject : null
      );

      if (!subjectsMap || Object.keys(subjectsMap).length === 0) {
        setGpError("No tests found to compute subject scores.");
        return;
      }

      const res = await postPredictMinimal({ id: studentId, subjects: subjectsMap });
      const text = await res.text();
      if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
      const json = JSON.parse(text);
      setGpResult(json);
      setGpOpen(true);
    } catch (e) {
      console.error("grade predictor error:", e);
      setGpError(e?.message || "Failed to predict grade.");
    } finally {
      setGpLoading(false);
    }
  }

  // ---------- Professional Grade Predictor Card ----------
  const renderGpResult = () => {
    if (!gpOpen) return null;

    const metricsWrap = {
      listStyle: "none",
      padding: 0,
      margin: "8px 0 14px",
      display: "flex",
      gap: 16,
      flexWrap: "wrap",
    };
    const metric = {
      background: "#f8fafc",
      border: "1px solid #eef2f7",
      borderRadius: 10,
      padding: "10px 14px",
      minWidth: 160,
      display: "flex",
      flexDirection: "column",
      gap: 4,
    };
    const metricLabel = { fontSize: 12, color: "#6b7280", letterSpacing: ".2px" };
    const metricValue = { fontSize: 16, fontWeight: 700, color: "#0f172a" };

    const tableWrap = { overflow: "auto", borderTop: "1px dashed #e5e7eb", paddingTop: 14 };
    const table = {
      width: "100%",
      borderCollapse: "separate",
      borderSpacing: 0,
      fontSize: 14,
    };
    const th = {
      textAlign: "left",
      fontWeight: 700,
      color: "#374151",
      padding: "10px 12px",
      background: "#f9fafb",
      borderBottom: "1px solid #e5e7eb",
    };
    const td = {
      padding: "10px 12px",
      borderBottom: "1px solid #f1f5f9",
      color: "#111827",
    };

    const headStyles = {
      subject: { ...th, textAlign: "left", width: "50%" },
      num: { ...th, textAlign: "right", width: "16%", whiteSpace: "nowrap" },
      grade: { ...th, textAlign: "center", width: "18%" },
    };
    const cellStyles = {
      subject: { ...td, textAlign: "left" },
      num: { ...td, textAlign: "right", whiteSpace: "nowrap" },
      grade: { ...td, textAlign: "center" },
    };

    return (
      <div className="card" style={{ marginTop: "16px" }}>
        <div
          className="card-header"
          style={{ 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "space-between", 
            gap: 8,
            cursor: "pointer"
          }}
          onClick={() => setGpOpen(false)}
        >
          <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <TrendingUp size={20} />
            Grade Predictor Results
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {gpLoading && <span className="loading-spinner" style={{ marginLeft: 12 }} />}
            <ChevronUp size={20} />
          </div>
        </div>

        {gpError && (
          <div className="error-state" style={{ padding: 12 }}>
            <AlertCircle size={18} /> <span style={{ marginLeft: 8 }}>{gpError}</span>
          </div>
        )}

        {!gpError && gpResult && (
          <div style={{ display: "grid", gap: 16 }}>
            {/* Top metrics row */}
            {gpResult.summary && (
              <ul style={metricsWrap}>
                <li style={metric}>
                  <span style={metricLabel}>Current Avg</span>
                  <span style={metricValue}>
                    {(gpResult.summary.current_average ?? 0).toFixed(2)}%
                  </span>
                </li>
                <li style={metric}>
                  <span style={metricLabel}>Predicted Avg</span>
                  <span style={metricValue}>
                    {(gpResult.summary.predicted_average ?? 0).toFixed(2)}%
                  </span>
                </li>
                <li style={metric}>
                  <span style={metricLabel}>Δ Improvement</span>
                  <span style={metricValue}>
                    {(
                      (gpResult.summary.predicted_average ?? 0) -
                      (gpResult.summary.current_average ?? 0)
                    ).toFixed(2)}
                    %
                  </span>
                </li>
                <li style={metric}>
                  <span style={metricLabel}>Subjects</span>
                  <span style={metricValue}>
                    {gpResult.summary?.subjects_count ??
                      Object.keys(gpResult.predictions || {}).length}
                  </span>
                </li>
              </ul>
            )}

            {/* Aligned results table */}
            <div style={tableWrap}>
              <table style={table}>
                <thead>
                  <tr>
                    <th style={headStyles.subject}>Subject</th>
                    <th style={headStyles.num}>Current</th>
                    <th style={headStyles.num}>Predicted</th>
                    <th style={headStyles.grade}>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(gpResult.predictions || {}).map(([subject, p], i) => (
                    <tr
                      key={subject}
                      style={{ background: i % 2 === 0 ? "#fcfdff" : "transparent" }}
                    >
                      <td style={cellStyles.subject}>{subject}</td>
                      <td style={cellStyles.num}>
                        {Number(p.current_score ?? 0).toFixed(2)}%
                      </td>
                      <td style={cellStyles.num}>
                        {Number(p.predicted_score ?? 0).toFixed(2)}%
                      </td>
                      <td style={cellStyles.grade}>{p.predicted_grade ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />

        <div className="student-dashboard">
          <div className="welcome-section">
            <h1 className="welcome-title">Performance Overview</h1>
            <p className="welcome-subtitle">
              Track your progress and identify areas for improvement
            </p>
          </div>

          {/* Subject Filter */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Filter className="card-title-icon" size={20} />
                Filter by Subject
              </h2>
            </div>
            <div className="filter-content-centered">
              <div className="form-group-centered">
                <label htmlFor="subject-filter">Select Subject</label>
                {/* <select
                  id="subject-filter"
                  className="form-select-centered"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  {subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select> */}
                <select
  id="subject-filter"
  className="form-select-centered"
  value={selectedSubject}
  onChange={(e) => setSelectedSubject(e.target.value)}
>
  {allSubjects.map((s) => (
    <option key={s} value={s}>
      {s}
    </option>
  ))}
</select>

               

              </div>
            </div>
          </div>

          {/* Loading / Error */}
          {loading && (
            <div className="card loading-state">
              <div className="loading-spinner"></div>
              <p>Loading performance data...</p>
            </div>
          )}
          {!loading && err && (
            <div className="card error-state">
              <AlertCircle size={24} />
              <p>{err}</p>
            </div>
          )}

          {/* Performance Trend */}
          {!loading && !err && chartData.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <BarChart3 className="card-title-icon" size={20} />
                  Performance Trend
                </h2>
              </div>

              <p className="section-subtitle">
                Your test scores over time — Hover over points for details
              </p>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 20, right: 12, bottom: 24, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
                    <XAxis
                      dataKey="name"
                      angle={-15}
                      textAnchor="end"
                      height={60}
                      interval={0}
                      fontSize={10}
                    />
                    <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ marginTop: 12 }} />
                    <Line
                      type="linear"
                      dataKey="score"
                      name="Test Score"
                      stroke={COLORS.score}
                      strokeWidth={2}
                      dot={{ fill: COLORS.score, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Grade Predictor Button - Now below the graph */}
              <div style={{ 
                display: "flex", 
                justifyContent: "center", 
                marginTop: "24px",
                paddingTop: "20px",
                borderTop: "1px solid #e5e7eb"
              }}>
                <button
                  className="dashboard-btn primary"
                  onClick={gpOpen ? () => setGpOpen(false) : runGradePredictor}
                  disabled={gpLoading || loading}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 24px",
                    fontSize: "16px",
                    fontWeight: "600",
                    borderRadius: "8px",
                    background: gpOpen ? "#6b7280" : "#3b82f6",
                    color: "white",
                    border: "none",
                    cursor: (gpLoading || loading) ? "not-allowed" : "pointer",
                    opacity: (gpLoading || loading) ? 0.6 : 1,
                    transition: "all 0.2s ease",
                    boxShadow: "0 2px 4px rgba(59, 130, 246, 0.3)",
                  }}
                  onMouseEnter={(e) => {
                    if (!gpLoading && !loading) {
                      e.target.style.transform = "translateY(-2px)";
                      e.target.style.boxShadow = "0 4px 8px rgba(59, 130, 246, 0.4)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!gpLoading && !loading) {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "0 2px 4px rgba(59, 130, 246, 0.3)";
                    }
                  }}
                >
                  <TrendingUp size={20} />
                  {gpLoading ? "Analyzing..." : gpOpen ? "Hide Predictions" : "Get Grade Predictions"}
                  {gpOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>
          )}

          {/* No data */}
          {!loading && !err && chartData.length === 0 && (
            <div className="card empty-state">
              <BarChart3 size={48} className="empty-icon" />
              <p>No performance data available for the selected criteria.</p>
              
              {/* Grade Predictor Button for empty state */}
              <div style={{ 
                display: "flex", 
                justifyContent: "center", 
                marginTop: "24px"
              }}>
                <button
                  className="dashboard-btn primary"
                  onClick={runGradePredictor}
                  disabled={gpLoading || loading}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 24px",
                    fontSize: "16px",
                    fontWeight: "600",
                    borderRadius: "8px",
                    background: "#3b82f6",
                    color: "white",
                    border: "none",
                    cursor: (gpLoading || loading) ? "not-allowed" : "pointer",
                    opacity: (gpLoading || loading) ? 0.6 : 1,
                    transition: "all 0.2s ease",
                    boxShadow: "0 2px 4px rgba(59, 130, 246, 0.3)",
                  }}
                >
                  <TrendingUp size={20} />
                  {gpLoading ? "Analyzing..." : "Get Grade Predictions"}
                </button>
              </div>
            </div>
          )}

          {/* Grade Predictor results card */}
          {renderGpResult()}

          {/* Recent Test History */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BookOpen className="card-title-icon" size={20} />
                Recent Test History
              </h2>
            </div>
            <p className="section-subtitle">Your most recent test attempts and performance</p>

            {loadingRecent && (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Loading recent tests…</p>
              </div>
            )}

            {!loadingRecent && recent.length === 0 && (
              <div className="empty-state">
                <BookOpen size={48} className="empty-icon" />
                <p>No tests found for this selection.</p>
              </div>
            )}

            {!loadingRecent && recent.length > 0 && (
              <div className="recent-tests-grid">
                {recent.map((t, i) => {
                  const riskLevel = t.risk ? t.risk.toLowerCase() : "low";
                  const riskClass = ["high", "medium", "low"].includes(riskLevel)
                    ? riskLevel
                    : "low";
                  return (
                    <div
                      key={`${t.subject}-${t.createdAt}-${i}`}
                      className={`recent-test-card ${hoveredCard === i ? "card-hover" : ""}`}
                      onMouseEnter={() => setHoveredCard(i)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <div className="card-header-inner">
                        <div className="card-title-wrapper">
                          <div className="test-subject">{t.subject || "Untitled"}</div>
                          {t.topic && <div className="test-topic">{t.topic}</div>}
                        </div>
                        <span className={`risk-pill ${riskClass}`} title={`Score ${t.score}%`}>
                          {riskClass === "low" && <CheckCircle2 size={14} />}
                          {riskClass !== "low" && <AlertCircle size={14} />}
                          {t.risk || "Low"} Risk
                        </span>
                      </div>
                      <div className="test-details">
                        <div className="detail-item">
                          <Target size={16} className="detail-icon" />
                          <span>
                            Score:{" "}
                            <strong>
                              {t.correct || 0}/{t.total || 0} ({Math.round(t.score || 0)}%)
                            </strong>
                          </span>
                        </div>
                        <div className="detail-item">
                          <Calendar size={16} className="detail-icon" />
                          <span>Date: {fmtDate(t.createdAt)}</span>
                        </div>
                        {t.difficulty && (
                          <div className="detail-item">
                            <Award size={16} className="detail-icon" />
                            <span>Difficulty: {t.difficulty}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}