import React, { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/DashboardContent.css";
import "../styles/RecommendationPage.css";

// Icon imports - using lucide-react
import { 
  Lightbulb, 
  TrendingUp, 
  TrendingDown,
  Target,
  Award,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Sparkles,
  ArrowRight,
  Hash,
  Layers,
  AlertCircle
} from "lucide-react";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  process.env.REACT_APP_API_BASE ||
  "http://127.0.0.1:8000/api/recommendations";

// read whatever your login stored (auth or sucauser)
const getAuth = () => {
  try {
    const a = JSON.parse(localStorage.getItem("auth") || "{}");
    if (a?.uid || a?.email) return a;

    const b = JSON.parse(localStorage.getItem("sucauser") || "{}");
    if (b?.uid || b?.email)
      return { uid: b.uid, email: b.email, role: b.role || "student" };
  } catch {}
  return {};
};

// per-UID cache of canonical S### so you never mix IDs between users
const getCachedSidForUid = (uid) => {
  try {
    const map = JSON.parse(localStorage.getItem("studentIdByUid") || "{}");
    return uid ? map[uid] || "" : "";
  } catch {
    return "";
  }
};
const setCachedSidForUid = (uid, sid) => {
  try {
    const map = JSON.parse(localStorage.getItem("studentIdByUid") || "{}");
    if (uid) {
      map[uid] = sid;
      localStorage.setItem("studentIdByUid", JSON.stringify(map));
    }
    localStorage.setItem("studentId", sid);
  } catch {}
};

// pretty helpers
const pct = (n) => Math.max(0, Math.min(100, Math.round(Number(n || 0))));
const pillClass = (p) =>
  p === "High" ? "high" : p === "Medium" ? "medium" : "low";

export default function RecommendationPage() {
  const [activeTab, setActiveTab] = useState("improve"); // improve|excellence
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);

  const [meMode, setMeMode] = useState(false);
  const [meQuery, setMeQuery] = useState("");

  const authRef = useRef(getAuth());
  const lastUidRef = useRef(authRef.current.uid || "");

  // Resolve canonical S### for logged-in user
  useEffect(() => {
    let cancelled = false;
    const auth = getAuth();
    authRef.current = auth;

    if (auth.uid && auth.uid !== lastUidRef.current) {
      lastUidRef.current = auth.uid;
      setStudentId("");
    }

    // cache hit?
    const cachedSid = auth.uid ? getCachedSidForUid(auth.uid) : "";
    if (cachedSid) {
      if (!cancelled) {
        setMeMode(true);
        setMeQuery(`?uid=${encodeURIComponent(auth.uid)}`);
        setStudentId(cachedSid);
      }
      return;
    }

    const qp = auth.uid
      ? `uid=${encodeURIComponent(auth.uid)}`
      : auth.email
      ? `email=${encodeURIComponent(auth.email)}`
      : "";

    if (!qp) return;

    const run = async () => {
      try {
        const res = await fetch(`${API_BASE}/me?${qp}`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(await res.text());
        const { student_id } = await res.json();
        if (!cancelled) {
          setMeMode(true);
          setMeQuery(`?${qp}`);
          setStudentId(student_id);
          setCachedSidForUid(auth.uid || auth.email || "anon", student_id);
        }
      } catch {
        // non-fatal; page still works if admin manually picks SID
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch recommendations (prefer /me/all-tests when available)
  const fetchRecs = async (sid) => {
    setLoading(true);
    setErr("");
    setData(null);
    try {
      let url = "";
      if (meMode && meQuery) url = `${API_BASE}/me/all-tests${meQuery}`;
      else {
        const target = sid || studentId;
        if (!target) {
          setLoading(false);
          return;
        }
        url = `${API_BASE}/${encodeURIComponent(target)}/all-tests`;
      }
      const res = await fetch(url, { credentials: "include" });
      const text = await res.text();
      if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
      const json = JSON.parse(text || "{}");
      setData(json);
      if (json?.summary?.student_id) setStudentId(json.summary.student_id);
    } catch (e) {
      setErr("Failed to load recommendations.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // Initial + on identity ready
  useEffect(() => {
    if (meMode) {
      if (meQuery) fetchRecs();
    } else if (studentId) {
      fetchRecs(studentId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, meMode, meQuery]);

  // Normalize API → lists the UI expects
  const improve = useMemo(() => data?.improvement ?? [], [data]);
  const excellence = useMemo(() => data?.excellence ?? [], [data]);

  // Auto-switch tab if no "improve" items exist
  useEffect(() => {
    if (!data) return;
    if ((improve || []).length === 0 && (excellence || []).length > 0)
      setActiveTab("excellence");
  }, [data]); // eslint-disable-line

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />
        
        <div className="student-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Recommendations & Progress</h1>
            <p className="welcome-subtitle">Track your learning progress and areas for improvement</p>
          </div>

          {/* All Stats in 2x3 Grid */}
          {data?.summary && (
            <div className="stats-grid">
              <div className="progress-card student-id">
                <div className="progress-header">
                  <h2 className="progress-title">
                    <Hash size={18} className="card-title-icon" />
                    Student ID
                  </h2>
                </div>
                <div className="progress-content">
                  <h3 className="progress-value">{data.summary.student_id}</h3>
                </div>
              </div>

              <div className="progress-card topics-analyzed">
                <div className="progress-header">
                  <h2 className="progress-title">
                    <Layers size={18} className="card-title-icon" />
                    Topics Analyzed
                  </h2>
                </div>
                <div className="progress-content">
                  <h3 className="progress-value">{data.summary.total_topics_analyzed}</h3>
                </div>
              </div>

              <div className="progress-card areas-improve">
                <div className="progress-header">
                  <h2 className="progress-title">
                    <TrendingUp size={18} className="card-title-icon" />
                    Areas to Improve
                  </h2>
                </div>
                <div className="progress-content">
                  <h3 className="progress-value">{data.summary.improvement}</h3>
                </div>
              </div>

              <div className="progress-card areas-excellence">
                <div className="progress-header">
                  <h2 className="progress-title">
                    <Sparkles size={18} className="card-title-icon" />
                    Areas of Excellence
                  </h2>
                </div>
                <div className="progress-content">
                  <h3 className="progress-value">{data.summary.excellence}</h3>
                </div>
              </div>

              <div className="progress-card high-priority">
                <div className="progress-header">
                  <h2 className="progress-title">
                    <AlertTriangle size={18} className="card-title-icon" />
                    Subjects with High risk
                  </h2>
                </div>
                <div className="progress-content">
                  <h3 className="progress-value">{data.summary.high_priority}</h3>
                </div>
              </div>

              {/* Empty card to maintain grid layout */}
              {/* <div className="progress-card empty-card">
                <div className="progress-header">
                  <h2 className="progress-title">
                    <Target size={18} className="card-title-icon" />
                    Ready to Improve
                  </h2>
                </div>
                <div className="progress-content">
                  <h3 className="progress-value">—</h3>
                </div>
              </div> */}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="card loading-state">
              <div className="loading-spinner"></div>
              <p>Loading recommendations...</p>
            </div>
          )}

          {/* Error state */}
          {!loading && err && (
            <div className="card error-state">
              <AlertCircle size={24} />
              <p>{err}</p>
            </div>
          )}

          {/* Tabs Section */}
          {!loading && !err && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <Lightbulb className="card-title-icon" size={20} />
                  Detailed Recommendations
                </h2>
              </div>
              
              <div className="section-tabs">
                <button
                  className={`section-tab ${activeTab === "improve" ? "active" : ""}`}
                  onClick={() => setActiveTab("improve")}
                >
                  <TrendingDown size={18} />
                  Areas to Improve
                </button>
                <button
                  className={`section-tab ${activeTab === "excellence" ? "active" : ""}`}
                  onClick={() => setActiveTab("excellence")}
                >
                  <Award size={18} />
                  Areas of Excellence
                </button>
              </div>

              {/* Recommendations Grid */}
              <div className="recommendations-grid">
                {(activeTab === "improve" ? improve : excellence).map(
                  (item, i) => {
                    const isImprove = activeTab === "improve";
                    const badge =
                      isImprove && item.priority
                        ? pillClass(item.priority)
                        : "success";
                    const value = pct(item.student_score);
                    const avg = pct(item.average_score);

                    return (
                      <div className="recommendation-card" key={`${item.subject}-${item.topic}-${i}`}>
                        <div className="card-header-inner">
                          <div className="card-title-wrapper">
                            <div className="recommendation-topic">{item.topic}</div>
                            <div className="recommendation-subject">{item.subject}</div>
                          </div>
                          <span className={`risk-pill ${badge}`}>
                            {badge === 'high' && <AlertTriangle size={14} />}
                            {badge === 'medium' && <AlertCircle size={14} />}
                            {badge === 'low' && <CheckCircle2 size={14} />}
                            {badge === 'success' && <Sparkles size={14} />}
                            {isImprove
                              ? (item.priority || "Low")
                              : "Excellent"}
                          </span>
                        </div>

                        <p className="recommendation-description">
                          {isImprove ? (
                            <>
                              Enhance understanding of{" "}
                              <strong>{item.topic}</strong>. Your score{" "}
                              {value}% vs average {avg}%.
                            </>
                          ) : (
                            <>
                              You outperformed the average: {value}% vs {avg}%.
                            </>
                          )}
                        </p>

                        <div className="progress-section">
                          <div className="progress-row">
                            <span>
                              <BarChart3 size={16} className="detail-icon" />
                              {isImprove ? "Progress" : "Mastery Level"}
                            </span>
                            <span>{value}%</span>
                          </div>
                          <div className="progress-track">
                            <div
                              className={`progress-fill ${
                                isImprove
                                  ? badge === "high"
                                    ? "high-risk"
                                    : "medium-risk"
                                  : "low-risk"
                              }`}
                              style={{ width: `${value}%` }}
                            />
                          </div>
                        </div>

                        <div className="recommendation-actions">
                          {isImprove ? (
                            <>
                              <span className="improvement-text">
                                <Target size={16} className="detail-icon" />
                                Focus on this topic
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="success-text">
                                <CheckCircle2 size={16} className="detail-icon" />
                                Keep up the good work!
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}

                {(activeTab === "improve" ? improve : excellence).length === 0 && (
                  <div className="empty-state">
                    <Target size={48} className="empty-icon" />
                    <p>
                      No items in this section yet. Take a test to generate
                      recommendations.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}