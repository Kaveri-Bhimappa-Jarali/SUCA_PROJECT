import { useEffect, useState } from "react";
import Navbar from '../../../student/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaSortAmountDown, FaSortAmountUp, FaUsers, FaSearch } from 'react-icons/fa';
import { api } from "../../lib/api";
import { auth } from "../../../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.student-list-section {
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
.student-list-btn {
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

.student-list-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.student-list-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.student-list-btn.secondary {
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  color: #1e293b;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.student-list-btn.secondary:hover {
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

/* Search and Sort Container */
.search-sort-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

/* Search Input */
.search-input-container {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-input {
  padding: 12px 16px 12px 40px;
  border: 1px solid #e1e8f7;
  border-radius: 8px;
  font-size: 1rem;
  width: 100%;
  transition: all 0.3s ease;
  background: white;
  color: #475569;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}

/* Table */
.student-list-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  overflow: hidden;
}

.student-list-table table {
  width: 100%;
  border-collapse: collapse;
}

.student-list-table th,
.student-list-table td {
  padding: 1rem;
  text-align: left;
  font-size: 0.95rem;
  color: #475569;
}

.student-list-table th {
  background: #f8fafc;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.8rem;
  color: #6c757d;
  letter-spacing: 0.5px;
}

.student-list-table td {
  border-bottom: 1px solid #e9ecef;
}

.student-list-table tr:last-child td {
  border-bottom: none;
}

.student-list-table tr:nth-child(even) {
  background: #f8fafc;
}

/* Table Wrapper for Horizontal Scroll */
.table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 12px;
}

/* Risk Level Styling */
.risk-level {
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.risk-level.high {
  background: #fee2e2;
  color: #dc2626;
}

.risk-level.medium {
  background: #fef3c7;
  color: #d97706;
}

.risk-level.low {
  background: #dcfce7;
  color: #059669;
}

/* Loading State */
.student-list-loading {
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
.student-list-error {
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
.student-list-empty {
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

/* Focus Styles for Accessibility */
.student-list-btn:focus-visible,
.search-input:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .student-list-section {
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
  
  .search-sort-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input-container {
    max-width: 100%;
  }
  
  .student-list-table th,
  .student-list-table td {
    padding: 0.75rem;
    font-size: 0.9rem;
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
  .student-list-section {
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
  
  .student-list-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .student-list-table th,
  .student-list-table td {
    padding: 0.6rem;
    font-size: 0.85rem;
  }
  
  .risk-level {
    font-size: 0.75rem;
    padding: 4px 8px;
  }
}

/* Scrollbar Styling */
.student-list-section::-webkit-scrollbar {
  width: 10px;
}

.student-list-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.student-list-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.student-list-section::-webkit-scrollbar-thumb:hover {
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

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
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
        setError("Please sign in to view student list.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };
        const teacherId = localStorage.getItem("teacherId") || user.uid;

        const response = await api.get("/students", {
          headers,
          params: { teacherId },
        });

        setStudents(response.data?.students || []);
      } catch {
        setError("Failed to load students.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const toggleSortOrder = () => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));

  const filteredStudents = students
    .filter((s) => s.userId?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortOrder === "asc" ? (a.cgpa ?? 0) - (b.cgpa ?? 0) : (b.cgpa ?? 0) - (a.cgpa ?? 0)
    );

  if (loading) {
    return (
      <div className="student-list-loading">
        <div className="loading-spinner"></div>
        <p>Loading student data...</p>
      </div>
    );
  }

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

      <div className="student-list-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Student List</h1>
          <p className="welcome-subtitle">
            View and manage student information and performance metrics.
          </p>
        </div>

        {error && (
          <div className="student-list-error">
            <svg className="empty-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 9v2m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
            </svg>
            <p>{error}</p>
          </div>
        )}

        <div className="cards-container">
          <div className="card">
            <div className="search-sort-container">
              <div className="search-input-container">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by Student ID..."
                  className="search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                className="student-list-btn secondary"
                onClick={toggleSortOrder}
                title="Toggle Sort Order by CGPA"
              >
                Sort by CGPA {sortOrder === "asc" ? <FaSortAmountUp size={14} /> : <FaSortAmountDown size={14} />}
              </button>
            </div>

            <h4 className="section-title">
              <FaUsers className="empty-icon" />
              Student Overview
            </h4>

            {filteredStudents.length === 0 ? (
              <div className="student-list-empty">
                <FaUsers size={48} className="empty-icon" />
                <p>No students found.</p>
                {search && (
                  <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                    Try adjusting your search terms
                  </p>
                )}
              </div>
            ) : (
              <div className="table-wrapper">
                <div className="student-list-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>CGPA</th>
                        <th>Attendance %</th>
                        <th>Risk Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s, idx) => (
                        <tr key={idx}>
                          <td>{s.userId || "N/A"}</td>
                          <td>{s.name || "N/A"}</td>
                          <td>{s.cgpa ? s.cgpa.toFixed(2) : "0.00"}</td>
                          <td>{s.attendance ?? "0"}%</td>
                          <td>
                            <span className={`risk-level ${s.risk_level?.toLowerCase() || ''}`}>
                              {s.risk_level || "N/A"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}