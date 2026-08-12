import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

/* ---------- Tiny SVG icons ---------- */
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
  </svg>
);

const Icons = {
  dashboard: "M3 3h7v7H3V3zM14 3h7v4h-7V3zM14 10h7v11h-7V10zM3 14h7v7H3v-7z",
  plus: "M12 4v16m8-8H4",
  note: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  alert: "M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z",
  users: "M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87M15 7a4 4 0 11-8 0 4 4 0 018 0z",
  list: "M7 8h10M7 12h8M7 16h6M5 21h14a2 2 0 002-2V7l-5-5H5a2 2 0 00-2 2v15a2 2 0 002 2z",
  menu: "M4 6h16M4 12h16M4 18h16",
  chevronLeft: "M15 19l-7-7 7-7",
  chevronRight: "M9 5l7 7-7 7",
};

/* ---------- Custom hook for responsive behavior ---------- */
function useResponsive() {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      setIsTablet(window.innerWidth <= 1024 && window.innerWidth > 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return { isMobile, isTablet };
}

/* ---------- CSS styles for the sidebar ---------- */
const sidebarStyles = `
/* Sidebar Base Styles */
.sidebar {
  width: 250px;
  height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%);
  color: white;
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 100;
  box-shadow: 0 8px 32px rgba(59, 130, 246, 0.15), 
              0 4px 16px rgba(147, 197, 253, 0.1),
              inset 1px 0 0 rgba(147, 197, 253, 0.2);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  backdrop-filter: blur(20px);
  border-right: 1px solid rgba(147, 197, 253, 0.3);
}

.sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.8), transparent);
  z-index: 1;
}

/* Collapsed state */
.sidebar.collapsed {
  width: 70px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
    width: 100%;
    max-width: 320px;
    height: 100vh;
    top: 0;
    z-index: 1100;
    box-shadow: 0 0 50px rgba(59, 130, 246, 0.3);
    border-radius: 0;
  }
  
  .sidebar.mobile-open {
    transform: translateX(0);
  }

  .sidebar.collapsed {
    width: 100%;
    max-width: 320px;
  }
}

/* Menu Items */
.sidebar-menu {
  flex: 1;
  padding: 0;
  background: linear-gradient(180deg, rgba(147, 197, 253, 0.02) 0%, transparent 100%);
}

.sidebar-menu-inner {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 17px;
  margin-right: -17px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.sidebar-menu-inner::-webkit-scrollbar {
  display: none;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid rgba(147, 197, 253, 0.05);
}

.menu-item:first-child {
  margin-top: 0;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 3px;
  height: 100%;
  background: linear-gradient(180deg, #3b82f6 0%, #93c5fd 100%);
  transform: scaleY(0);
  transition: transform 0.3s ease;
}

.menu-item::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 50%, rgba(147, 197, 253, 0.05) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.menu-item:hover {
  background: linear-gradient(90deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.15) 50%, rgba(147, 197, 253, 0.1) 100%);
  color: white;
  transform: translateX(4px);
}

.menu-item:hover::before {
  transform: scaleY(1);
}

.menu-item:hover::after {
  opacity: 1;
}

.menu-item.active {
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.2) 0%, rgba(147, 197, 253, 0.3) 50%, rgba(59, 130, 246, 0.2) 100%);
  color: white;
  box-shadow: inset 0 1px 0 rgba(147, 197, 253, 0.4),
              inset 0 -1px 0 rgba(147, 197, 253, 0.4);
}

.menu-item.active::before {
  transform: scaleY(1);
  background: linear-gradient(180deg, #93c5fd 0%, #3b82f6 100%);
  width: 4px;
}

/* Custom SVG Icons */
.menu-icon {
  width: 20px;
  height: 20px;
  margin-right: 14px;
  flex-shrink: 0;
  fill: currentColor;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  filter: drop-shadow(0 1px 2px rgba(147, 197, 253, 0.3));
}

.menu-text {
  transition: opacity 0.3s, width 0.3s;
  overflow: hidden;
  margin-top: 1px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  font-weight: 500;
  font-size: 0.92rem;
  letter-spacing: 0.3px;
}

/* Collapsed state adjustments */
.sidebar.collapsed .menu-text {
  opacity: 0;
  width: 0;
}

.sidebar.collapsed .menu-icon {
  margin-right: 0;
}

/* Toggle button for desktop - floating position */
.sidebar-toggle {
  position: absolute;
  top: 20px;
  right: -12px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
  transition: all 0.3s ease;
  z-index: 101;
}

.sidebar-toggle:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.6);
}

.sidebar-toggle svg {
  width: 14px;
  height: 14px;
}

@media (max-width: 768px) {
  .sidebar-toggle {
    display: none;
  }
}

/* Overlay */
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.6) 0%, rgba(59, 130, 246, 0.3) 100%);
  z-index: 1050;
  backdrop-filter: blur(10px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Mobile menu button */
.mobile-menu-button {
  position: fixed;
  top: 20px;
  left: 20px;
  z-index: 1200;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  border-radius: 8px;
  padding: 10px;
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
  transition: all 0.3s ease;
  display: none;
}

.mobile-menu-button:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.5);
}

.mobile-menu-button svg {
  width: 20px;
  height: 20px;
}

@media (max-width: 768px) {
  .mobile-menu-button {
    display: block;
  }
}

/* Icon colors with subtle hover effects */
.menu-item:nth-child(1) .menu-icon { 
  color: #60a5fa; 
}

.menu-item:nth-child(2) .menu-icon { 
  color: #f87171; 
}

.menu-item:nth-child(3) .menu-icon { 
  color: #fbbf24; 
}

.menu-item:nth-child(4) .menu-icon { 
  color: #34d399; 
}

.menu-item:nth-child(5) .menu-icon { 
  color: #a78bfa; 
}

.menu-item:nth-child(6) .menu-icon { 
  color: #f472b6; 
}

.menu-item:hover .menu-icon {
  transform: scale(1.15);
  opacity: 0.95;
  filter: drop-shadow(0 2px 4px rgba(147, 197, 253, 0.4));
}

.menu-item.active .menu-icon {
  transform: scale(1.1);
  filter: drop-shadow(0 2px 4px rgba(147, 197, 253, 0.6));
}

/* Remove any system scrollbar styling */
* {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

*::-webkit-scrollbar {
  display: none;
}
`;

// ---------- Sidebar component ----------
export default function AdminSidebar() {
  const { isMobile, isTablet } = useResponsive();
  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Auto-collapse sidebar on tablet
  useEffect(() => {
    if (isTablet && !isMobile) {
      setExpanded(false);
    } else if (!isMobile && !isTablet) {
      setExpanded(true);
    }
  }, [isMobile, isTablet]);

  // Close mobile menu when clicking outside or on links
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileOpen && !event.target.closest('.sidebar') && !event.target.closest('.mobile-menu-button')) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileOpen]);

  const handleMenuItemClick = () => {
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setExpanded(!expanded);
    }
  };

  const menuItems = [
    { 
      path: "/administrator", 
      icon: <Icon d={Icons.dashboard} />, 
      text: "Dashboard", 
      exact: true 
    },
    { 
      path: "/signup", 
      icon: <Icon d={Icons.plus} />, 
      text: "Add Student / Teacher" 
    },
    { 
      path: "/generate-test", 
      icon: <Icon d={Icons.note} />, 
      text: "Generate Test" 
    },
    { 
      path: "/class-alerts", 
      icon: <Icon d={Icons.alert} />, 
      text: "Class Alerts" 
    },
    { 
      path: "/class-students", 
      icon: <Icon d={Icons.users} />, 
      text: "Class Students" 
    },
    { 
      path: "/admin/diary", 
      icon: <Icon d={Icons.note} />, 
      text: "Student Diary" 
    },
    { 
      path: "/view-logs", 
      icon: <Icon d={Icons.list} />, 
      text: "Audit Logs" 
    },
  ];

  return (
    <>
      <style>{sidebarStyles}</style>
      
      {/* Mobile overlay */}
      {mobileOpen && isMobile && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`sidebar ${expanded ? "expanded" : "collapsed"} ${mobileOpen ? "mobile-open" : ""}`}
        role="navigation"
        aria-label="Administrator navigation menu"
      >
        {/* Desktop toggle button - floating on the right edge */}
        {!isMobile && (
          <button 
            className="sidebar-toggle"
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            title={expanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            <Icon d={expanded ? Icons.chevronLeft : Icons.chevronRight} />
          </button>
        )}

        {/* Menu - Starts from top with no extra space */}
        <nav className="sidebar-menu" role="menu">
          <div className="sidebar-menu-inner">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
                onClick={handleMenuItemClick}
                role="menuitem"
                title={!expanded && !isMobile ? item.text : undefined}
                aria-label={item.text}
              >
                <span className="menu-icon" aria-hidden="true">
                  {item.icon}
                </span>
                {(expanded || isMobile) && (
                  <span className="menu-text">{item.text}</span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </aside>

      {/* Mobile menu button */}
      <button 
        className="mobile-menu-button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileOpen}
        title={mobileOpen ? "Close menu" : "Open menu"}
      >
        <Icon d={Icons.menu} />
      </button>
    </>
  );
}
