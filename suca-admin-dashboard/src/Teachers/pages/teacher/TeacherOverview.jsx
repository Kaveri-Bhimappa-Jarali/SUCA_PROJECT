import { useEffect, useState } from 'react';
import Navbar from '../../../student/components/Navbar';
import { useNavigate } from 'react-router-dom';
import {
  FaChalkboardTeacher, FaUsers, FaTasks,
  FaCheckCircle, FaCalendarAlt, FaPlusCircle, FaUserPlus
} from 'react-icons/fa';
import { onAuthStateChanged, getAuth } from "firebase/auth";
import { api } from "../../lib/api";

/* ---------- Helper to read a sensible class label from string OR object ---------- */
function readClassName(obj = {}) {
  if (typeof obj === 'string') return obj; // handles ["class-c"]

  const main =
    obj.name ||
    obj.class_name ||
    obj.title ||
    obj.code ||
    obj.label ||
    obj.class ||
    obj.grade ||
    '';

  const subj = obj.subject;
  const sec = obj.section || obj.section_name || obj.division;

  const parts = [main, subj].filter(Boolean);
  const base = parts.length ? parts.join(' • ') : main;

  if (base && sec) return `${base} (${sec})`;
  if (base) return base;
  return 'Class';
}

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.overview-section {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
}

/* Welcome Section */
.welcome-section { margin-bottom: 2.5rem; animation: fadeInUp 0.6s ease-out; text-align: center; }
@keyframes fadeInUp { from {opacity:0; transform:translateY(20px);} to {opacity:1; transform:translateY(0);} }
.welcome-title {
  margin: 0 0 8px; font-size: 2.5rem; font-weight: 900; letter-spacing: -0.025em; color: #102a43;
  background: linear-gradient(135deg, #102a43, #3b82f6);
  background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
.welcome-subtitle { margin: 0; color: #627d98; font-size: 1.125rem; font-weight: 500; line-height: 1.6; }

/* Overview Card */
.overview-card {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border-radius: 20px; padding: 2rem; border: 1px solid #e1e8f7;
  box-shadow: 0 6px 20px rgba(0,0,0,0.06); position: relative; overflow: hidden; margin-bottom: 2rem;
}
.overview-card::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); background-size: 200% 100%;
  animation: gradient 3s ease infinite;
}
@keyframes gradient { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px; }
.stat-item { display: flex; align-items: center; gap: 16px; transition: all 0.3s ease; }
.stat-item:hover { transform: translateY(-3px); box-shadow: 0 6px 16px rgba(0,0,0,0.12); }
.stat-icon {
  width: 48px; height: 48px; border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8px 24px rgba(59,130,246,0.4);
}
.stat-icon svg { font-size: 20px; color: #ffffff; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1)); }
.stat-number { font-size: 24px; font-weight: 700; color: #1e293b; line-height: 1; margin-bottom: 4px; }
.stat-label { font-size: 0.95rem; color: #475569; }
.stat-sublabel { display: block; font-size: 0.85rem; color: #2563eb; margin-top: 4px; font-weight: 600; }

/* Grid Container */
.grid-container { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }

/* Card */
.card { background: white; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.08); border: 1px solid #e1e8f7; transition: all 0.3s ease; position: relative; overflow: hidden; }
.card:hover { transform: translateY(-3px); box-shadow: 0 6px 16px rgba(0,0,0,0.12); border-color: #3b82f6; }
.card::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); background-size: 200% 100%;
  transform: scaleX(0); transform-origin: left; transition: transform 0.3s ease; animation: gradient 3s ease infinite;
}
.card:hover::before { transform: scaleX(1); }
.card-header { display: flex; align-items: center; margin-bottom: 1.5rem; }
.card-title { margin: 0; font-size: 1.25rem; font-weight: 700; color: #343a40; border-bottom: 2px solid #e9ecef; padding-bottom: 0.75rem; position: relative; }
.card-title::after { content: ''; position: absolute; bottom: -2px; left: 0; width: 60px; height: 2px; background: linear-gradient(90deg, #4263eb, #3b5bdb); }

/* Risk */
.risk-list { display: flex; flex-direction: column; gap: 16px; }
.risk-item { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 1px solid #e9ecef; cursor: pointer; }
.risk-item:hover { background: #f8fafc; border-radius: 8px; padding: 8px; }
.risk-label { font-size: 0.95rem; color: #475569; }
.risk-value-high { font-size: 16px; font-weight: 600; color: #dc2626; }
.risk-value-medium { font-size: 16px; font-weight: 600; color: #d97706; }
.risk-value-low { font-size: 16px; font-weight: 600; color: #059669; }

/* Inline risk student list (ADDED) */
.risk-student-list { margin-top: 10px; padding-left: 1rem; animation: fadeIn 0.25s ease-in; }
.risk-student-item { color: #334155; font-size: 0.9rem; margin-bottom: 6px; padding-left: 6px; border-left: 3px solid #3b82f6; }
@keyframes fadeIn { from {opacity:0; transform: translateY(-4px);} to {opacity:1; transform: translateY(0);} }

/* Inline class list (ADDED) */
.classes-inline-list { margin-top: 12px; padding-left: 1.25rem; }
.classes-inline-item { font-size: 0.95rem; color: #1f2937; margin-bottom: 6px; padding-left: 6px; border-left: 3px solid #8b5cf6; }

/* Performance */
.performance-content { display: flex; flex-direction: column; gap: 20px; }
.performance-item { display: flex; flex-direction: column; }
.performance-number { font-size: 24px; font-weight: 700; color: #1e40af; margin-bottom: 4px; }
.performance-number-top { font-size: 18px; font-weight: 700; color: #059669; margin-bottom: 4px; }
.performance-label { font-size: 0.95rem; color: #475569; }

/* Activity */
.activity-list { display: flex; flex-direction: column; gap: 16px; }
.activity-item { display: flex; align-items: flex-start; gap: 16px; padding-bottom: 16px; border-bottom: 1px solid #e9ecef; transition: all 0.3s ease; }
.activity-item:hover { transform: translateY(-3px); box-shadow: 0 6px 16px rgba(0,0,0,0.12); }
.activity-icon { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); display: flex; align-items: center; justify-content: center; color: #ffffff; flex-shrink: 0; box-shadow: 0 4px 12px rgba(59,130,246,0.3); }
.activity-content { flex: 1; }
.activity-title { font-size: 0.95rem; font-weight: 600; color: #1f2937; margin: 0 0 4px; }
.activity-time { font-size: 0.8rem; color: #6b7280; margin: 0; }

/* Empty / Loading / Error (same as your original) */
.empty-state { text-align: center; padding: 3rem 2rem; border: 2px dashed #cbd5e1; color: #627d98; font-size: 1.1rem; font-weight: 500; display: flex; flex-direction: column; align-items: center; gap: 1rem; background: white; border-radius: 20px; }
.loading-container { padding: 3rem 2rem; text-align: center; color: #627d98; font-size: 1.1rem; font-weight: 500; display: flex; flex-direction: column; align-items: center; gap: 1rem; }
.loading-spinner { width: 50px; height: 50px; border: 4px solid #e1e8f7; border-top: 4px solid #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg);} }
.error-container { color: #dc2626; padding: 2rem; font-weight: 600; background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); border-radius: 20px; border: 2px solid #fca5a5; text-align: center; box-shadow: 0 8px 24px rgba(220, 38, 38, 0.15); display: flex; flex-direction: column; align-items: center; gap: 1rem; }

/* Add Student Button */
.add-student-btn {
  position: fixed; top: 70px; right: 24px; z-index: 1000;
  padding: 10px 20px; border: none; border-radius: 8px; font-size: 1rem;
  cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
  transition: all 0.3s ease; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.add-student-btn:hover { background: linear-gradient(135deg, #2563eb, #1e40af); box-shadow: 0 4px 8px rgba(0,0,0,0.2); transform: translateY(-2px); }

/* Responsive */
@media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); } }
@media (max-width: 768px) {
  .overview-section { padding: 1.5rem; }
  .stats-grid { grid-template-columns: 1fr; gap: 16px; }
  .grid-container { grid-template-columns: 1fr; gap: 16px; }
  .welcome-title { font-size: 2rem; }
  .welcome-subtitle { font-size: 1rem; }
  .overview-card { padding: 1.5rem; }
  .card { padding: 1rem; }
  .stat-icon { width: 40px; height: 40px; }
  .stat-number { font-size: 20px; }
  .stat-label { font-size: 0.9rem; }
}
@media (max-width: 480px) {
  .overview-section { padding: 1rem; }
  .welcome-title { font-size: 1.75rem; }
  .stat-number { font-size: 18px; }
  .risk-value-high, .risk-value-medium, .risk-value-low { font-size: 14px; }
  .performance-number { font-size: 20px; }
  .activity-title { font-size: 0.85rem; }
  .activity-time { font-size: 0.75rem; }
}

/* Scrollbar */
.overview-section::-webkit-scrollbar { width: 10px; }
.overview-section::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
.overview-section::-webkit-scrollbar-thumb { background: linear-gradient(135deg, #3b82f6, #2563eb); border-radius: 10px; transition: background 0.3s ease; }
.overview-section::-webkit-scrollbar-thumb:hover { background: linear-gradient(135deg, #2563eb, #1e40af); }
`;

export default function TeacherOverview() {
  const [teacherData, setTeacherData] = useState(null);
  const [students, setStudents] = useState([]);
  const [riskSummary, setRiskSummary] = useState({ high: 0, medium: 0, low: 0 });
  const [avgCgpa, setAvgCgpa] = useState(0);
  const [topAttendance, setTopAttendance] = useState([]);
  const [topScores, setTopScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedRisk, setSelectedRisk] = useState(null);
  const [classesExpanded, setClassesExpanded] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getAuth(), async (user) => {
      if (!user) {
        setErrorMsg("Please sign in to access your dashboard.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMsg("");

        const token = await user.getIdToken();

        await api.post("/teacher/sync-user", {}, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const [overviewRes, studentsRes] = await Promise.all([
          api.get("/teacher/overview", { headers: { Authorization: `Bearer ${token}` } }),
          api.get("/teacher/students", { headers: { Authorization: `Bearer ${token}` } })
        ]);

        const overview = overviewRes.data || {};
        setTeacherData(overview);

        const stu = studentsRes.data?.students || [];
        setStudents(stu);

        // Risk & CGPA
        const risk = { high: 0, medium: 0, low: 0 };
        let sum = 0, count = 0;
        stu.forEach(s => {
          const rl = (s.risk_level || "").toLowerCase();
          if (rl === "high") risk.high++;
          else if (rl === "medium") risk.medium++;
          else risk.low++;
          const cg = Number(s.cgpa);
          if (!isNaN(cg)) { sum += cg; count++; }
        });
        setRiskSummary(risk);
        setAvgCgpa(count ? +(sum / count).toFixed(2) : 0);

        setTopAttendance(overview.top_attendance_students || []);
        setTopScores(overview.top_score_students || []);
      } catch (err) {
        console.error("Overview load failed:", err);
        setErrorMsg(
          err?.response
            ? `Server Error: ${err.response.status} - ${err.response.data?.message || 'Unauthorized'}`
            : "Failed to load dashboard. Please check your network or try again later."
        );
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading your dashboard...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠</div>
        <p className="error-text">{errorMsg}</p>
      </div>
    );
  }

  const td = teacherData || {};
  const assigned = Array.isArray(td.assigned_classes) ? td.assigned_classes : [];
  const classesCount = assigned.length;
  const first = assigned[0] || null;

  // main label text for Assigned Classes card
  const firstClassLabel = typeof first === "string" ? first : readClassName(first);
  const assignedMainText =
    classesCount === 0
      ? "0"
      : classesCount === 1
      ? firstClassLabel || "Class"
      : firstClassLabel || String(classesCount);
  const moreCount = Math.max(classesCount - 1, 0);

  const studentsByRisk = (level) =>
    students.filter((s) => (s.risk_level || "").toLowerCase() === level);

  const toggleRisk = (level) =>
    setSelectedRisk((prev) => (prev === level ? null : level));

  return (
    <>
      <Navbar />
      <button className="add-student-btn" onClick={() => navigate('/signup')}>
        <FaUserPlus /> Add Student
      </button>

      <div className="overview-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Welcome Back!</h1>
          <p className="welcome-subtitle">Here's your teaching overview</p>
        </div>

        {/* Top Stats */}
        <div className="overview-card">
          <div className="stats-grid">
            {/* Assigned Classes — click to expand full list */}
            <div className="stat-item" onClick={() => setClassesExpanded((v) => !v)} style={{cursor:'pointer'}}>
              <div className="stat-icon"><FaChalkboardTeacher /></div>
              <div>
                <div className="stat-number">{assignedMainText}</div>
                <div className="stat-label">
                  Assigned Classes
                  {moreCount > 0 && (
                    <span className="stat-sublabel">+{moreCount} more</span>
                  )}
                </div>
              </div>
            </div>

            {/* Students */}
            <div className="stat-item">
              <div className="stat-icon"><FaUsers /></div>
              <div>
                <div className="stat-number">{td.total_students ?? 0}</div>
                <div className="stat-label">Students</div>
              </div>
            </div>

            {/* Upcoming Assignments (static) */}
            <div className="stat-item">
              <div className="stat-icon"><FaTasks /></div>
              <div>
                <div className="stat-number">5</div>
                <div className="stat-label">Upcoming Assignments</div>
              </div>
            </div>
          </div>

          {/* Inline expanded classes list */}
          {classesExpanded && classesCount > 0 && (
            <ul className="classes-inline-list">
              {assigned.map((c, i) => (
                <li key={i} className="classes-inline-item">
                  {typeof c === 'string' ? c : readClassName(c)}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Risk + Performance */}
        <div className="grid-container">
          {/* Risk Summary */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Risk Summary</h2>
            </div>
            <div className="risk-list">
              <div className="risk-item" onClick={() => toggleRisk("high")}>
                <span className="risk-label">High Risk</span>
                <span className="risk-value-high">{riskSummary.high}</span>
              </div>
              {selectedRisk === "high" && (
                <div className="risk-student-list">
                  {studentsByRisk("high").map((s, i) => (
                    <div key={i} className="risk-student-item">{s.name}</div>
                  ))}
                  {studentsByRisk("high").length === 0 && (
                    <div className="risk-student-item">No students.</div>
                  )}
                </div>
              )}

              <div className="risk-item" onClick={() => toggleRisk("medium")}>
                <span className="risk-label">Medium Risk</span>
                <span className="risk-value-medium">{riskSummary.medium}</span>
              </div>
              {selectedRisk === "medium" && (
                <div className="risk-student-list">
                  {studentsByRisk("medium").map((s, i) => (
                    <div key={i} className="risk-student-item">{s.name}</div>
                  ))}
                  {studentsByRisk("medium").length === 0 && (
                    <div className="risk-student-item">No students.</div>
                  )}
                </div>
              )}

              <div className="risk-item" onClick={() => toggleRisk("low")}>
                <span className="risk-label">Low Risk</span>
                <span className="risk-value-low">{riskSummary.low}</span>
              </div>
              {selectedRisk === "low" && (
                <div className="risk-student-list">
                  {studentsByRisk("low").map((s, i) => (
                    <div key={i} className="risk-student-item">{s.name}</div>
                  ))}
                  {studentsByRisk("low").length === 0 && (
                    <div className="risk-student-item">No students.</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Class Performance */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Class Performance</h2>
            </div>
            <div className="performance-content">
              <div className="performance-item">
                <div className="performance-number">{avgCgpa}</div>
                <div className="performance-label">Average CGPA</div>
              </div>
              <div className="performance-item">
                <div className="performance-label">Top Attendance:</div>
                {topAttendance.length > 0 ? (
                  <ul className="performance-number-top">
                    {topAttendance.map((s, i) => (
                      <li key={i}>{s.name} ({s.attendance}%)</li>
                    ))}
                  </ul>
                ) : <p className="performance-label">--</p>}
              </div>
              <div className="performance-item">
                <div className="performance-label">Top Scores:</div>
                {topScores.length > 0 ? (
                  <ul className="performance-number-top">
                    {topScores.map((s, i) => (
                      <li key={i}>{s.name} ({s.score})</li>
                    ))}
                  </ul>
                ) : <p className="performance-label">--</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
          </div>
          {Array.isArray(td.activity) && td.activity.length > 0 ? (
            <div className="activity-list">
              {td.activity.map((item, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-icon">
                    {item.icon === "graded" ? <FaCheckCircle /> :
                     item.icon === "attendance" ? <FaCalendarAlt /> :
                     <FaPlusCircle />}
                  </div>
                  <div className="activity-content">
                    <h3 className="activity-title">{item.title}</h3>
                    <p className="activity-time">{item.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-text">No recent activity found.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}