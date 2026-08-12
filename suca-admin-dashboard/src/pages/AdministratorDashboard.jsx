import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/Navbar2.jsx";
import AdminSidebar from "../components/Sidebar2.jsx";
import { auth } from "../firebase/firebase";
// ---------- Icon imports ----------
import {
    AlertCircle,
    Users
} from "lucide-react";

// ---------- API base ----------
const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";



// ---------- Main page ----------
export default function AdministratorDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [counts, setCounts] = useState({ teachers: 0, students: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please sign in to view dashboard data.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");

        const token = await user.getIdToken();
        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        };
        const res = await fetch(`${API_BASE}/api/admin/stats`, { headers });
        const data = await res.json();
        if (!alive) return;
        setCounts({
          teachers: Number(data?.teachers || 0),
          students: Number(data?.students || 0),
        });
      } catch (e) {
        if (!alive) return;
        setError("Failed to load dashboard data.");
      } finally {
        if (alive) setLoading(false);
      }
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="error-container">
        <AlertCircle size={48} className="error-icon" />
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <AdminNavbar onMenu={() => setSidebarOpen(true)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="admin-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Administrator Dashboard</h1>
            <p className="welcome-subtitle">
              Manage students, teachers, generate tests, check class alerts,
              view class rosters, and review audit logs.
            </p>
          </div>

          {/* Side by Side Stats Cards */}
          <div className="cards-side-by-side">
            {/* Teachers Card */}
            <div className="progress-card teachers-card">
              <div className="progress-header">
                <h2 className="progress-title">
                  <Users size={18} className="card-title-icon" />
                  Teachers
                </h2>
              </div>
              <div className="progress-content">
                <h3 className="progress-value-large">{counts.teachers}</h3>
              </div>
            </div>

            {/* Students Card */}
            <div className="progress-card students-card">
              <div className="progress-header">
                <h2 className="progress-title">
                  <Users size={18} className="card-title-icon" />
                  Students
                </h2>
              </div>
              <div className="progress-content">
                <h3 className="progress-value-large">{counts.students}</h3>
              </div>
            </div>
          </div>
          <button
            className="dashboard-btn secondary"
            onClick={() => navigate("/admin/announcements")}
          >
            School Announcements
          </button>

          {/* Quick Actions */}
          {/* <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Settings className="card-title-icon" size={20} />
                Quick Actions
              </h2>
            </div>
            <div className="actions-buttons">
              <button 
                className="dashboard-btn primary" 
                onClick={() => navigate('/upload-syllabus')}
              >
                <Upload className="btn-icon" size={16} />
                Upload Syllabus PDF
              </button>
              <button 
                className="dashboard-btn secondary" 
                onClick={() => navigate('/admin/teachers')}
              >
                <Users className="btn-icon" size={16} />
                Manage Teachers
              </button>
              <button 
                className="dashboard-btn secondary" 
                onClick={() => navigate('/admin/students')}
              >
                <Users className="btn-icon" size={16} />
                Manage Students
              </button>
            </div>
          </div> */}

          {/* System Overview */}
          {/* <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BarChart3 className="card-title-icon" size={20} />
                System Overview
              </h2>
            </div>
            <p className="section-subtitle">Current system statistics and performance metrics</p>
            <div className="system-stats">
              <div className="stat-item">
                <div className="stat-icon">
                  <CheckCircle size={20} />
                </div>
                <div className="stat-content">
                  <div className="stat-number">98%</div>
                  <div className="stat-label">System Uptime</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">
                  <TrendingUp size={20} />
                </div>
                <div className="stat-content">
                  <div className="stat-number">1.2k</div>
                  <div className="stat-label">Tests Generated</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">
                  <FileText size={20} />
                </div>
                <div className="stat-content">
                  <div className="stat-number">45</div>
                  <div className="stat-label">Active Classes</div>
                </div>
              </div>
            </div>
          </div> */}

          {/* Recent Activity
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Clock className="card-title-icon" size={20} />
                Recent Activity
              </h2>
            </div>
            <div className="activity-content">
              <div className="activity-item">
                <div className="activity-icon success">
                  <CheckCircle size={16} />
                </div>
                <div className="activity-details">
                  <p className="activity-title">New teacher registered</p>
                  <p className="activity-time">2 hours ago</p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon info">
                  <Upload size={16} />
                </div>
                <div className="activity-details">
                  <p className="activity-title">Syllabus updated for Grade 10</p>
                  <p className="activity-time">5 hours ago</p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon warning">
                  <AlertCircle size={16} />
                </div>
                <div className="activity-details">
                  <p className="activity-title">System maintenance scheduled</p>
                  <p className="activity-time">1 day ago</p>
                </div>
              </div>
            </div>
          </div> */}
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

        /* Side by side cards */
        .cards-side-by-side {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 1.5rem;
        }

        /* Progress Cards - Simplified */
        .progress-card {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          border: 1px solid #e1e8f7;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          min-height: 180px;
        }

        .progress-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(0,0,0,0.12);
          border-color: #3b82f6;
        }

        .progress-card::before {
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

        .progress-card:hover::before {
          transform: scaleX(1);
        }

        .progress-header {
          display: flex;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .progress-title {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: #627d98;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .progress-content {
          display: flex;
          flex-direction: column;
          gap: 0rem;
          align-items: center;
        }

        .progress-value-large {
          font-size: 3rem;
          font-weight: 700;
          color: #102a43;
          margin: 0;
          line-height: 1;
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

        /* Section Subtitle */
        .section-subtitle {
          color: #627d98;
          font-size: 0.95rem;
          margin-bottom: 1.5rem;
        }

        /* Buttons */
        .dashboard-btn {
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
          text-decoration: none;
        }

        .dashboard-btn.primary {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .dashboard-btn.primary:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
          transform: translateY(-2px);
        }

        .dashboard-btn.secondary {
          background: white;
          color: #3b82f6;
          border: 2px solid #3b82f6;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .dashboard-btn.secondary:hover {
          background: #3b82f6;
          color: white;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
          transform: translateY(-2px);
        }

        .btn-icon {
          flex-shrink: 0;
        }

        /* Actions Buttons */
        .actions-buttons {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        /* System Stats */
        .system-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px solid #e1e8f7;
          transition: all 0.3s ease;
        }

        .stat-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          border-color: #3b82f6;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .stat-content {
          display: flex;
          flex-direction: column;
        }

        .stat-number {
          font-size: 1.5rem;
          font-weight: 700;
          color: #102a43;
          line-height: 1;
        }

        .stat-label {
          font-size: 0.9rem;
          color: #627d98;
          margin-top: 0.25rem;
        }

        /* Activity Content */
        .activity-content {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px solid #e1e8f7;
          transition: all 0.3s ease;
        }

        .activity-item:hover {
          transform: translateX(5px);
          border-color: #3b82f6;
        }

        .activity-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .activity-icon.success {
          background: linear-gradient(135deg, #10b981, #059669);
        }

        .activity-icon.info {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
        }

        .activity-icon.warning {
          background: linear-gradient(135deg, #f59e0b, #d97706);
        }

        .activity-details {
          flex: 1;
        }

        .activity-title {
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 0.25rem 0;
        }

        .activity-time {
          color: #64748b;
          font-size: 0.875rem;
          margin: 0;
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
          min-height: 100vh;
          justify-content: center;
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
          padding: 3rem 2rem;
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
          margin: 2rem auto;
          max-width: 500px;
          min-height: 100vh;
          justify-content: center;
        }

        .error-icon {
          color: #dc2626;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .dashboard-main {
            margin-left: 70px;
          }
          
          .cards-side-by-side {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .system-stats {
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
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
          
          .progress-card {
            padding: 1.5rem;
            min-height: 150px;
          }
          
          .progress-value-large {
            font-size: 2.5rem;
          }
          
          .card {
            padding: 1rem;
          }
          
          .progress-title {
            font-size: 1rem;
          }
          
          .card-title {
            font-size: 1.375rem;
          }
          
          .actions-buttons {
            flex-direction: column;
          }
          
          .dashboard-btn {
            width: 100%;
            justify-content: center;
          }
          
          .cards-side-by-side {
            grid-template-columns: 1fr;
          }
          
          .system-stats {
            grid-template-columns: 1fr;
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
          
          .progress-card {
            padding: 1rem;
            min-height: 130px;
          }
          
          .progress-value-large {
            font-size: 2rem;
          }
          
          .progress-title {
            font-size: 0.95rem;
          }
          
          .card-title {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
}
