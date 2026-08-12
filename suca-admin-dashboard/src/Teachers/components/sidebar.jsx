// import { useEffect, useState } from 'react';
// import {
//     FaBook,
//     FaBullhorn,
//     FaChartBar,
//     FaClipboardCheck,
//     FaCloudUploadAlt, FaExclamationTriangle,
//     FaTachometerAlt,
//     FaUsers,
// } from 'react-icons/fa';
// import { NavLink } from 'react-router-dom';

// export default function Sidebar({ onNavClick }) {
//   const [isMobile, setIsMobile] = useState(false);
//   const [hoveredIndex, setHoveredIndex] = useState(null);

//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth <= 768);
//     };
    
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   const links = [
//     { to: "/teacher/overview", label: "Dashboard", icon: <FaTachometerAlt />, color: '#60a5fa' },
//     { to: "/teacher/gradebook", label: "Gradebook", icon: <FaBook />, color: '#f87171' },
//     { to: "/teacher/attendance", label: "Attendance", icon: <FaClipboardCheck />, color: '#fbbf24' },
//     { to: "/teacher/students", label: "Students", icon: <FaUsers />, color: '#34d399' },
//     { to: "/teacher/performance", label: "Performance", icon: <FaChartBar />, color: '#a78bfa' },
//     { to: "/teacher/alerts", label: "Alerts", icon: <FaExclamationTriangle />, color: '#fb923c' },
//     { to: "/announcements", label: "Announcements", icon: <FaBullhorn />, color: '#fb7185' },
//     { to: "/teacher/upload", label: "Upload", icon: <FaCloudUploadAlt />, color: '#22d3ee' },
//   ];

//   const sidebarStyles = {
//     display: 'flex',
//     flexDirection: 'column',
//     height: '100%',
//     overflow: 'hidden',
//     paddingTop: isMobile ? '80px' : '60px',
//   };

//   const sidebarBeforeStyles = {
//     content: '""',
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     height: '2px',
//     background: 'linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.8), transparent)',
//     zIndex: 1,
//   };

//   const headerStyles = {
//     padding: '20px',
//     borderBottom: '1px solid rgba(147, 197, 253, 0.2)',
//     display: 'flex',
//     justifyContent: 'center',
//     alignItems: 'center',
//     background: 'linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
//     position: 'relative',
//     textAlign: 'center',
//     minHeight: '60px',
//   };

//   const headerAfterStyles = {
//     content: '""',
//     position: 'absolute',
//     bottom: 0,
//     left: '20px',
//     right: '20px',
//     height: '1px',
//     background: 'linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.5), transparent)',
//   };

//   const titleStyles = {
//     margin: 0,
//     fontSize: isMobile ? '1.4rem' : '1.3rem',
//     fontWeight: 600,
//     whiteSpace: 'nowrap',
//     overflow: 'hidden',
//     background: 'linear-gradient(135deg, #ffffff 0%, #93c5fd 50%, #dbeafe 100%)',
//     WebkitBackgroundClip: 'text',
//     WebkitTextFillColor: 'transparent',
//     backgroundClip: 'text',
//     textShadow: '0 2px 4px rgba(147, 197, 253, 0.3)',
//     flex: 1,
//     textAlign: 'center',
//   };

//   const teacherBadgeStyles = {
//     display: 'flex',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: '0.75rem',
//     background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
//     color: 'white',
//     borderRadius: '8px',
//     margin: '0.75rem',
//     boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3), 0 2px 4px rgba(147, 197, 253, 0.2)',
//     position: 'relative',
//     overflow: 'hidden',
//     textAlign: 'center',
//   };

//   const teacherTextStyles = {
//     fontWeight: 600,
//     fontSize: '0.95rem',
//     textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
//     letterSpacing: '0.5px',
//     textTransform: 'capitalize',
//     whiteSpace: 'nowrap',
//   };

//   const menuStyles = {
//     flex: 1,
//     padding: '15px 0 0 0',
//     overflow: 'hidden',
//     background: 'linear-gradient(180deg, rgba(147, 197, 253, 0.02) 0%, transparent 100%)',
//   };

//   const menuInnerStyles = {
//     height: '100%',
//     overflowY: 'auto',
//     overflowX: 'hidden',
//     paddingRight: '17px',
//     marginRight: '-17px',
//     scrollbarWidth: 'none',
//     msOverflowStyle: 'none',
//   };

//   const getMenuItemStyles = (isActive, isHovered) => ({
//     display: 'flex',
//     alignItems: 'center',
//     padding: isMobile ? '15px 20px' : '12px 20px',
//     color: isActive ? 'white' : 'rgba(255, 255, 255, 0.8)',
//     textDecoration: 'none',
//     transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
//     whiteSpace: 'nowrap',
//     position: 'relative',
//     overflow: 'hidden',
//     justifyContent: 'flex-start',
//     background: isActive 
//       ? 'linear-gradient(90deg, rgba(59, 130, 246, 0.2) 0%, rgba(147, 197, 253, 0.3) 50%, rgba(59, 130, 246, 0.2) 100%)'
//       : (isHovered ? 'linear-gradient(90deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.15) 50%, rgba(147, 197, 253, 0.1) 100%)' : 'transparent'),
//     transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
//     boxShadow: isActive ? 'inset 0 1px 0 rgba(147, 197, 253, 0.4), inset 0 -1px 0 rgba(147, 197, 253, 0.4)' : 'none',
//     fontSize: isMobile ? '1rem' : 'inherit',
//     cursor: 'pointer',
//   });

//   const getIconStyles = (color, isActive, isHovered) => ({
//     width: isMobile ? '20px' : '18px',
//     height: isMobile ? '20px' : '18px',
//     marginRight: isMobile ? '15px' : '12px',
//     flexShrink: 0,
//     color: isActive ? '#93c5fd' : color,
//     transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
//     filter: isActive 
//       ? 'drop-shadow(0 2px 4px rgba(147, 197, 253, 0.5))' 
//       : `drop-shadow(0 1px 2px ${color}80)`,
//     transform: (isActive || isHovered) ? 'scale(1.15)' : 'scale(1)',
//   });

//   const menuTextStyles = {
//     transition: 'opacity 0.3s, width 0.3s',
//     overflow: 'hidden',
//     marginTop: '1px',
//     textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
//   };

//   const footerStyles = {
//     padding: '1rem',
//     borderTop: '1px solid rgba(147, 197, 253, 0.2)',
//     background: 'linear-gradient(135deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%)',
//     position: 'relative',
//     textAlign: 'center',
//     alignItems: 'center',
//     justifyContent: 'center'
//   };

//   const profileCardStyles = {
//     display: 'flex',
//     alignItems: 'center',
//     gap: '0.75rem',
//     transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
//     borderRadius: '12px',
//     padding: '0.5rem',
//     background: 'linear-gradient(135deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%)',
//     border: '1px solid rgba(147, 197, 253, 0.2)',
//   };

//   const profileImgStyles = {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
//     color: 'white',
//     fontWeight: 'bold',
//     fontSize: '0.875rem',
//     borderRadius: '0.5rem',
//     width: '40px',
//     height: '40px',
//     textAlign: 'center',
//     textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
//     boxShadow: '0 4px 8px rgba(59, 130, 246, 0.3), 0 2px 4px rgba(147, 197, 253, 0.2)',
//     border: '1px solid rgba(147, 197, 253, 0.4)',
//   };

//   const profileInfoStyles = {
//     display: 'flex',
//     flexDirection: 'column',
//     overflow: 'hidden',
//     textAlign: 'center',
//     alignItems: 'center',
//     justifyContent: 'center',
//     height: '100%',
//   };

//   const usernameStyles = {
//     fontWeight: 500,
//     fontSize: '0.9rem',
//     whiteSpace: 'nowrap',
//     textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
//   };

//   const roleStyles = {
//     fontSize: '0.8rem',
//     color: 'rgba(147, 197, 253, 0.8)',
//     whiteSpace: 'nowrap',
//   };

//   return (
//     <div style={sidebarStyles}>
//       {/* Decorative top line */}
//       <div style={sidebarBeforeStyles} />

//       {/* Header */}
//       {/* <div style={headerStyles}>
//         <div style={headerAfterStyles} />
//         <h3 style={titleStyles}>Teacher Panel</h3>
//       </div> */}

//       {/* Teacher Badge */}
//       {/* <div style={teacherBadgeStyles}>
//         <span style={teacherTextStyles}>Teacher</span>
//       </div> */}

//       {/* Menu Items */}
//       <nav style={menuStyles}>
//         <div style={menuInnerStyles}>
//           {links.map((link, index) => (
//             <NavLink
//               key={link.to}
//               to={link.to}
//               end={link.to === "/teacher/overview"}
//               onClick={() => {
//                 if (isMobile && onNavClick) onNavClick(); // Hide sidebar on mobile nav click
//               }}
//               onMouseEnter={() => setHoveredIndex(index)}
//               onMouseLeave={() => setHoveredIndex(null)}
//               style={({ isActive }) => getMenuItemStyles(isActive, hoveredIndex === index)}
//             >
//               {({ isActive }) => (
//                 <>
//                   {/* Active indicator line */}
//                   <div style={{
//                     position: 'absolute',
//                     left: 0,
//                     top: 0,
//                     width: isActive ? '4px' : '3px',
//                     height: '100%',
//                     background: isActive 
//                       ? 'linear-gradient(180deg, #93c5fd 0%, #3b82f6 100%)'
//                       : 'linear-gradient(180deg, #3b82f6 0%, #93c5fd 100%)',
//                     transform: isActive || hoveredIndex === index ? 'scaleY(1)' : 'scaleY(0)',
//                     transition: 'transform 0.3s ease',
//                   }} />
                  
//                   <span style={getIconStyles(link.color, isActive, hoveredIndex === index)}>
//                     {link.icon}
//                   </span>
//                   <span style={menuTextStyles}>{link.label}</span>
//                 </>
//               )}
//             </NavLink>
//           ))}
//         </div>
//       </nav>

//       {/* Footer with Profile */}
//       <div style={footerStyles}>
//         <div style={{...headerAfterStyles, bottom: 'auto', top: 0}} />
//         <div 
//           style={profileCardStyles}
//           onMouseEnter={(e) => {
//             e.currentTarget.style.background = 'linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.15) 100%)';
//             e.currentTarget.style.transform = 'translateY(-2px)';
//             e.currentTarget.style.boxShadow = '0 4px 12px rgba(147, 197, 253, 0.3)';
//           }}
//           onMouseLeave={(e) => {
//             e.currentTarget.style.background = 'linear-gradient(135deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%)';
//             e.currentTarget.style.transform = 'translateY(0)';
//             e.currentTarget.style.boxShadow = 'none';
//           }}
//         >
//           <div style={profileInfoStyles}>
//             <span style={usernameStyles}>Teacher</span>
//             <span style={roleStyles}>Educator</span>
//           </div>
//         </div>
//       </div>

//       <style>{`
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }
        
//         * {
//           scrollbar-width: none;
//           -ms-overflow-style: none;
//           box-sizing: border-box;
//         }
        
//         *::-webkit-scrollbar {
//           display: none;
//         }
        
//         body {
//           margin: 0;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
//             'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
//             sans-serif;
//         }
//       `}</style>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaBook,
  FaClipboardCheck,
  FaUsers,
  FaChartBar,
  FaCloudUploadAlt,
  FaExclamationTriangle,
  FaBullhorn,
  FaPlusCircle,
  FaRegCommentDots,
} from "react-icons/fa";
 
export default function Sidebar({ onNavClick }) {
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
 
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
 
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
 
  const links = [
    {
      to: "/teacher/overview",
      label: "Dashboard",
      icon: <FaTachometerAlt />,
      color: "#60a5fa",
    },
    {
      to: "/teacher/gradebook",
      label: "Gradebook",
      icon: <FaBook />,
      color: "#f87171",
    },
    {
      to: "/teacher/attendance",
      label: "Attendance",
      icon: <FaClipboardCheck />,
      color: "#fbbf24",
    },
    {
      to: "/teacher/students",
      label: "Students",
      icon: <FaUsers />,
      color: "#34d399",
    },
    {
      to: "/teacher/performance",
      label: "Performance",
      icon: <FaChartBar />,
      color: "#a78bfa",
    },
    {
      to: "/teacher/alerts",
      label: "Alerts",
      icon: <FaExclamationTriangle />,
      color: "#fb923c",
    },
    {
      to: "/teacher/upload",
      label: "Upload",
      icon: <FaCloudUploadAlt />,
      color: "#22d3ee",
    },
 
    // ✅ NEW: Announcements
    {
      to: "/teacher/announcements",
      label: "Announcements",
      icon: <FaBullhorn />,
      color: "#f472b6",
    },
    {
      to: "/teacher/diary",
      label: "Student Diary",
      icon: <FaRegCommentDots />,
      color: "#60a5fa",
    },
    {
      to: "/teacher/lesson-contents",
      label: "Lessons / Content",
      icon: <FaBook />,
      color: "#38bdf8",
    },
  ];
 
  const sidebarStyles = {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    overflow: "hidden",
    paddingTop: isMobile ? "80px" : "60px",
  };
 
  const sidebarBeforeStyles = {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "2px",
    background:
      "linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.8), transparent)",
    zIndex: 1,
  };
 
  const headerAfterStyles = {
    content: '""',
    position: "absolute",
    bottom: 0,
    left: "20px",
    right: "20px",
    height: "1px",
    background:
      "linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.5), transparent)",
  };
 
  const menuStyles = {
    flex: 1,
    padding: "15px 0 0 0",
    overflow: "hidden",
    background:
      "linear-gradient(180deg, rgba(147, 197, 253, 0.02) 0%, transparent 100%)",
  };
 
  const menuInnerStyles = {
    height: "100%",
    overflowY: "auto",
    overflowX: "hidden",
    paddingRight: "17px",
    marginRight: "-17px",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
  };
 
  const getMenuItemStyles = (isActive, isHovered) => ({
    display: "flex",
    alignItems: "center",
    padding: isMobile ? "15px 20px" : "12px 20px",
    color: isActive ? "white" : "rgba(255, 255, 255, 0.8)",
    textDecoration: "none",
    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    whiteSpace: "nowrap",
    position: "relative",
    overflow: "hidden",
    justifyContent: "flex-start",
    background: isActive
      ? "linear-gradient(90deg, rgba(59, 130, 246, 0.2) 0%, rgba(147, 197, 253, 0.3) 50%, rgba(59, 130, 246, 0.2) 100%)"
      : isHovered
        ? "linear-gradient(90deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.15) 50%, rgba(147, 197, 253, 0.1) 100%)"
        : "transparent",
    transform: isHovered ? "translateX(4px)" : "translateX(0)",
    boxShadow: isActive
      ? "inset 0 1px 0 rgba(147, 197, 253, 0.4), inset 0 -1px 0 rgba(147, 197, 253, 0.4)"
      : "none",
    fontSize: isMobile ? "1rem" : "inherit",
    cursor: "pointer",
  });
 
  const getIconStyles = (color, isActive, isHovered) => ({
    width: isMobile ? "20px" : "18px",
    height: isMobile ? "20px" : "18px",
    marginRight: isMobile ? "15px" : "12px",
    flexShrink: 0,
    color: isActive ? "#93c5fd" : color,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    filter: isActive
      ? "drop-shadow(0 2px 4px rgba(147, 197, 253, 0.5))"
      : `drop-shadow(0 1px 2px ${color}80)`,
    transform: isActive || isHovered ? "scale(1.15)" : "scale(1)",
  });
 
  const menuTextStyles = {
    transition: "opacity 0.3s, width 0.3s",
    overflow: "hidden",
    marginTop: "1px",
    textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
  };
 
  const footerStyles = {
    padding: "1rem",
    borderTop: "1px solid rgba(147, 197, 253, 0.2)",
    background:
      "linear-gradient(135deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%)",
    position: "relative",
    textAlign: "center",
    alignItems: "center",
    justifyContent: "center",
  };
 
  const profileCardStyles = {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    borderRadius: "12px",
    padding: "0.5rem",
    background:
      "linear-gradient(135deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%)",
    border: "1px solid rgba(147, 197, 253, 0.2)",
  };
 
  const profileInfoStyles = {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    textAlign: "center",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  };
 
  const usernameStyles = {
    fontWeight: 500,
    fontSize: "0.9rem",
    whiteSpace: "nowrap",
    textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
  };
 
  const roleStyles = {
    fontSize: "0.8rem",
    color: "rgba(147, 197, 253, 0.8)",
    whiteSpace: "nowrap",
  };
 
  return (
    <div style={sidebarStyles}>
      <div style={sidebarBeforeStyles} />
 
      <nav style={menuStyles}>
        <div style={menuInnerStyles}>
          {links.map((link, index) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/teacher/overview"}
              onClick={() => {
                if (isMobile && onNavClick) onNavClick();
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={({ isActive }) =>
                getMenuItemStyles(isActive, hoveredIndex === index)
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: isActive ? "4px" : "3px",
                      height: "100%",
                      background: isActive
                        ? "linear-gradient(180deg, #93c5fd 0%, #3b82f6 100%)"
                        : "linear-gradient(180deg, #3b82f6 0%, #93c5fd 100%)",
                      transform:
                        isActive || hoveredIndex === index
                          ? "scaleY(1)"
                          : "scaleY(0)",
                      transition: "transform 0.3s ease",
                    }}
                  />
 
                  <span
                    style={getIconStyles(
                      link.color,
                      isActive,
                      hoveredIndex === index,
                    )}
                  >
                    {link.icon}
                  </span>
                  <span style={menuTextStyles}>{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
 
      <div style={footerStyles}>
        <div style={{ ...headerAfterStyles, bottom: "auto", top: 0 }} />
        <div
          style={profileCardStyles}
          onMouseEnter={(e) => {
            e.currentTarget.style.background =
              "linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.15) 100%)";
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow =
              "0 4px 12px rgba(147, 197, 253, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background =
              "linear-gradient(135deg, rgba(147, 197, 253, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <div style={profileInfoStyles}>
            <span style={usernameStyles}>Teacher</span>
            <span style={roleStyles}>Educator</span>
          </div>
        </div>
      </div>
 
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
 
        * {
          scrollbar-width: none;
          -ms-overflow-style: none;
          box-sizing: border-box;
        }
 
        *::-webkit-scrollbar {
          display: none;
        }
 
        body {
          margin: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
            sans-serif;
        }
      `}</style>
    </div>
  );
}
