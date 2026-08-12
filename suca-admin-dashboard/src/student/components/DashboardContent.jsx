import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/DashboardContent.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

// Icon imports
import { 
  BookOpen, 
  TrendingUp, 
  Calendar, 
  Target, 
  CheckCircle,
  Clock,
  BarChart3,
  FileText,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const getAuth = () => {
  try {
    const a = JSON.parse(localStorage.getItem("auth") || "{}");
    if (a?.uid || a?.email) return a;
  } catch {}
  try {
    const b = JSON.parse(localStorage.getItem("suca:user") || "{}");
    if (b?.uid || b?.email) return { uid: b.uid, email: b.email };
  } catch {}
  return {};
};

const fmtDate = (v) => {
  try {
    const d = new Date(v);
    return isNaN(d) ? "—" : d.toLocaleString();
  } catch {
    return "—";
  }
};

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const score = payload[0].value;
    const getPerformanceText = (score) => {
      if (score >= 90) return "Excellent! 🎯";
      if (score >= 80) return "Great job! 😊";
      if (score >= 70) return "Good work! 👍";
      if (score >= 60) return "Not bad! 😐";
      if (score >= 50) return "Needs improvement 🤔";
      return "Let's work on this! 😞";
    };

    return (
      <div className="custom-tooltip">
        <p style={{ fontWeight: 'bold', margin: '0 0 4px 0', color: '#1e293b' }}>
          {label}
        </p>
        <p style={{ margin: '0 0 4px 0', color: '#3b82f6' }}>
          Score: <strong>{score}%</strong>
        </p>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          {getPerformanceText(score)}
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardContent() {
  const navigate = useNavigate();

  // const [latestTest, setLatestTest] = useState(null);
  // const [gradeData, setGradeData] = useState([]);
  // const [testsAttempted, setTestsAttempted] = useState(0);
  // const [overallProgress, setOverallProgress] = useState("On Track");
  // const [overallProgressPercentage, setOverallProgressPercentage] = useState(78);

  const [latestTest, setLatestTest] = useState(null);
const [gradeData, setGradeData] = useState([]);
const [testsAttempted, setTestsAttempted] = useState(0);
const overallProgressPercentage = useMemo(() => {
  if (!latestTest) return 0;
  if (latestTest.total) {
    const num = Number(latestTest.correct || 0);
    const den = Number(latestTest.total || 0);
    if (!den) return 0;
    return Math.round((num / den) * 100);
  }
  const s = Number(latestTest?.score);
  return Number.isFinite(s) ? Math.round(s) : 0;
}, [latestTest]);

const overallProgress = useMemo(() => {
  const pct = overallProgressPercentage;
  return pct >= 70 ? "On Track" : pct >= 40 ? "Needs Work" : "At Risk";
}, [overallProgressPercentage]);



  const auth = useMemo(() => getAuth(), []);
  const qp = useMemo(() => {
    const p = new URLSearchParams();
    if (auth?.uid) p.set("uid", auth.uid);
    if (auth?.email) p.set("email", auth.email);
    return p.toString();
  }, [auth]);

  useEffect(() => {
    if (!auth?.uid && !auth?.email) {
      console.warn("No uid/email in localStorage. Redirecting to login.");
      return;
    }

    // const fetchLatest = async () => {
    //   try {
    //     const { data } = await axios.get(`${API_BASE}/api/tests/latest?${qp}`, {
    //       withCredentials: true,
    //     });
    //     setLatestTest(data || null);

    //     const pct =
    //       data?.total
    //         ? Math.round((Number(data.correct || 0) / Number(data.total)) * 100)
    //         : Math.round(Number(data?.score || 0));
    //     if (!isNaN(pct)) {
    //       setOverallProgress(pct >= 70 ? "On Track" : pct >= 40 ? "Needs Work" : "At Risk");
    //       setOverallProgressPercentage(pct);
    //     }
    //   } catch (e) {
    //     setLatestTest(null);
    //   }
    // };
const fetchLatest = async () => {
  try {
    const { data } = await axios.get(`${API_BASE}/api/tests/latest?${qp}`, {
      withCredentials: true,
    });
    setLatestTest(data || null);
  } catch {
    setLatestTest(null);
  }
};


    const fetchRecent = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/tests/recent?${qp}&limit=5`, {
          withCredentials: true,
        });
        const recent = Array.isArray(data?.recent) ? data.recent : [];
        const chartData = recent.map((t, i) => ({
          test: `Test ${i + 1}`,
          score: Number(t?.score ?? 0) || 0,
        }));
        setGradeData(chartData);
      } catch (e) {
        setGradeData([]);
      }
    };

    const fetchCount = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/tests/my-count?${qp}`, {
          withCredentials: true,
        });
        setTestsAttempted(Number(data?.total_tests_attempted || 0));
      } catch (e) {
        setTestsAttempted(0);
      }
    };

    fetchLatest();
    fetchRecent();
    fetchCount();
  }, [auth, qp]);
  

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />
        
        <div className="student-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Welcome back{auth?.name ? `, ${auth.name}` : ""}!</h1>
            <p className="welcome-subtitle">Here's your academic overview at a glance.</p>
          </div>

          {/* Side by Side Progress Cards - Simplified */}
          <div className="cards-side-by-side">
            {/* Tests Attempted Card */}
            <div className="progress-card tests-attempted">
              <div className="progress-header">
                <h2 className="progress-title">
                  <CheckCircle size={18} className="card-title-icon" />
                  Tests Attempted
                </h2>
              </div>
              <div className="progress-content">
                <h3 className="progress-value-large">{testsAttempted}</h3>
              </div>
            </div>

            {/* Overall Progress Card */}
            <div className="progress-card overall-progress">
              <div className="progress-header">
                <h2 className="progress-title">
                  <TrendingUp size={18} className="card-title-icon" />
                  Overall Progress
                </h2>
              </div>
              <div className="progress-content">
                {/* <h3 className="progress-value-large">{overallProgressPercentage}%</h3> */}
                <h3 className="progress-value-large">{overallProgressPercentage}%</h3>

              </div>
            </div>
          </div>

          {/* Performance Trend */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BarChart3 className="card-title-icon" size={20} />
                Performance Trend
              </h2>
            </div>
            <p className="section-subtitle">Your recent test scores - Hover over bars to see performance emojis</p>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart 
                  data={gradeData.length ? gradeData : [{ test: "N/A", score: 0 }]}
                  barCategoryGap="20%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e1e8f7" />
                  <XAxis 
                    dataKey="test" 
                    stroke="#6c757d" 
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#6c757d" 
                    fontSize={12}
                    domain={[0, 100]}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Bar 
                    dataKey="score" 
                    radius={[8, 8, 0, 0]}
                    fill="#3b82f6"
                    isAnimationActive={false}
                    activeBar={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Latest Test Feedback */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <FileText className="card-title-icon" size={20} />
                Latest Test Feedback
              </h2>
            </div>
            {latestTest ? (
              <div className="feedback-content">
                <p className="test-title">
                  {(latestTest.subject || "—") +
                    (Array.isArray(latestTest.topics) && latestTest.topics.length
                      ? ` — ${latestTest.topics.join(", ")}`
                      : latestTest.topic
                      ? ` — ${latestTest.topic}`
                      : "")}
                </p>

                <div className="test-details">
                  <div className="detail-item">
                    <Target size={16} className="detail-icon" />
                    <span>
                      Score:{" "}
                      {latestTest?.total
                        ? `${Math.round(
                            (Number(latestTest.correct || 0) / Number(latestTest.total)) * 100
                          )}%`
                        : `${Math.round(Number(latestTest?.score || 0))}%`}
                    </span>
                  </div>
                  <div className="detail-item">
                    <Clock size={16} className="detail-icon" />
                    <span>Date: {fmtDate(latestTest?.createdAt)}</span>
                  </div>
                </div>

                <div className="recommendations">
                  {Array.isArray(latestTest?.recommendations) &&
                  latestTest.recommendations.length > 0 ? (
                    latestTest.recommendations.map((rec, idx) => (
                      <div key={idx} className="recommendation-item">
                        • {rec}
                      </div>
                    ))
                  ) : (
                    <div className="recommendation-item">Keep up the good work!</div>
                  )}
                </div>

                <button
                  className="dashboard-btn secondary"
                  onClick={() => navigate("/student/test-feedback")}
                >
                  <FileText className="btn-icon" size={16} />
                  View detailed feedback
                </button>
              </div>
            ) : (
              <div className="feedback-content">
                <div className="empty-state">
                  <FileText size={48} className="empty-icon" />
                  <p>No latest test feedback available.</p>
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Test */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Calendar className="card-title-icon" size={20} />
                Upcoming Test
              </h2>
            </div>
            <div className="upcoming-content">
              <p className="test-title">Java Programming</p>
              <div className="test-details">
                <div className="detail-item">
                  <Calendar className="detail-icon" size={16} />
                  <span>Date: 28th Sept, 2025</span>
                </div>
                <div className="detail-item">
                  <Target className="detail-icon" size={16} />
                  <span>Topic: OOPS concepts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BookOpen className="card-title-icon" size={20} />
                Quick Actions
              </h2>
            </div>
            <div className="actions-buttons">
              <button 
                className="dashboard-btn primary" 
                onClick={() => navigate("/student/take-test")}
              >
                <BookOpen className="btn-icon" size={16} />
                Take a Test
              </button>
              <button 
                className="dashboard-btn secondary" 
                onClick={() => navigate("/student/performance")}
              >
                <BarChart3 className="btn-icon" size={16} />
                View Performance
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}