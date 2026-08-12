import { useEffect, useState } from 'react';
import Navbar from '../../../student/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaBell, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { api } from "../../lib/api";
import { auth } from "../../../firebase/firebase";
import { onAuthStateChanged } from 'firebase/auth';

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.student-alerts-section {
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
.student-alerts-btn {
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

.student-alerts-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.student-alerts-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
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

/* Toast Notification */
.student-alerts-toast {
  position: fixed;
  top: 24px;
  right: 24px;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  border: 1px solid #e1e8f7;
  background: white;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  animation: slideInRight 0.5s ease-out;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Alert List */
.student-alerts-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.student-alerts-item {
  background: white;
  border-radius: 12px;
  border: 1px solid #e1e8f7;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.student-alerts-item.critical {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  border-color: #fca5a5;
}

.student-alerts-item.warning {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-color: #fcd34d;
}

.student-alerts-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.student-alerts-item.critical:hover {
  border-color: #f87171;
}

.student-alerts-item.warning:hover {
  border-color: #fbbf24;
}

.student-alerts-info {
  flex: 1;
}

.student-alerts-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.student-alerts-details {
  font-size: 0.95rem;
  color: #475569;
  margin: 0;
}

.student-alerts-reason {
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.student-alerts-reason.critical {
  background: #dc2626;
  color: white;
}

.student-alerts-reason.warning {
  background: #d97706;
  color: white;
}

.student-alerts-reason.info {
  background: #3b82f6;
  color: white;
}

/* Loading State */
.student-alerts-loading {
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

/* Empty State */
.student-alerts-empty {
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
.student-alerts-list:focus-visible, .student-alerts-btn:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Smooth Scroll Behavior */
@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

/* Responsive Design */
@media (max-width: 768px) {
  .student-alerts-section {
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
  
  .student-alerts-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
  }
  
  .student-alerts-name {
    font-size: 1rem;
  }
  
  .student-alerts-details {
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
  
  .student-alerts-toast {
    right: 16px;
    left: 16px;
    max-width: calc(100% - 32px);
  }
}

@media (max-width: 480px) {
  .student-alerts-section {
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
  
  .student-alerts-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .student-alerts-name {
    font-size: 0.95rem;
  }
  
  .student-alerts-details {
    font-size: 0.85rem;
  }
  
  .student-alerts-reason {
    font-size: 0.75rem;
    padding: 6px 12px;
  }
}

/* Scrollbar Styling */
.student-alerts-section::-webkit-scrollbar {
  width: 10px;
}

.student-alerts-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.student-alerts-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.student-alerts-section::-webkit-scrollbar-thumb:hover {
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

export default function StudentAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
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
        setLoading(false);
        return;
      }

      try {
        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };
        const teacherId = localStorage.getItem("teacherId") || user.uid;

        const res = await api.get("/student-alerts", {
          headers,
          params: { teacherId },
        });

        setAlerts(res.data?.alerts || []);
        if (res.data?.alerts?.length > 0) setShowToast(true);

        setTimeout(() => setShowToast(false), 5000);
      } catch (err) {
        console.error("Error fetching student alerts:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const getReasonClass = (reason) => {
    const reasonLower = reason?.toLowerCase() || '';
    if (reasonLower.includes('critical')) return 'critical';
    if (reasonLower.includes('warning')) return 'warning';
    return 'info';
  };

  const getReasonIcon = (reason) => {
    const reasonLower = reason?.toLowerCase() || '';
    if (reasonLower.includes('critical')) return <FaExclamationTriangle color="#dc2626" />;
    if (reasonLower.includes('warning')) return <FaExclamationTriangle color="#d97706" />;
    return <FaBell color="#3b82f6" />;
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

      <div className="student-alerts-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Student Alerts</h1>
          <p className="welcome-subtitle">
            Monitor critical student performance and attendance issues.
          </p>
        </div>

        {showToast && alerts.length > 0 && (
          <div className="student-alerts-toast">
            <FaBell color="#3b82f6" />
            {alerts.length} student{alerts.length > 1 ? 's' : ''} need{alerts.length === 1 ? 's' : ''} your attention
          </div>
        )}

        <div className="cards-container">
          <div className="card">
            <h4 className="section-title">
              <FaBell className="empty-icon" />
              Active Alerts
            </h4>
            
            {loading ? (
              <div className="student-alerts-loading">
                <div className="loading-spinner"></div>
                <p>Loading alerts...</p>
              </div>
            ) : alerts.length === 0 ? (
              <div className="student-alerts-empty">
                <FaCheckCircle size={48} className="empty-icon" />
                <p>No critical alerts found.</p>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                  All students are performing well!
                </p>
              </div>
            ) : (
              <ul className="student-alerts-list">
                {alerts.map((alert, index) => (
                  <li
                    key={index}
                    className={`student-alerts-item ${getReasonClass(alert.reason)}`}
                  >
                    <div className="student-alerts-info">
                      <div className="student-alerts-name">
                        {getReasonIcon(alert.reason)}
                        {alert.name || "N/A"}
                      </div>
                      <p className="student-alerts-details">
                        CGPA: {alert.cgpa ?? "N/A"} | Attendance: {alert.attendance ?? "0"}%
                      </p>
                    </div>
                    <span className={`student-alerts-reason ${getReasonClass(alert.reason)}`}>
                      {alert.reason || "N/A"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}