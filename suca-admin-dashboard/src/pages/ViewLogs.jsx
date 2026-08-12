import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../student/components/Navbar";
import { FaArrowLeft, FaHistory, FaCheckCircle, FaExclamationTriangle, FaFileUpload } from 'react-icons/fa';

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.viewlogs-section {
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
.viewlogs-btn {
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

.viewlogs-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.viewlogs-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

/* Back Button */
.back-btn-container {
  display: flex;
  justify-content: center;
  margin-top: 2rem;
}

/* Table */
.viewlogs-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  overflow: hidden;
}

.viewlogs-table table {
  width: 100%;
  border-collapse: collapse;
}

.viewlogs-table th,
.viewlogs-table td {
  padding: 1rem;
  text-align: left;
  font-size: 0.95rem;
  color: #475569;
}

.viewlogs-table th {
  background: #f8fafc;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.8rem;
  color: #6c757d;
  letter-spacing: 0.5px;
}

.viewlogs-table td {
  border-bottom: 1px solid #e9ecef;
}

.viewlogs-table tr:last-child td {
  border-bottom: none;
}

.viewlogs-table tr {
  transition: all 0.3s ease;
}

.viewlogs-table tr:hover {
  background: linear-gradient(135deg, #f8fafc, #ffffff);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Table Wrapper for Horizontal Scroll */
.table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 12px;
}

/* Status Colors */
.status-success {
  color: #10b981;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-error {
  color: #ef4444;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Loading State */
.viewlogs-loading {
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
.viewlogs-error {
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
.viewlogs-empty {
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
.viewlogs-btn:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .viewlogs-section {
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
  
  .viewlogs-table th,
  .viewlogs-table td {
    padding: 0.75rem;
    font-size: 0.9rem;
  }
  
  .back-btn-container {
    justify-content: flex-start;
  }
}

@media (max-width: 480px) {
  .viewlogs-section {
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
  
  .viewlogs-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .viewlogs-table th,
  .viewlogs-table td {
    font-size: 0.85rem;
  }
}

/* Scrollbar Styling */
.viewlogs-section::-webkit-scrollbar {
  width: 10px;
}

.viewlogs-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.viewlogs-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.viewlogs-section::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
}

/* Print Styles */
@media print {
  .viewlogs-btn {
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

const ViewLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
    fetch("http://localhost:8000/api/logs")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching logs:", err);
        setError("Unable to load logs. Please try again.");
        setLoading(false);
      });
  }, []);

  function formatTimestamp(ts) {
    if (!ts) return "";

    // 1) plain ISO string
    if (typeof ts === "string") {
      const d = new Date(ts);
      return isNaN(d) ? ts : d.toLocaleString();
    }

    // 2) numeric epoch (ms)
    if (typeof ts === "number") {
      const d = new Date(ts);
      return isNaN(d) ? String(ts) : d.toLocaleString();
    }

    // 3) MongoDB extended JSON cases:
    //  - { $date: "2025-..." }
    //  - { $date: { $numberLong: "1694695805395" } }
    if (typeof ts === "object") {
      if (ts.$date) {
        const v = ts.$date;
        if (typeof v === "string") {
          const d = new Date(v);
          return isNaN(d) ? v : d.toLocaleString();
        }
        if (typeof v === "object" && v.$numberLong) {
          const ms = parseInt(v.$numberLong, 10);
          const d = new Date(ms);
          return isNaN(d) ? String(ms) : d.toLocaleString();
        }
        if (typeof v === "number") {
          const d = new Date(v);
          return isNaN(d) ? String(v) : d.toLocaleString();
        }
      }

      // 4) fallback: try converting the stringified object
      try {
        const s = JSON.stringify(ts);
        const d = new Date(s);
        return isNaN(d) ? s : d.toLocaleString();
      } catch (e) {
        return String(ts);
      }
    }

    return String(ts);
  }

  if (loading) {
    return (
      <div className="viewlogs-loading">
        <div className="loading-spinner"></div>
        <p>Loading logs...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="viewlogs-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Upload Logs</h1>
          <p className="welcome-subtitle">
            View detailed upload history and system activity records.
          </p>
        </div>

        {error && (
          <div className="viewlogs-error">
            <FaExclamationTriangle size={24} />
            <p>{error}</p>
          </div>
        )}

        <div className="cards-container">
          <div className="card">
            <h4 className="section-title">
              <FaHistory className="empty-icon" />
              Upload History
            </h4>
            
            {logs.length === 0 ? (
              <div className="viewlogs-empty">
                <FaFileUpload size={48} className="empty-icon" />
                <p>No upload logs found.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <div className="viewlogs-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Teacher ID</th>
                        <th>Upload Type</th>
                        <th>Filename</th>
                        <th>Status</th>
                        <th>Record Count</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log, index) => (
                        <tr key={index}>
                          <td>{log.teacher_id}</td>
                          <td>{log.upload_type}</td>
                          <td>{log.filename}</td>
                          <td className={log.status === "success" ? "status-success" : "status-error"}>
                            {log.status === "success" ? (
                              <>
                                <FaCheckCircle size={14} />
                                {log.status}
                              </>
                            ) : (
                              <>
                                <FaExclamationTriangle size={14} />
                                {log.status}
                              </>
                            )}
                          </td>
                          <td>{log.record_count}</td>
                          <td>{formatTimestamp(log.timestamp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Back Button */}
        <div className="back-btn-container">
          <button
            onClick={() => navigate("/admin")}
            className="viewlogs-btn primary"
          >
            <FaArrowLeft />
            Back to Admin Dashboard
          </button>
        </div>
      </div>
    </>
  );
};

export default ViewLogs;