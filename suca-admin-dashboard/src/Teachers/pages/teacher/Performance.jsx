import { useEffect, useState } from "react";
import Navbar from '../../../student/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaSortAmountDown, FaSortAmountUp, FaChartBar, FaStar, FaExclamationTriangle } from 'react-icons/fa';
import { api } from "../../lib/api";
import { auth } from "../../../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid
} from "recharts";

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.performance-section {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
}

/* Welcome Section */
.welcome-section { 
  margin-top: 4rem; 
  margin-bottom: 2.5rem; 
  animation: fadeInUp 0.6s ease-out; 
  text-align: center; 
}
@keyframes fadeInUp { 
  from {opacity:0; transform:translateY(20px);} 
  to {opacity:1; transform:translateY(0);} 
}
.welcome-title {
  margin: 0 0 8px; 
  font-size: 2.25rem; 
  font-weight: 700; 
  letter-spacing: -0.025em; 
  color: #102a43;
  background: linear-gradient(135deg, #102a43, #3b82f6);
  background-clip: text; 
  -webkit-background-clip: text; 
  -webkit-text-fill-color: transparent;
}
.welcome-subtitle { 
  margin: 0; 
  color: #627d98; 
  font-size: 1rem; 
  font-weight: 400; 
  line-height: 1.6; 
}

/* Card Container with Spacing */
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

/* Card */
.card { 
  background: white; 
  border-radius: 12px; 
  padding: 1.5rem; 
  box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
  border: 1px solid #e1e8f7; 
  transition: all 0.3s ease; 
  position: relative; 
  overflow: hidden; 
}
.card:hover { 
  transform: translateY(-3px); 
  box-shadow: 0 6px 16px rgba(0,0,0,0.12); 
  border-color: #3b82f6; 
}
.card::before {
  content: ''; 
  position: absolute; 
  top: 0; 
  left: 0; 
  right: 0; 
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); 
  background-size: 200% 100%;
  transform: scaleX(0); 
  transform-origin: left; 
  transition: transform 0.3s ease; 
  animation: gradient 3s ease infinite;
}
.card:hover::before { 
  transform: scaleX(1); 
}
@keyframes gradient { 
  0%{background-position:0% 50%} 
  50%{background-position:100% 50%} 
  100%{background-position:0% 50%} 
}
@keyframes fadeInCard {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Section Title */
.section-title { 
  margin: 0 0 1.5rem; 
  font-size: 1.5rem; 
  font-weight: 700; 
  color: #343a40; 
  border-bottom: 2px solid #e9ecef; 
  padding-bottom: 0.75rem; 
  position: relative; 
  display: flex; 
  align-items: center; 
  gap: 0.5rem; 
}
.section-title::after { 
  content: ''; 
  position: absolute; 
  bottom: -2px; 
  left: 0; 
  width: 60px; 
  height: 2px; 
  background: linear-gradient(90deg, #4263eb, #3b5bdb); 
}

/* Buttons */
.performance-btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-weight: 600;
}

.performance-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.performance-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.performance-btn.secondary {
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  color: #1e293b;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.performance-btn.secondary:hover {
  background: linear-gradient(135deg, #cbd5e1, #94a3b8);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

/* Add Student Button */
.add-student-btn {
  position: fixed;
  top: 70px;
  right: 24px;
  z-index: 1000;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  font-weight: 600;
}
.add-student-btn:hover { 
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); 
  box-shadow: 0 6px 20px rgba(0,0,0,0.2); 
  transform: translateY(-2px); 
}

/* Sort Button */
.sort-btn-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1.5rem;
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.metrics-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.metrics-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  border-color: #3b82f6;
}

.metrics-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
  background-size: 200% 100%;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
  animation: gradient 3s ease infinite;
}

.metrics-card:hover::before {
  transform: scaleX(1);
}

.metrics-label {
  font-size: 0.95rem;
  color: #475569;
  font-weight: 500;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.metrics-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

/* Performers Grid */
.performers-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 2rem;
}

.performers-title {
  margin-bottom: 1.5rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: #343a40;
  border-bottom: 2px solid #e9ecef;
  padding-bottom: 0.75rem;
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.performers-title::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, #4263eb, #3b5bdb);
}

.performers-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  transition: all 0.3s ease;
}

.performers-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background: #f1f5f9;
}

.performers-item-name {
  font-weight: 500;
  color: #334155;
}

.performers-item-score {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.performers-item-value {
  font-weight: 700;
  color: #1e293b;
  font-size: 1.1rem;
}

.performers-item-grade {
  font-weight: 600;
  color: #64748b;
  font-size: 0.95rem;
  min-width: 30px;
  text-align: center;
}

/* Summary Grid */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}

.summary-item {
  text-align: center;
  padding: 1rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
}

.summary-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.summary-label {
  font-size: 0.85rem;
  color: #64748b;
  font-weight: 500;
}

/* Loading State */
.performance-loading {
  padding: 3rem 2rem;
  text-align: center;
  color: #627d98;
  font-size: 1rem;
  font-weight: 500;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e1e8f7;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.performance-error {
  color: #dc2626;
  padding: 2rem;
  font-weight: 600;
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-radius: 20px;
  border: 2px solid #fca5a5;
  text-align: center;
  box-shadow: 0 8px 24px rgba(220, 38, 38, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  animation: shake 0.5s ease-out;
  margin-bottom: 2rem;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

/* Empty State */
.performance-empty {
  background: white;
  border-radius: 20px;
  padding: 3rem 2rem;
  text-align: center;
  border: 2px dashed #cbd5e1;
  color: #627d98;
  font-size: 1rem;
  font-weight: 500;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.empty-icon {
  color: #3b82f6;
}

/* Card Entrance Animations */
.card {
  animation: fadeInCard 0.6s ease-out backwards;
}

.card:nth-child(1) { animation-delay: 0.1s; }
.card:nth-child(2) { animation-delay: 0.2s; }
.card:nth-child(3) { animation-delay: 0.3s; }
.card:nth-child(4) { animation-delay: 0.4s; }

/* Focus Styles for Accessibility */
.performance-btn:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .performers-grid {
    grid-template-columns: 1fr;
  }
  .summary-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .performance-section {
    padding: 1.5rem;
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title {
    font-size: 1.875rem;
  }
  
  .welcome-subtitle {
    font-size: 0.95rem;
  }
  
  .cards-container {
    gap: 1rem;
  }
  
  .card {
    padding: 1rem;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .performers-grid {
    grid-template-columns: 1fr;
  }
  
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .add-student-btn {
    position: relative;
    top: auto;
    right: auto;
    margin-bottom: 1rem;
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .performance-section {
    padding: 1rem;
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title {
    font-size: 1.625rem;
  }
  
  .welcome-subtitle {
    font-size: 0.9rem;
  }
  
  .cards-container {
    gap: 0.75rem;
  }
  
  .performance-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .metrics-label {
    font-size: 0.9rem;
  }
  
  .metrics-value {
    font-size: 20px;
  }
  
  .summary-grid {
    grid-template-columns: 1fr;
  }
  
  .summary-value {
    font-size: 1.25rem;
  }
}

/* Scrollbar Styling */
.performance-section::-webkit-scrollbar {
  width: 10px;
}

.performance-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.performance-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.performance-section::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
}

/* Print Styles */
@media print {
  .add-student-btn {
    display: none;
  }
  
  .card {
    box-shadow: none;
    border: 1px solid #e5e7eb;
    break-inside: avoid;
  }
  
  .card::before {
    display: none;
  }
}
`;

export default function Performance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("high");
  const navigate = useNavigate();

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please sign in to view performance data.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");

        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };
        const teacherId = localStorage.getItem("teacherId") || user.uid;

        const query = new URLSearchParams({ teacherId }).toString();
        const res = await api(`/teacher/performance-insights?${query}`, { headers });
        setData(res.data);
      } catch {
        setError("Failed to load performance data.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const toggleSort = () => setSortOrder((prev) => (prev === "high" ? "low" : "high"));

  if (loading) {
    return (
      <div className="performance-loading">
        <div className="loading-spinner"></div>
        <p>Loading performance data...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="performance-error">
        <FaExclamationTriangle size={24} />
        <p>{error}</p>
      </div>
    );
  }
  if (!data) return null;

  // Process data from backend
  const scorePerStudent = Array.isArray(data.score_per_student) ? data.score_per_student : [];
  const topStudents = Array.isArray(data.top_5_students) ? data.top_5_students : [];
  const lowStudents = Array.isArray(data.low_5_students) ? data.low_5_students : [];
  const gradeDistribution = data.grade_distribution || {};

  // Sort data based on sortOrder
  const sortedScorePerStudent = [...scorePerStudent].sort((a, b) =>
    sortOrder === "high" ? (b?.score ?? 0) - (a?.score ?? 0)
                         : (a?.score ?? 0) - (b?.score ?? 0)
  );

  // Convert grade distribution to chart data
  const gradeChartData = Object.entries(gradeDistribution)
    .filter(([grade, count]) => grade !== "N/A" && count > 0)
    .map(([grade, count]) => ({ grade, count, percentage: ((count / data.total_students) * 100).toFixed(1) }));

  // Colors for grade distribution pie chart
  const GRADE_COLORS = {
    'A': '#10B981',
    'B': '#3B82F6',
    'C': '#F59E0B',
    'D': '#EF4444',
    'F': '#7C2D12'
  };

  return (
    <>
      <Navbar />
      
      <button
        className="add-student-btn"
        onClick={() => navigate('/signup')}
      >
        <FaUserPlus />
        Add Student
      </button>

      <div className="performance-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Performance Insights</h1>
          <p className="welcome-subtitle">
            Analyze student performance trends and identify top and low performers.
          </p>
        </div>

        {error && (
          <div className="performance-error">
            <FaExclamationTriangle size={24} />
            <p>{error}</p>
          </div>
        )}

        <div className="cards-container">
          {/* Key Metrics Card */}
          <div className="card">
            <div className="sort-btn-container">
              <button
                className="performance-btn secondary"
                onClick={toggleSort}
              >
                Sort Scores {sortOrder === "high" ? <FaSortAmountDown size={14} /> : <FaSortAmountUp size={14} />}
              </button>
            </div>

            <h4 className="section-title">
              <FaChartBar className="empty-icon" />
              Key Metrics
            </h4>
            
            <div className="metrics-grid">
              <div className="metrics-card">
                <div className="metrics-label">
                  <FaChartBar />
                  Avg Class Score
                </div>
                <div className="metrics-value">{data.avg_class_score || 0}</div>
              </div>
              <div className="metrics-card">
                <div className="metrics-label">
                  👥 Total Students
                </div>
                <div className="metrics-value">{data.total_students || 0}</div>
              </div>
              <div className="metrics-card">
                <div className="metrics-label">
                  📝 Students with Scores
                </div>
                <div className="metrics-value">{data.students_with_scores || 0}</div>
              </div>
              <div className="metrics-card">
                <div className="metrics-label">
                  ❌ No Test Data
                </div>
                <div className="metrics-value">{data.students_without_scores || 0}</div>
              </div>
            </div>
          </div>

          {/* Average Score Chart */}
          <div className="card">
            <h4 className="section-title">
              <FaChartBar className="empty-icon" />
              Average Score per Student
            </h4>
            
            {sortedScorePerStudent.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={sortedScorePerStudent} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e1e8f7" />
                  <XAxis 
                    dataKey="student" 
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    interval={0}
                    stroke="#6c757d"
                    fontSize={12}
                  />
                  <YAxis domain={[0, 100]} stroke="#6c757d" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      background: '#ffffff', 
                      border: '1px solid #e1e8f7', 
                      borderRadius: '8px', 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)' 
                    }}
                    cursor={false}
                  />
                  <Bar dataKey="score" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="performance-empty">
                <FaChartBar size={48} className="empty-icon" />
                <p>No student scores available.</p>
              </div>
            )}
          </div>

          {/* Grade Distribution */}
          {gradeChartData.length > 0 && (
            <div className="card">
              <h4 className="section-title">
                <FaChartBar className="empty-icon" />
                Grade Distribution
              </h4>
              
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={gradeChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ grade, percentage }) => `${grade}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {gradeChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={GRADE_COLORS[entry.grade] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [`${value} students`, `Grade ${props.payload.grade}`]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Top Performers and Students Need Support */}
          <div className="performers-grid">
            <div className="card">
              <h4 className="performers-title">
                <FaStar className="empty-icon" />
                Top Performers
              </h4>
              
              {topStudents.length > 0 ? (
                <div>
                  {topStudents.map((student, index) => (
                    <div key={index} className="performers-item">
                      <span className="performers-item-name">{index + 1}. {student.name}</span>
                      <div className="performers-item-score">
                        <span className="performers-item-value">{student.score}</span>
                        <span className="performers-item-grade">{student.grade}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="performance-empty">
                  <FaStar size={48} className="empty-icon" />
                  <p>No performance data available.</p>
                </div>
              )}
            </div>

            <div className="card">
              <h4 className="performers-title">
                <FaExclamationTriangle className="empty-icon" />
                Students Need Support
              </h4>
              
              {lowStudents.length > 0 ? (
                <div>
                  {lowStudents.map((student, index) => (
                    <div key={index} className="performers-item">
                      <span className="performers-item-name">{student.name}</span>
                      <div className="performers-item-score">
                        <span className="performers-item-value">{student.score}</span>
                        <span className="performers-item-grade">{student.grade}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="performance-empty">
                  <FaExclamationTriangle size={48} className="empty-icon" />
                  <p>No low performers to show.</p>
                </div>
              )}
            </div>
          </div>

          {/* Class Performance Summary */}
          {data.class_performance && (
            <div className="card">
              <h4 className="section-title">
                <FaChartBar className="empty-icon" />
                Class Performance Summary
              </h4>
              
              <div className="summary-grid">
                <div className="summary-item">
                  <div className="summary-value">{data.class_performance.excellent}</div>
                  <div className="summary-label">Excellent (A)</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{data.class_performance.good}</div>
                  <div className="summary-label">Good (B)</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{data.class_performance.average}</div>
                  <div className="summary-label">Average (C)</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{data.class_performance.below_average}</div>
                  <div className="summary-label">Below Avg (D)</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{data.class_performance.failing}</div>
                  <div className="summary-label">Failing (F)</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value">{data.class_performance.no_data}</div>
                  <div className="summary-label">No Data</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}