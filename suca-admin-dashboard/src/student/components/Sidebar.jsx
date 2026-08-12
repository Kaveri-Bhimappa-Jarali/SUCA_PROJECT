import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";

/* ---------- Tiny SVG icons ---------- */
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
  </svg>
);

const Icons = {
  dashboard: "M3 3h7v7H3V3zM14 3h7v4h-7V3zM14 10h7v11h-7V10zM3 14h7v7H3v-7z",
  perf: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  rec: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  cal: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  note: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  plus: "M12 4v16m8-8H4",
  users: "M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87M15 7a4 4 0 11-8 0 4 4 0 018 0z",
  upload: "M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12V4m0 0l-4 4m4-4l4 4",
  bell: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-5-5.917V4a2 2 0 10-4 0v1.083A6 6 0 004 11v3.159c0 .538-.214 1.055-.595 1.436L2 17h5m8 0a3 3 0 11-6 0",
  list: "M4 6h16M4 12h16M4 18h7",
  chevronLeft: "M15 19l-7-7 7-7",
  chevronRight: "M9 5l7 7-7 7",
  menu: "M4 6h16M4 12h16M4 18h16",
};

/* ---------- Read role from localStorage ---------- */
function useRole() {
  return useMemo(() => {
    let role =
      (JSON.parse(localStorage.getItem("suca:user") || "{}").role ||
        localStorage.getItem("suca:role") ||
        "student") + "";
    return role.trim().toLowerCase();
  }, []);
}

/* ---------- Custom hook for responsive behavior ---------- */
function useResponsive() {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      setIsTablet(window.innerWidth <= 1024 && window.innerWidth > 768);
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return { isMobile, isTablet };
}

/* ---------- Sidebar component ---------- */
export default function Sidebar() {
  const role = useRole(); // "student" | "teacher" | "admin"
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

  // Student menu
  const studentMenu = [
    { path: "/student", icon: <Icon d={Icons.dashboard} />, text: "Dashboard", exact: true },
    { path: "/student/performance", icon: <Icon d={Icons.perf} />, text: "Performance", exact: true },
    { path: "/student/take-test", icon: <Icon d={Icons.plus} />, text: "Take Test" },
    { path: "/student/recommendation", icon: <Icon d={Icons.rec} />, text: "Recommendation" },
    { path: "/student/upcoming-test", icon: <Icon d={Icons.cal} />, text: "Upcoming Test" },
    { path: "/student/test-feedback", icon: <Icon d={Icons.note} />, text: "Test Feedback" },
    { path: "/student/diary", icon: <Icon d={Icons.note} />, text: "Student Diary" },
    { path: "/student/announcements", icon: <Icon d={Icons.bell} />, text: "Announcements" },
    { path: "/student/lesson-contents", icon: <Icon d={Icons.note} />, text: "Lessons / Notes" },
  ];

  // Teacher menu
  const teacherMenu = [
    { path: "/teacher", icon: <Icon d={Icons.dashboard} />, text: "Overview", exact: true },
    { path: "/teacher/students", icon: <Icon d={Icons.users} />, text: "Students" },
    { path: "/teacher/attendance", icon: <Icon d={Icons.list} />, text: "Attendance" },
    { path: "/teacher/gradebook", icon: <Icon d={Icons.note} />, text: "Gradebook" },
    { path: "/teacher/performance", icon: <Icon d={Icons.perf} />, text: "Performance" },
    { path: "/teacher/alerts", icon: <Icon d={Icons.bell} />, text: "Student Alerts" },
    { path: "/teacher/upload", icon: <Icon d={Icons.upload} />, text: "Upload Data" },
    { path: "/teacher/diary", icon: <Icon d={Icons.note} />, text: "Student Diary" },
    { path: "/teacher/announcements", icon: <Icon d={Icons.bell} />, text: "Announcements" },
  ];

  // Admin menu placeholder
  const adminMenu = [
    { path: "/admin", icon: <Icon d={Icons.dashboard} />, text: "Admin Dashboard", exact: true },
    { path: "/admin/users", icon: <Icon d={Icons.users} />, text: "User Management" },
    { path: "/admin/settings", icon: <Icon d={Icons.note} />, text: "System Settings" },
    { path: "/admin/announcements", icon: <Icon d={Icons.bell} />, text: "Announcements" },
  ];

  const menuItems =
    role === "teacher" ? teacherMenu : role === "admin" ? adminMenu : studentMenu;

  // const portalTitle =
  //   role === "teacher" ? "Teacher Portal" : role === "admin" ? "Admin Portal" : "Student Portal";
  // const portalShort = role === "teacher" ? "TP" : role === "admin" ? "AP" : "SP";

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

  return (
    <>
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
        aria-label={`${role} navigation menu`}
      >
        {/* Header */}
        {/* <div className="sidebar-header">
          <h3 aria-label={portalTitle}>
            {expanded || isMobile ? portalTitle : portalShort}
          </h3>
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
        </div> */}

        {/* Menu */}
        <nav className="sidebar-menu" role="menu">
          <div className="sidebar-menu-inner">
            {menuItems.map((item, index) => (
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

        {/* Footer */}
        {/* <div className="sidebar-footer">
          <div className="student-badge" title={`Current role: ${role}`}>
            {expanded || isMobile ? (
              <span className="student-text">{role.charAt(0).toUpperCase() + role.slice(1)}</span>
            ) : (
              <span className="student-text-short">{portalShort}</span>
            )}
          </div>
        </div> */}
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
