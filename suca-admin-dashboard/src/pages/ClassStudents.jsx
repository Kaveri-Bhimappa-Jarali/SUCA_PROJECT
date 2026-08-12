import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/Navbar2";
import AdminSidebar from "../components/Sidebar2";
import { Loader2, Users, BookOpen, AlertCircle } from "lucide-react";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

export default function ClassStudents() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selected, setSelected] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load classes
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/classes`, { credentials: "include" });
        const data = await res.json();
        setClasses(data?.classes || []);
        if ((data?.classes || []).length && !selected) setSelected(data.classes[0]);
      } catch (e) {
        setError("Failed to load classes");
      }
    })();
  }, []);

  // Load students
  useEffect(() => {
    if (!selected) return;
    (async () => {
      setError("");
      setLoading(true);
      setStudents([]);
      try {
        const res = await fetch(`${API_BASE}/admin/class-students?class_name=${encodeURIComponent(selected)}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.detail || "Failed to fetch students");
        setStudents(data.students || []);
      } catch (e) {
        setError(e.message || "Failed to fetch students");
      } finally {
        setLoading(false);
      }
    })();
  }, [selected]);

  return (
    <div className="dashboard-container">
      <AdminNavbar onMenu={() => setSidebarOpen(true)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="dashboard-main">
        <div className="admin-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Class Students</h1>
            <p className="welcome-subtitle">View and manage students in each class</p>
          </div>

          {/* Class selector */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BookOpen className="card-title-icon" size={20} />
                Select Class
              </h2>
            </div>
            <div className="select-container">
              <label className="select-label">Class Name</label>
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="select-input"
              >
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="error-container">
              <AlertCircle size={48} className="error-icon" />
              <p>{error}</p>
            </div>
          )}

          {/* Students table */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Users className="card-title-icon" size={20} />
                Students of {selected || "-"}
                <span className="students-count">({students.length} total)</span>
              </h2>
            </div>

            {loading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading students...</p>
              </div>
            ) : error ? (
              <div className="error-container">
                <AlertCircle size={48} className="error-icon" />
                <p>{error}</p>
              </div>
            ) : students.length > 0 ? (
              <div className="table-container">
                <table className="students-table">
                  <thead className="table-header">
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Attendance %</th>
                      <th>CGPA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.userId} className="table-row">
                        <td>{s.userId}</td>
                        <td>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{s.attendance ?? "--"}</td>
                        <td>{s.cgpa ?? "--"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <Users size={48} className="empty-icon" />
                <p>No students found for this class.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        /* Base Layout */
        * { 
          margin: 0;
          padding: 0;
          box-sizing: border-box; 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        html, body, #root {
          height: 100%;
          width: 100%;
          background-color: #ffffff;
          color: #334e68;
        }

        /* Dashboard Container */
        .dashboard-container {
          display: flex;
          min-height: 100vh;
          background: white;
        }

        .dashboard-main {
          flex: 1;
          margin-left: 250px;
          display: flex;
          flex-direction: column;
        }

        .admin-dashboard {
          padding: 2rem 2.5rem 3rem;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
          background: white;
          min-height: calc(100vh - 80px);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        /* Welcome Section */
        .welcome-section { 
          margin-top: 4rem; 
          margin-bottom: 1rem; 
          animation: fadeInUp 0.6s ease-out; 
          text-align: center; 
        }

        @keyframes fadeInUp { 
          from {
            opacity: 0; 
            transform: translateY(20px);
          } 
          to {
            opacity: 1; 
            transform: translateY(0);
          } 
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

        .card-header { 
          display: flex; 
          align-items: center; 
          margin-bottom: 1.5rem; 
        }

        .card-title {
          margin: 0; 
          font-size: 1.5rem; 
          font-weight: 700; 
          color: #343a40; 
          border-bottom: 2px solid #e9ecef; 
          padding-bottom: 0.75rem; 
          position: relative; 
          width: 100%; 
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .card-title::after { 
          content: ''; 
          position: absolute; 
          bottom: -2px; 
          left: 0; 
          width: 60px; 
          height: 2px; 
          background: linear-gradient(90deg, #4263eb, #3b5bdb); 
        }

        .card-title-icon {
          color: #3b82f6;
        }

        .students-count {
          font-size: 1rem;
          color: #627d98;
          margin-left: 0.5rem;
          font-weight: 500;
        }

        /* Select Container */
        .select-container {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .select-label {
          font-size: 0.95rem;
          font-weight: 600;
          color: #475569;
        }

        .select-input {
          border: 1px solid #e1e8f7;
          border-radius: 8px;
          padding: 0.75rem 1rem;
          font-size: 1rem;
          color: #1e293b;
          background: white;
          transition: all 0.3s ease;
          min-width: 200px;
        }

        .select-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        /* Table Styles */
        .table-container {
          overflow-x: auto;
          margin-top: 1rem;
        }

        .students-table {
          width: 100%;
          border-collapse: collapse;
        }

        .table-header {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-bottom: 2px solid #e1e8f7;
        }

        .table-header th {
          font-size: 0.95rem;
          font-weight: 600;
          color: #343a40;
          padding: 1rem;
          text-align: left;
        }

        .table-row {
          border-top: 1px solid #e1e8f7;
          transition: background 0.2s ease;
        }

        .table-row td {
          padding: 1rem;
          font-size: 0.9rem;
          color: #1e293b;
        }

        .table-row:hover {
          background: rgba(59, 130, 246, 0.05);
        }

        /* Loading State */
        .loading-container {
          padding: 3rem 2rem;
          text-align: center;
          color: #627d98;
          font-size: 1.1rem;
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
        .error-container {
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
        }

        .error-icon {
          color: #dc2626;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 3rem 2rem;
          border: 2px dashed #cbd5e1;
          color: #627d98;
          font-size: 1rem;
          font-weight: 500;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          background: white;
          border-radius: 20px;
        }

        .empty-icon {
          color: #3b82f6;
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .dashboard-main {
            margin-left: 70px;
          }
        }

        @media (max-width: 768px) {
          .admin-dashboard {
            padding: 1.5rem;
            gap: 1rem;
          }
          
          .dashboard-main {
            margin-left: 0;
            margin-bottom: 60px;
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
          
          .card {
            padding: 1rem;
          }
          
          .card-title {
            font-size: 1.375rem;
          }
          
          .select-container {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .select-input {
            min-width: 100%;
          }
          
          .table-header th,
          .table-row td {
            padding: 0.75rem 0.5rem;
            font-size: 0.85rem;
          }
          
          .students-count {
            font-size: 0.9rem;
          }
        }

        @media (max-width: 480px) {
          .admin-dashboard {
            padding: 1rem;
          }
          
          .welcome-title {
            font-size: 1.625rem;
          }
          
          .welcome-subtitle {
            font-size: 0.9rem;
          }
          
          .card-title {
            font-size: 1.25rem;
          }
          
          .students-count {
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
}