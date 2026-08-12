import React, { useEffect, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import Sidebar from '../components/sidebar';

const globalStyles = `
/* Base Layout */
* {
  box-sizing: border-box;
}

html, body {
  background-color: white !important;
  margin: 0;
  padding: 0;
  min-height: 100vh;
}

.dashboard-shell {
  display: flex;
  min-height: 100vh;
  background: white;
}

.shell-sidebar {
  flex: 0 0 0; /* Start with 0 width and expand with content */
  width: 250px; /* Default width for desktop */
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 1000;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%);
  color: white;
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, width 0.3s ease; /* For mobile slide-in and width adjustment */
  backdrop-filter: blur(20px);
  border-right: 1px solid rgba(147, 197, 253, 0.3);
}

.shell-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  margin-left: 250px; /* Offset for sidebar on desktop */
  transition: margin-left 0.3s ease; /* For mobile adjustment */
  min-height: 100vh;
}

.mobile-menu-toggle {
  display: none; /* Hidden on desktop */
  position: fixed;
  top: 10px;
  left: 10px;
  z-index: 1002;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  font-size: 1.2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.mobile-menu-toggle:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.sidebar-backdrop {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.dashboard-section {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
  animation: fadeInUp 0.6s ease-out;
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

/* Buttons */
.dashboard-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.dashboard-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dashboard-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

/* Add Student Button */
.add-student-btn {
  position: fixed;
  top: 70px;
  right: 24px;
  z-index: 1000;
}

/* Focus Styles for Accessibility */
.dashboard-btn:focus-visible {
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
@media (max-width: 1024px) {
  .shell-main {
    margin-left: 70px;
  }
}

@media (max-width: 768px) {
  .mobile-menu-toggle {
    display: block; /* Show toggle on mobile */
  }
  
  .shell-sidebar {
    width: 0; /* Start with 0 width on mobile */
    transform: translateX(-100%); /* Hide sidebar by default on mobile */
  }
  
  .shell-sidebar.open {
    width: 250px; /* Expand to full width when open */
    transform: translateX(0); /* Show sidebar when open */
  }
  
  .sidebar-backdrop.open {
    display: block; /* Show backdrop when sidebar is open */
  }
  
  .shell-main {
    margin-left: 0;
    margin-bottom: 60px;
  }
  
  .dashboard-section {
    padding: 1.5rem;
  }
  
  .add-student-btn {
    right: 16px;
    top: 60px;
    padding: 8px 16px;
    font-size: 0.9rem;
    border-radius: 8px;
    z-index: 1001;
  }
  
  .dashboard-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .dashboard-section {
    padding: 1rem;
  }
  
  .dashboard-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
  
  .add-student-btn {
    right: 10px;
    top: 50px;
    padding: 6px 12px;
    font-size: 0.8rem;
  }
}

/* Scrollbar Styling */
.dashboard-section::-webkit-scrollbar {
  width: 10px;
}

.dashboard-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.dashboard-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.dashboard-section::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
}

/* Print Styles */
@media print {
  .add-student-btn, .mobile-menu-toggle, .sidebar-backdrop {
    display: none;
  }
  
  .dashboard-section {
    box-shadow: none;
    border: 1px solid #e5e7eb;
    break-inside: avoid;
  }
}
`;

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="dashboard-shell">
      <aside className={`shell-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar onNavClick={() => setSidebarOpen(false)} />
      </aside>
      <div className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`} onClick={toggleSidebar}></div>
      <main className="shell-main">
        <button
          className="mobile-menu-toggle"
          onClick={toggleSidebar}
        >
          ☰
        </button>
        <div className="dashboard-section">
          <Outlet />
        </div>
      </main>
    </div>
  );
}