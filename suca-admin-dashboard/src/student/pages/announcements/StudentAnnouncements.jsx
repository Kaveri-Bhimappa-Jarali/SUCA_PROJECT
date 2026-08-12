// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { listAnnouncements } from "../../../features/announcements/api/announcements.api";
// import Navbar from '../../../student/components/Navbar';

// export default function StudentAnnouncementView() {
//   const navigate = useNavigate();
//   const [announcements, setAnnouncements] = useState([]);
//   const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [notification, setNotification] = useState(null);
//   const [filter, setFilter] = useState('all'); // all, unread, school, class

//   const showNotification = (message, type = "success") => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 5000);
//   };

//   const load = async () => {
//     setLoading(true);
//     try {
//       // Fetch announcements - backend should return only published ones for students
//       const res = await listAnnouncements({ limit: 100 });
//       const arr = Array.isArray(res) ? res : res?.data || res?.items || [];

//       // Filter to only show published announcements visible to students
//       const studentAnnouncements = arr.filter(a =>
//         a.isPublished &&
//         a.visibleTo?.includes('student')
//       );

//       setAnnouncements(studentAnnouncements);
//       setFilteredAnnouncements(studentAnnouncements);
//     } catch (e) {
//       console.error('Failed to load announcements', e);
//       showNotification(e?.message || 'Failed to load announcements', 'error');
//       setAnnouncements([]);
//       setFilteredAnnouncements([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     load();
//   }, []);

//   // Filter announcements when filter changes
//   useEffect(() => {
//     let filtered = [...announcements];

//     switch (filter) {
//       case 'unread':
//         filtered = filtered.filter(a => !a.isRead);
//         break;
//       case 'school':
//         filtered = filtered.filter(a => a.targetType === 'school');
//         break;
//       case 'class':
//         filtered = filtered.filter(a => a.targetType === 'class');
//         break;
//       default:
//         // 'all' - no filtering
//         break;
//     }

//     setFilteredAnnouncements(filtered);
//   }, [filter, announcements]);

//   const viewAnnouncement = (announcement) => {
//     const id = announcement.announcementId || announcement._id || announcement.id;
//     if (!id) {
//       showNotification('Invalid announcement ID', 'error');
//       return;
//     }
//     navigate(`/student/announcements/${id}`);
//   };

//   const getAnnouncementId = (a) => {
//     return a.announcementId || a._id || a.id;
//   };

//   const unreadCount = announcements.filter(a => !a.isRead).length;

//   return (
//     <><Navbar />
//     <div className="page-container">
//       {/* Header */}
//       <header className="page-header">
//         <div className="header-content">
//           <div className="header-left">
//             <h1 className="page-title">
//               📢 <span className="gradient-text">Announcements</span>
//             </h1>
//             {unreadCount > 0 && (
//               <div className="unread-badge">
//                 {unreadCount} New
//               </div>
//             )}
//           </div>
//           <button onClick={load} className="btn-refresh">
//             🔄 Refresh
//           </button>
//         </div>
//       </header>

//       {/* Notification */}
//       {notification && (
//         <div className={`notification ${notification.type}`}>
//           {notification.message}
//         </div>
//       )}

//       {/* Filters */}
//       <div className="filters-section">
//         <div className="filters-container">
//           <button
//             className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
//             onClick={() => setFilter('all')}
//           >
//             📋 All ({announcements.length})
//           </button>
//           <button
//             className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
//             onClick={() => setFilter('unread')}
//           >
//             🔔 Unread ({unreadCount})
//           </button>
//           <button
//             className={`filter-btn ${filter === 'school' ? 'active' : ''}`}
//             onClick={() => setFilter('school')}
//           >
//             🏫 School ({announcements.filter(a => a.targetType === 'school').length})
//           </button>
//           <button
//             className={`filter-btn ${filter === 'class' ? 'active' : ''}`}
//             onClick={() => setFilter('class')}
//           >
//             🎓 Class ({announcements.filter(a => a.targetType === 'class').length})
//           </button>
//         </div>
//       </div>

//       {/* Main Content */}
//       <main className="main-content">
//         {loading ? (
//           <div className="loading-state">
//             <div className="spinner"></div>
//             <p>Loading announcements...</p>
//           </div>
//         ) : filteredAnnouncements.length === 0 ? (
//           <div className="empty-state">
//             <div className="empty-icon">
//               {filter === 'unread' ? '✅' : '📭'}
//             </div>
//             <h3>{filter === 'unread' ? 'All caught up!' : 'No Announcements'}</h3>
//             <p>
//               {filter === 'unread'
//                 ? 'You have read all announcements'
//                 : 'There are no announcements to display'}
//             </p>
//             {filter !== 'all' && (
//               <button onClick={() => setFilter('all')} className="btn-secondary">
//                 View All Announcements
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="announcements-grid">
//             {filteredAnnouncements.map((a) => {
//               const id = getAnnouncementId(a);
//               const isUnread = !a.isRead;

//               return (
//                 <div
//                   key={id}
//                   className={`announcement-card ${isUnread ? 'unread' : ''}`}
//                   onClick={() => viewAnnouncement(a)}
//                 >
//                   {isUnread && (
//                     <div className="new-indicator">
//                       <span className="new-badge">NEW</span>
//                       <div className="unread-dot"></div>
//                     </div>
//                   )}

//                   <div className="card-top">
//                     <h3 className="card-title">{a.title}</h3>
//                     <div className="badges">
//                       <span className={`badge ${a.targetType}`}>
//                         {a.targetType === 'school' ? '🏫 School' : `🎓 ${a.targetClass || 'Class'}`}
//                       </span>
//                       <span className={`badge priority-${a.priority || 'normal'}`}>
//                         {a.priority === 'high' ? '🔴' : a.priority === 'normal' ? '🟡' : '🟢'}
//                       </span>
//                     </div>
//                   </div>

//                   <p className="card-message">
//                     {a.message?.length > 150
//                       ? `${a.message.substring(0, 150)}...`
//                       : a.message}
//                   </p>

//                   <div className="card-meta">
//                     <small>
//                       👤 By: {a.createdByRole || 'Teacher'}
//                     </small>
//                     {a.publishedAt && (
//                       <small>
//                         📅 {new Date(a.publishedAt).toLocaleDateString()}
//                       </small>
//                     )}
//                   </div>

//                   <div className="card-action">
//                     <button className="btn-view">
//                       👁️ View Details →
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
//           margin-left: 250px;
//           transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
//         }

//         @media (max-width: 1024px) {
//           .page-container {
//             margin-left: 70px;
//           }
//         }

//         @media (max-width: 768px) {
//           .page-container {
//             margin-left: 0;
//             padding-top: 50px;
//           }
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

//         .header-left {
//           display: flex;
//           align-items: center;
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

//         .unread-badge {
//           background: rgba(255, 255, 255, 0.2);
//           color: white;
//           padding: 0.5rem 1rem;
//           border-radius: 9999px;
//           font-size: 0.875rem;
//           font-weight: 600;
//           border: 2px solid rgba(255, 255, 255, 0.3);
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

//         .filters-section {
//           background: white;
//           border-bottom: 2px solid #e2e8f0;
//           box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
//         }

//         .filters-container {
//           max-width: 1400px;
//           margin: 0 auto;
//           padding: 1rem 2rem;
//           display: flex;
//           gap: 0.75rem;
//           flex-wrap: wrap;
//         }

//         .filter-btn {
//           padding: 0.75rem 1.5rem;
//           background: white;
//           border: 2px solid #e2e8f0;
//           border-radius: 0.5rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.2s;
//           color: #64748b;
//         }

//         .filter-btn:hover {
//           border-color: #2563eb;
//           color: #2563eb;
//         }

//         .filter-btn.active {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           border-color: transparent;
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

//         .btn-secondary {
//           background: white;
//           color: #2563eb;
//           padding: 0.75rem 1.5rem;
//           border: 2px solid #2563eb;
//           border-radius: 0.5rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.2s;
//         }

//         .btn-secondary:hover {
//           background: #2563eb;
//           color: white;
//         }

//         .announcements-grid {
//           display: grid;
//           gap: 1.5rem;
//         }

//         .announcement-card {
//           position: relative;
//           background: linear-gradient(135deg, #f8fafc, white);
//           border: 2px solid #e2e8f0;
//           border-radius: 1rem;
//           padding: 1.5rem;
//           cursor: pointer;
//           transition: all 0.3s;
//         }

//         .announcement-card:hover {
//           box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
//           transform: translateY(-2px);
//           border-color: #2563eb;
//         }

//         .announcement-card.unread {
//           background: linear-gradient(135deg, #eff6ff, white);
//           border-color: #3b82f6;
//           border-width: 2px;
//         }

//         .new-indicator {
//           position: absolute;
//           top: 1rem;
//           right: 1rem;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }

//         .new-badge {
//           background: #2563eb;
//           color: white;
//           padding: 0.25rem 0.75rem;
//           border-radius: 9999px;
//           font-size: 0.75rem;
//           font-weight: 700;
//           animation: pulse 2s ease-in-out infinite;
//         }

//         @keyframes pulse {
//           0%, 100% { opacity: 1; }
//           50% { opacity: 0.7; }
//         }

//         .unread-dot {
//           width: 0.75rem;
//           height: 0.75rem;
//           background: #ef4444;
//           border-radius: 50%;
//           animation: ping 1.5s ease-in-out infinite;
//         }

//         @keyframes ping {
//           0% {
//             transform: scale(1);
//             opacity: 1;
//           }
//           75%, 100% {
//             transform: scale(1.5);
//             opacity: 0;
//           }
//         }

//         .card-top {
//           margin-bottom: 1rem;
//           padding-right: 5rem;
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

//         .card-message {
//           color: #475569;
//           line-height: 1.6;
//           margin-bottom: 1rem;
//           font-size: 1rem;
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

//         .card-action {
//           display: flex;
//           justify-content: flex-end;
//         }

//         .btn-view {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           padding: 0.75rem 1.5rem;
//           border: none;
//           border-radius: 0.5rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.3s;
//         }

//         .btn-view:hover {
//           transform: translateX(4px);
//           box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
//         }

//         @media (max-width: 768px) {
//           .header-content {
//             flex-direction: column;
//             align-items: flex-start;
//           }

//           .filters-container {
//             overflow-x: auto;
//             -webkit-overflow-scrolling: touch;
//           }

//           .filter-btn {
//             white-space: nowrap;
//           }

//           .card-top {
//             padding-right: 0;
//           }

//           .new-indicator {
//             position: static;
//             justify-content: flex-end;
//             margin-bottom: 1rem;
//           }
//         }
//       `}</style>
//     </div></>
//   );
// }

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listAnnouncements } from "../../../features/announcements/api/announcements.api";
import Navbar from '../../../student/components/Navbar';

function getId(a) {
  return a?.announcementId || a?._id || a?.id;
}

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.announcements-section {
  padding: 2rem 2.5rem 3rem;
  margin-left: 300px;
  width: calc(100% - 300px);
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
  transition: margin-left 0.3s ease, width 0.3s ease;
}

/* Welcome Section */
.welcome-section { 
  margin-bottom: 2.5rem; 
  animation: fadeInUp 0.6s ease-out; 
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1.5rem;
}

@keyframes fadeInUp { 
  from {opacity:0; transform:translateY(20px);} 
  to {opacity:1; transform:translateY(0);} 
}

.welcome-title-container {
  flex: 1;
  min-width: 300px;
}

.welcome-title {
  margin: 0 0 12px; 
  font-size: 2.5rem; 
  font-weight: 900; 
  letter-spacing: -0.025em; 
  color: #102a43;
  background: linear-gradient(135deg, #102a43, #3b82f6);
  background-clip: text; 
  -webkit-background-clip: text; 
  -webkit-text-fill-color: transparent;
  line-height: 1.2;
}

.welcome-subtitle { 
  margin: 0; 
  color: #627d98; 
  font-size: 1.125rem; 
  font-weight: 500; 
  line-height: 1.6;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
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

.unread-badge {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.85; }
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

/* Filters Section */
.filters-wrapper {
  margin-bottom: 2rem;
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
}

.filters-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filters-container {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 0.65rem 1.25rem;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #64748b;
  font-size: 0.875rem;
}

.filter-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
}

.filter-btn.active {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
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

.btn-secondary {
  background: white;
  color: #3b82f6;
  padding: 0.75rem 1.5rem;
  border: 2px solid #3b82f6;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
}

.btn-secondary:hover {
  background: #3b82f6;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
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
  cursor: pointer;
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

.announcement-card.unread {
  border-color: #3b82f6;
  border-width: 2px;
  background: linear-gradient(135deg, #eff6ff, white);
}

.announcement-card.unread::before {
  transform: scaleX(1);
}

@keyframes gradient {
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

.new-indicator {
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 10;
}

.new-badge {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  padding: 0.35rem 0.85rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

.unread-dot {
  width: 0.6rem;
  height: 0.6rem;
  background: #ef4444;
  border-radius: 50%;
  animation: ping 1.5s ease-in-out infinite;
}

@keyframes ping {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  75%, 100% {
    transform: scale(1.8);
    opacity: 0;
  }
}

.card-top {
  margin-bottom: 1rem;
  padding-right: 5rem;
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
  justify-content: flex-end;
}

.action-btn {
  padding: 0.65rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.875rem;
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  color: #1e40af;
  border: 1px solid #93c5fd;
}

.action-btn:hover {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* Responsive */
@media (max-width: 1024px) {
  .announcements-section {
    margin-left: 80px;
    width: calc(100% - 80px);
    padding: 1.5rem 2rem 2.5rem;
  }
}

@media (max-width: 768px) {
  .announcements-section {
    margin-left: 0;
    width: 100%;
    padding: 1.5rem;
    padding-top: 80px;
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
  
  .btn-refresh {
    width: 100%;
    justify-content: center;
  }
  
  .card-title {
    font-size: 1.25rem;
  }
  
  .card-top {
    padding-right: 0;
  }
  
  .new-indicator {
    position: static;
    justify-content: flex-end;
    margin-bottom: 1rem;
  }
  
  .filters-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  .filter-btn {
    white-space: nowrap;
    flex-shrink: 0;
  }
}

@media (max-width: 480px) {
  .announcements-section {
    padding: 1rem;
    padding-top: 70px;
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

export default function StudentAnnouncementView() {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [filter, setFilter] = useState('all'); // all, unread, school, class

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const load = async () => {
    setLoading(true);
    try {
      // Fetch announcements - backend should return only published ones for students
      const res = await listAnnouncements({ limit: 100 });
      const arr = Array.isArray(res) ? res : res?.data || res?.items || [];

      // Filter to only show published announcements visible to students (includes both teacher and admin)
      const studentAnnouncements = arr.filter(a =>
        a.isPublished &&
        a.visibleTo?.includes('student')
      );

      setAnnouncements(studentAnnouncements);
      setFilteredAnnouncements(studentAnnouncements);
    } catch (e) {
      console.error('Failed to load announcements', e);
      showNotification(e?.message || 'Failed to load announcements', 'error');
      setAnnouncements([]);
      setFilteredAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    load();
  }, []);

  // Filter announcements when filter changes
  useEffect(() => {
    let filtered = [...announcements];

    switch (filter) {
      case 'unread':
        filtered = filtered.filter(a => !a.isRead);
        break;
      case 'school':
        filtered = filtered.filter(a => a.targetType === 'school');
        break;
      case 'class':
        filtered = filtered.filter(a => a.targetType === 'class');
        break;
      default:
        // 'all' - no filtering
        break;
    }

    setFilteredAnnouncements(filtered);
  }, [filter, announcements]);

  const viewAnnouncement = (announcement) => {
    const id = getId(announcement);
    if (!id) {
      showNotification('Invalid announcement ID', 'error');
      return;
    }
    navigate(`/student/announcements/${id}`);
  };

  const unreadCount = announcements.filter(a => !a.isRead).length;

  return (
    <>
      <Navbar />
      <div className="announcements-section">
        {/* Welcome Section with Actions */}
        <div className="welcome-section">
          <div className="welcome-title-container">
            <h1 className="welcome-title">📢 Announcements</h1>
            <div className="welcome-subtitle">
              <span>Stay updated with school and class announcements</span>
              {unreadCount > 0 && (
                <span className="unread-badge">
                  {unreadCount} New
                </span>
              )}
            </div>
          </div>
          <div className="header-actions">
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

        {/* Filters */}
        <div className="filters-wrapper">
          <h2 className="filters-title">
            🔍 Filter Announcements
          </h2>
          <div className="filters-container">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              📋 All ({announcements.length})
            </button>
            <button
              className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              🔔 Unread ({unreadCount})
            </button>
            <button
              className={`filter-btn ${filter === 'school' ? 'active' : ''}`}
              onClick={() => setFilter('school')}
            >
              🏫 School ({announcements.filter(a => a.targetType === 'school').length})
            </button>
            <button
              className={`filter-btn ${filter === 'class' ? 'active' : ''}`}
              onClick={() => setFilter('class')}
            >
              🎓 Class ({announcements.filter(a => a.targetType === 'class').length})
            </button>
          </div>
        </div>

        {/* Main Content */}
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading announcements...</p>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {filter === 'unread' ? '✅' : '📭'}
            </div>
            <h3>{filter === 'unread' ? 'All caught up!' : 'No Announcements'}</h3>
            <p>
              {filter === 'unread'
                ? 'You have read all announcements'
                : 'There are no announcements to display'}
            </p>
            {filter !== 'all' && (
              <button onClick={() => setFilter('all')} className="btn-secondary">
                View All Announcements
              </button>
            )}
          </div>
        ) : (
          <div className="announcements-grid">
            {filteredAnnouncements.map((a) => {
              const id = getId(a);
              const isUnread = !a.isRead;

              return (
                <div
                  key={id}
                  className={`announcement-card ${isUnread ? 'unread' : ''}`}
                  onClick={() => viewAnnouncement(a)}
                >
                  {isUnread && (
                    <div className="new-indicator">
                      <span className="new-badge">NEW</span>
                      <div className="unread-dot"></div>
                    </div>
                  )}

                  <div className="card-top">
                    <h3 className="card-title">{a.title}</h3>
                    <div className="badges">
                      <span className={`badge ${a.targetType}`}>
                        {a.targetType === 'school' ? '🏫 School' : `🎓 ${a.targetClass || 'Class'}`}
                      </span>
                      <span className={`badge priority-${a.priority || 'normal'}`}>
                        {a.priority === 'high' ? '🔴' : a.priority === 'normal' ? '🟡' : '🟢'}
                      </span>
                    </div>
                  </div>

                  <p className="card-message">
                    {a.message?.length > 150
                      ? `${a.message.substring(0, 150)}...`
                      : a.message}
                  </p>

                  <div className="card-meta">
                    <small>
                      👤 By: {a.createdByRole || 'Teacher'}
                    </small>
                    {a.publishedAt && (
                      <small>
                        📅 {new Date(a.publishedAt).toLocaleDateString()}
                      </small>
                    )}
                  </div>

                  <div className="card-actions">
                    <button className="action-btn">
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}