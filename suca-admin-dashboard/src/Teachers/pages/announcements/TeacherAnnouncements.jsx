// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   listAnnouncements,
//   deleteAnnouncement,
// } from "../../../features/announcements/api/announcements.api";
// import Navbar from '../../../student/components/Navbar';

// function getId(a) {
//   return a?.announcementId || a?._id;
// }

// export default function TeacherAnnouncements() {
//   const navigate = useNavigate();
//   const [items, setItems] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [notification, setNotification] = useState(null);

//   const showNotification = (message, type = "success") => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 5000);
//   };

//   async function load() {
//     setLoading(true);
//     try {
//       const data = await listAnnouncements({ limit: 100, skip: 0 });
//       const arr = Array.isArray(data) ? data : data?.items || data?.data || [];
//       setItems(arr);
//     } catch (e) {
//       showNotification(e?.message || "Failed to load announcements", "error");
//       setItems([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function onDelete(a) {
//     const id = getId(a);
//     if (!id) return;
//     if (!window.confirm("Delete this announcement?")) return;

//     try {
//       await deleteAnnouncement(id);
//       showNotification("✅ Announcement deleted successfully", "success");
//       await load();
//     } catch (e) {
//       showNotification(e?.message || "❌ Delete failed", "error");
//     }
//   }

//   useEffect(() => {
//     load();
//   }, []);

//   return (  
//     <><Navbar/>
//     <div className="page-container">
//       {/* Header */}
//       <header className="page-header">
//         <div className="header-content">
//           <h1 className="page-title">
//             📢 <span className="gradient-text">Announcements</span>
//           </h1>
//           <div className="header-actions">
//             <button onClick={() => navigate("/teacher/announcements/create")} className="btn-create">
//               ✏️ Create New
//             </button>
//             <button onClick={load} className="btn-refresh">
//               🔄 Refresh
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* Notification */}
//       {notification && (
//         <div className={`notification ${notification.type}`}>
//           {notification.message}
//         </div>
//       )}

//       {/* Main Content */}
//       <main className="main-content">
//         {loading ? (
//           <div className="loading-state">
//             <div className="spinner"></div>
//             <p>Loading announcements...</p>
//           </div>
//         ) : items.length === 0 ? (
//           <div className="empty-state">
//             <div className="empty-icon">📭</div>
//             <h3>No Announcements Yet</h3>
//             <p>Create your first announcement to get started</p>
//             <button
//               onClick={() => navigate("/teacher/announcements/create")}
//               className="btn-primary"
//             >
//               ✏️ Create Announcement
//             </button>
//           </div>
//         ) : (
//           <div className="announcements-grid">
//             {items.map((a) => {
//               const id = getId(a);
//               return (
//                 <div key={id} className="announcement-card">
//                   <div className="card-top">
//                     <h3 className="card-title">{a?.title || "(No title)"}</h3>
//                     <div className="badges">
//                       <span className={`badge ${a?.targetType || 'class'}`}>
//                         {a?.targetType === 'school' ? '🏫 School' : `🎓 ${a?.targetClass || 'Class'}`}
//                       </span>
//                       <span className={`badge priority-${a?.priority || 'normal'}`}>
//                         {a?.priority === 'high' ? '🔴' : a?.priority === 'normal' ? '🟡' : '🟢'}
//                       </span>
//                       <span className={`badge ${a?.isPublished ? 'published' : 'draft'}`}>
//                         {a?.isPublished ? '✅ Published' : '📝 Draft'}
//                       </span>
//                     </div>
//                   </div>

//                   <p className="card-message">{a?.message || ""}</p>

//                   <div className="card-meta">
//                     <small>📅 Target: {a?.targetType || "-"}</small>
//                     {a?.targetClass && <small>🎓 Class: {a.targetClass}</small>}
//                     {a?.createdAt && (
//                       <small>⏰ {new Date(a.createdAt).toLocaleDateString()}</small>
//                     )}
//                   </div>

//                   <div className="card-actions">
//                     <button
//                       onClick={() => navigate(`/teacher/announcements/${id}`)}
//                       className="action-btn view"
//                     >
//                       View Details
//                     </button>
//                     <button
//                       onClick={() => onDelete(a)}
//                       className="action-btn delete"
//                     >
//                       Delete
//                     </button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </main>

//       <style jsx>{`
//         * { margin: 0; padding: 0; box-sizing: border-box; }

//         .page-container {
//           min-height: 100vh;
//           padding-top: 25px; 
//           background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
//           font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//         }

//         .page-header {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           padding: 1.5rem 2rem;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
//         }

//         .header-content {
//           max-width: 1400px;
//           margin: 0 auto;
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 1rem;
//         }

//         .page-title {
//           font-size: 1.75rem;
//           font-weight: 700;
//         }

//         .gradient-text {
//           background: linear-gradient(135deg, #fff, #dbeafe);
//           background-clip: text;
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//         }

//         .header-actions {
//           display: flex;
//           gap: 0.75rem;
//         }

//         .btn-create {
//           background: rgba(255, 255, 255, 0.95);
//           color: #2563eb;
//           border: none;
//           padding: 0.75rem 1.5rem;
//           border-radius: 0.5rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.2s;
//         }

//         .btn-create:hover {
//           background: white;
//           transform: translateY(-2px);
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
//         }

//         .btn-refresh {
//           background: rgba(255, 255, 255, 0.2);
//           color: white;
//           border: 2px solid rgba(255, 255, 255, 0.3);
//           padding: 0.75rem 1.5rem;
//           border-radius: 0.5rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.2s;
//         }

//         .btn-refresh:hover {
//           background: rgba(255, 255, 255, 0.3);
//         }

//         .notification {
//           max-width: 1400px;
//           margin: 1rem auto;
//           padding: 1rem 2rem;
//           border-radius: 0.75rem;
//           font-weight: 500;
//           animation: slideIn 0.3s ease;
//         }

//         .notification.success {
//           background: #dcfce7;
//           color: #166534;
//           border: 2px solid #86efac;
//         }

//         .notification.error {
//           background: #fee2e2;
//           color: #991b1b;
//           border: 2px solid #fca5a5;
//         }

//         @keyframes slideIn {
//           from { transform: translateY(-1rem); opacity: 0; }
//           to { transform: translateY(0); opacity: 1; }
//         }

//         .main-content {
//           max-width: 1400px;
//           margin: 2rem auto;
//           padding: 0 2rem 2rem;
//         }

//         .loading-state {
//           text-align: center;
//           padding: 4rem 2rem;
//           background: white;
//           border-radius: 1rem;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//         }

//         .spinner {
//           width: 3rem;
//           height: 3rem;
//           border: 4px solid #e2e8f0;
//           border-top-color: #2563eb;
//           border-radius: 50%;
//           animation: spin 1s linear infinite;
//           margin: 0 auto 1rem;
//         }

//         @keyframes spin {
//           to { transform: rotate(360deg); }
//         }

//         .loading-state p {
//           color: #64748b;
//           font-size: 1.125rem;
//         }

//         .empty-state {
//           text-align: center;
//           padding: 4rem 2rem;
//           background: white;
//           border-radius: 1rem;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//         }

//         .empty-icon {
//           font-size: 4rem;
//           margin-bottom: 1rem;
//         }

//         .empty-state h3 {
//           font-size: 1.5rem;
//           color: #1e293b;
//           margin-bottom: 0.5rem;
//         }

//         .empty-state p {
//           color: #64748b;
//           margin-bottom: 1.5rem;
//         }

//         .btn-primary {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           padding: 0.75rem 1.5rem;
//           border: none;
//           border-radius: 0.5rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.3s;
//           box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
//         }

//         .btn-primary:hover {
//           transform: translateY(-2px);
//           box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
//         }

//         .announcements-grid {
//           display: grid;
//           gap: 1.5rem;
//         }

//         .announcement-card {
//           background: linear-gradient(135deg, #f8fafc, white);
//           border: 2px solid #e2e8f0;
//           border-radius: 1rem;
//           padding: 1.5rem;
//           transition: all 0.3s;
//         }

//         .announcement-card:hover {
//           box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
//           transform: translateY(-2px);
//           border-color: #2563eb;
//         }

//         .card-top {
//           margin-bottom: 1rem;
//         }

//         .card-title {
//           font-size: 1.5rem;
//           font-weight: 700;
//           color: #1e293b;
//           margin-bottom: 0.75rem;
//         }

//         .badges {
//           display: flex;
//           gap: 0.5rem;
//           flex-wrap: wrap;
//         }

//         .badge {
//           padding: 0.25rem 0.75rem;
//           border-radius: 9999px;
//           font-size: 0.75rem;
//           font-weight: 600;
//           text-transform: uppercase;
//         }

//         .badge.school {
//           background: #dbeafe;
//           color: #1e40af;
//         }

//         .badge.class {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .badge.priority-high {
//           background: #fee2e2;
//           color: #991b1b;
//         }

//         .badge.priority-normal {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .badge.priority-low {
//           background: #e0e7ff;
//           color: #3730a3;
//         }

//         .badge.published {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .badge.draft {
//           background: #f1f5f9;
//           color: #475569;
//         }

//         .card-message {
//           color: #475569;
//           line-height: 1.6;
//           margin-bottom: 1rem;
//         }

//         .card-meta {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 1rem;
//           padding: 1rem 0;
//           border-top: 1px solid #e2e8f0;
//           border-bottom: 1px solid #e2e8f0;
//           margin-bottom: 1rem;
//           font-size: 0.875rem;
//           color: #64748b;
//         }

//         .card-actions {
//           display: flex;
//           gap: 0.5rem;
//           flex-wrap: wrap;
//         }

//         .action-btn {
//           padding: 0.5rem 1rem;
//           border: none;
//           border-radius: 0.5rem;
//           font-weight: 500;
//           cursor: pointer;
//           transition: all 0.2s;
//           font-size: 0.875rem;
//           flex: 1;
//         }

//         .action-btn.view {
//           background: #dbeafe;
//           color: #1e40af;
//         }

//         .action-btn.view:hover {
//           background: #2563eb;
//           color: white;
//         }

//         .action-btn.delete {
//           background: #fee2e2;
//           color: #991b1b;
//         }

//         .action-btn.delete:hover {
//           background: #dc2626;
//           color: white;
//         }

//         @media (max-width: 768px) {
//         .page-container {
//           padding-top: 50px;
//         }
//           .header-content {
//             flex-direction: column;
//             align-items: flex-start;
//           }

//           .header-actions {
//             width: 100%;
//           }

//           .btn-create, .btn-refresh {
//             flex: 1;
//           }
//         }
//       `}</style>
//     </div></>
//   );
// }

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    deleteAnnouncement,
    listAnnouncements,
} from "../../../features/announcements/api/announcements.api";
import Navbar from '../../../student/components/Navbar';

function getId(a) {
  return a?.announcementId || a?._id;
}

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.announcements-section {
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
  margin-bottom: 2.5rem; 
  animation: fadeInUp 0.6s ease-out; 
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

@keyframes fadeInUp { 
  from {opacity:0; transform:translateY(20px);} 
  to {opacity:1; transform:translateY(0);} 
}

.welcome-title-container {
  flex: 1;
}

.welcome-title {
  margin: 0 0 8px; 
  font-size: 2.5rem; 
  font-weight: 900; 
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
  font-size: 1.125rem; 
  font-weight: 500; 
  line-height: 1.6; 
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-create {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
}

.btn-create:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.btn-refresh {
  background: white;
  color: #3b82f6;
  border: 2px solid #3b82f6;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
}

.btn-refresh:hover {
  background: #3b82f6;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* Notification */
.notification {
  margin-bottom: 1.5rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  font-weight: 500;
  animation: slideIn 0.3s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.notification.success {
  background: linear-gradient(135deg, #dcfce7 0%, #d1fae5 100%);
  color: #166534;
  border: 2px solid #86efac;
}

.notification.error {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
  border: 2px solid #fca5a5;
}

@keyframes slideIn {
  from { transform: translateY(-1rem); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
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
  background: white;
  border-radius: 20px;
  border: 2px solid #e1e8f7;
  box-shadow: 0 6px 20px rgba(0,0,0,0.06);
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
  to { transform: rotate(360deg);} 
}

/* Empty State */
.empty-state { 
  text-align: center; 
  padding: 3rem 2rem; 
  border: 2px dashed #cbd5e1; 
  color: #627d98; 
  font-size: 1.1rem; 
  font-weight: 500; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 1rem; 
  background: white; 
  border-radius: 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  filter: grayscale(0.3);
}

.empty-state h3 {
  font-size: 1.5rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.empty-state p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
}

/* Announcements Grid */
.announcements-grid {
  display: grid;
  gap: 1.5rem;
}

/* Card */
.announcement-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.announcement-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.12);
  border-color: #3b82f6;
}

.announcement-card::before {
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

.announcement-card:hover::before {
  transform: scaleX(1);
}

@keyframes gradient {
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

.card-top {
  margin-bottom: 1rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.75rem;
  line-height: 1.3;
}

.badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.badge {
  padding: 0.35rem 0.85rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  transition: all 0.2s ease;
}

.badge:hover {
  transform: scale(1.05);
}

.badge.school {
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  color: #1e40af;
}

.badge.class {
  background: linear-gradient(135deg, #dcfce7, #bbf7d0);
  color: #166534;
}

.badge.priority-high {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  color: #991b1b;
}

.badge.priority-normal {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #92400e;
}

.badge.priority-low {
  background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
  color: #3730a3;
}

.badge.published {
  background: linear-gradient(135deg, #dcfce7, #bbf7d0);
  color: #166534;
}

.badge.draft {
  background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  color: #475569;
}

.card-message {
  color: #475569;
  line-height: 1.6;
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1rem 0;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 1rem;
  font-size: 0.875rem;
  color: #64748b;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.action-btn {
  padding: 0.65rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.875rem;
  flex: 1;
  min-width: 120px;
}

.action-btn.view {
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  color: #1e40af;
  border: 1px solid #93c5fd;
}

.action-btn.view:hover {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.action-btn.delete {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.action-btn.delete:hover {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

/* Responsive */
@media (max-width: 1024px) {
  .announcements-section {
    padding: 1.5rem 2rem 2.5rem;
  }
}

@media (max-width: 768px) {
  .announcements-section {
    padding: 1.5rem;
  }
  
  .welcome-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .welcome-title {
    font-size: 2rem;
  }
  
  .welcome-subtitle {
    font-size: 1rem;
  }
  
  .header-actions {
    width: 100%;
  }
  
  .btn-create,
  .btn-refresh {
    flex: 1;
  }
  
  .card-title {
    font-size: 1.25rem;
  }
  
  .action-btn {
    min-width: 100px;
  }
}

@media (max-width: 480px) {
  .announcements-section {
    padding: 1rem;
  }
  
  .welcome-title {
    font-size: 1.75rem;
  }
  
  .announcement-card {
    padding: 1rem;
  }
  
  .card-title {
    font-size: 1.125rem;
  }
  
  .card-actions {
    flex-direction: column;
  }
  
  .action-btn {
    width: 100%;
  }
}

/* Scrollbar */
.announcements-section::-webkit-scrollbar { 
  width: 10px; 
}

.announcements-section::-webkit-scrollbar-track { 
  background: #f1f5f9; 
  border-radius: 10px; 
}

.announcements-section::-webkit-scrollbar-thumb { 
  background: linear-gradient(135deg, #3b82f6, #2563eb); 
  border-radius: 10px; 
  transition: background 0.3s ease; 
}

.announcements-section::-webkit-scrollbar-thumb:hover { 
  background: linear-gradient(135deg, #2563eb, #1e40af); 
}
`;

export default function TeacherAnnouncements() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  async function load() {
    setLoading(true);
    try {
      // Fetch all announcements (teacher + admin)
      const data = await listAnnouncements({ limit: 100, skip: 0 });
      const arr = Array.isArray(data) ? data : data?.items || data?.data || [];
      setItems(arr);
    } catch (e) {
      showNotification(e?.message || "Failed to load announcements", "error");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(a) {
    const id = getId(a);
    if (!id) return;
    if (!window.confirm("Delete this announcement?")) return;

    try {
      await deleteAnnouncement(id);
      showNotification("✅ Announcement deleted successfully", "success");
      await load();
    } catch (e) {
      showNotification(e?.message || "❌ Delete failed", "error");
    }
  }

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <Navbar />
      <div className="announcements-section">
        {/* Welcome Section with Actions */}
        <div className="welcome-section">
          <div className="welcome-title-container">
            <h1 className="welcome-title">📢 Announcements</h1>
            <p className="welcome-subtitle">Manage and view all your announcements</p>
          </div>
          <div className="header-actions">
            <button onClick={() => navigate("/teacher/announcements/create")} className="btn-create">
              ✏️ Create New
            </button>
            <button onClick={load} className="btn-refresh">
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`notification ${notification.type}`}>
            {notification.message}
          </div>
        )}

        {/* Main Content - Teacher & Admin Announcements */}
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading announcements...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No Announcements Yet</h3>
            <p>Create your first announcement to get started</p>
            <button
              onClick={() => navigate("/teacher/announcements/create")}
              className="btn-primary"
            >
              ✏️ Create Announcement
            </button>
          </div>
        ) : (
          <>
            <div className="announcements-grid">
            {items.map((a) => {
              const id = getId(a);
              const createdByRole = String(a?.createdByRole || "").toLowerCase();
              const isAdminAnnouncement = createdByRole === "admin" || createdByRole === "administrator";
              return (
                <div key={id} className="announcement-card">
                  <div className="card-top">
                    <h3 className="card-title">{a?.title || "(No title)"}</h3>
                    <div className="badges">
                      <span className={`badge ${a?.targetType || 'class'}`}>
                        {a?.targetType === 'school' ? '🏫 School' : `🎓 ${a?.targetClass || 'Class'}`}
                      </span>
                      <span className={`badge priority-${a?.priority || 'normal'}`}>
                        {a?.priority === 'high' ? '🔴' : a?.priority === 'normal' ? '🟡' : '🟢'}
                      </span>
                      <span className={`badge ${a?.isPublished ? 'published' : 'draft'}`}>
                        {a?.isPublished ? '✅ Published' : '📝 Draft'}
                      </span>
                    </div>
                  </div>

                  <p className="card-message">{a?.message || ""}</p>

                  <div className="card-meta">
                    <small>📅 Target: {a?.targetType || "-"}</small>
                    {a?.targetClass && <small>🎓 Class: {a.targetClass}</small>}
                    {a?.createdAt && (
                      <small>⏰ {new Date(a.createdAt).toLocaleDateString()}</small>
                    )}
                  </div>

                  <div className="card-actions">
                    <button
                      onClick={() => navigate(`/teacher/announcements/${id}`)}
                      className="action-btn view"
                    >
                      View Details
                    </button>
                    {!isAdminAnnouncement && (
                      <button
                        onClick={() => onDelete(a)}
                        className="action-btn delete"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
          </>
        )}
      </div>
    </>
  );
}