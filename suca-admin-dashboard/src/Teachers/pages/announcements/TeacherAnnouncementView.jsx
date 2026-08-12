// // import React, { useEffect, useState } from "react";
// // import { useNavigate, useParams } from "react-router-dom";
// // import { getAnnouncement } from "../../../features/announcements/api/announcements.api";
// // import { listAnnouncementReads } from "../../../features/announcements/api/reads.api";
// // import Navbar from "../../../student/components/Navbar";

// // export default function TeacherAnnouncementView() {
// //   const { id } = useParams();
// //   const navigate = useNavigate();

// //   const [item, setItem] = useState(null);
// //   const [loading, setLoading] = useState(true);

// //   // ✅ same as your first code: keep an explicit error string
// //   const [err, setErr] = useState("");

// //   // existing notification system
// //   const [notification, setNotification] = useState(null);

// //   const [reads, setReads] = useState([]);
// //   const [readsLoading, setReadsLoading] = useState(false);
// //   const [readStats, setReadStats] = useState(null);

// //   const showNotification = (message, type = "success") => {
// //     setNotification({ message, type });
// //     setTimeout(() => setNotification(null), 5000);
// //   };

// //   async function load() {
// //     setLoading(true);
// //     setErr(""); // ✅ clear error like first code

// //     try {
// //       const data = await getAnnouncement(id);
// //       setItem(data?.item || data?.data || data);
// //     } catch (e) {
// //       const msg = e?.message || "No announcement found.";
// //       setErr(msg); // ✅ set err like first code
// //       showNotification(msg, "error"); // keep your notification behavior too
// //       setItem(null);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   useEffect(() => {
// //     load();
// //   }, [id]);

// //   // ✅ attachments logic from your first code
// //   const attachments = Array.isArray(item?.attachments) ? item.attachments : [];

// //   useEffect(() => {
// //     async function loadReads() {
// //       if (!item?.announcementId) return;

// //       setReadsLoading(true);
// //       try {
// //         const data = await listAnnouncementReads(item.announcementId, {
// //           limit: 200,
// //           skip: 0,
// //         });

// //         const list = Array.isArray(data) ? data : data?.data || [];
// //         setReads(list);

// //         // Calculate stats
// //         const stats = {
// //           total: list.length,
// //           byRole: list.reduce((acc, read) => {
// //             acc[read.role] = (acc[read.role] || 0) + 1;
// //             return acc;
// //           }, {}),
// //         };
// //         setReadStats(stats);
// //       } catch (e) {
// //         showNotification(e?.message || "Unable to load read receipts", "error");
// //         setReads([]);
// //       } finally {
// //         setReadsLoading(false);
// //       }
// //     }

// //     loadReads();
// //   }, [item?.announcementId]);

// //   return (
// // <>
// // <Navbar />
// // <div className="page-container">

// //         {/* Header */}
// // <header className="page-header">
// // <div className="header-content">
// // <button onClick={() => navigate(-1)} className="back-btn">

// //               ← Back
// // </button>
// // <h1 className="page-title">
// // <span className="gradient-text">Announcement</span> Details
// // </h1>
// // </div>
// // </header>

// //         {/* Notification */}

// //         {notification && (
// // <div className={`notification ${notification.type}`}>

// //             {notification.message}
// // </div>

// //         )}

// //         {/* ✅ show err text like first code */}

// //         {err ? (
// // <div className="notification error" style={{ maxWidth: 1400 }}>

// //             {err}
// // </div>

// //         ) : null}

// //         {/* Main Content */}
// // <main className="main-content">

// //           {loading ? (
// // <div className="loading-state">
// // <div className="spinner"></div>
// // <p>Loading announcement...</p>
// // </div>

// //           ) : item ? (
// // <>

// //               {/* Announcement Card */}
// // <div className="announcement-detail-card">
// // <div className="card-header">
// // <h2 className="announcement-title">{item?.title}</h2>
// // <div className="badges">
// // <span className={`badge ${item?.targetType || "class"}`}>

// //                       {item?.targetType === "school"

// //                         ? "School"

// //                         : `${item?.targetClass || "Class"}`}
// // </span>
// // <span

// //                       className={`badge priority-${item?.priority || "normal"}`}
// // >

// //                       {item?.priority === "high"

// //                         ? "🔴 High"

// //                         : item?.priority === "normal"

// //                         ? "🟡 Normal"

// //                         : "🟢 Low"}
// // </span>
// // <span

// //                       className={`badge ${

// //                         item?.isPublished ? "published" : "draft"

// //                       }`}
// // >

// //                       {item?.isPublished ? "✅ Published" : "📝 Draft"}
// // </span>
// // </div>
// // </div>

// //                 <div className="card-body">
// // <div className="message-section">
// // <h3>📝 Message</h3>
// // <p className="message-text">{item?.message}</p>
// // </div>

// //                   {/* ✅ Attachments section added (from your first code) */}
// // <div className="attachments-section">
// // <h3>📎 Attachments</h3>

// //                     {attachments.length === 0 ? (
// // <p className="attachments-empty">No attachments.</p>

// //                     ) : (
// // <ul className="attachments-list">

// //                         {attachments.map((a, idx) => {

// //                           const name = a?.name || `Attachment ${idx + 1}`;

// //                           const url = a?.url || "";

// //                           return (
// // <li key={idx} className="attachments-item">

// //                               {url ? (
// // <a

// //                                   href={url}

// //                                   target="_blank"

// //                                   rel="noreferrer"

// //                                   className="attachment-link"
// // >

// //                                   {name}
// // </a>

// //                               ) : (
// // <span>📎 {name}</span>

// //                               )}
// // </li>

// //                           );

// //                         })}
// // </ul>

// //                     )}
// // </div>

// //                   <div className="info-grid">
// // <div className="info-item">
// // <span className="info-label">📋 Announcement ID</span>
// // <span className="info-value">

// //                         {item?.announcementId || "-"}
// // </span>
// // </div>
// // <div className="info-item">
// // <span className="info-label">🎯 Target Type</span>
// // <span className="info-value">

// //                         {item?.targetType || "-"}
// // </span>
// // </div>

// //                     {item?.targetClass && (
// // <div className="info-item">
// // <span className="info-label">🎓 Target Class</span>
// // <span className="info-value">{item.targetClass}</span>
// // </div>

// //                     )}
// // <div className="info-item">
// // <span className="info-label">👤 Created By</span>
// // <span className="info-value">

// //                         {item?.createdByRole || "-"} (

// //                         {item?.createdByUserId || "-"})
// // </span>
// // </div>

// //                     {item?.createdAt && (
// // <div className="info-item">
// // <span className="info-label">📅 Created At</span>
// // <span className="info-value">

// //                           {new Date(item.createdAt).toLocaleString()}
// // </span>
// // </div>

// //                     )}

// //                     {item?.publishedAt && (
// // <div className="info-item">
// // <span className="info-label">📅 Published At</span>
// // <span className="info-value">

// //                           {new Date(item.publishedAt).toLocaleString()}
// // </span>
// // </div>

// //                     )}
// // </div>
// // </div>
// // </div>

// //               {/* Read Receipts Section */}
// // <div className="reads-section">
// // <div className="section-header">
// // <h2 className="section-title">👁️ Read Receipts</h2>
// // </div>

// //                 {readsLoading ? (
// // <div className="loading-state-small">
// // <div className="spinner-small"></div>
// // <p>Loading read receipts...</p>
// // </div>

// //                 ) : (
// // <>

// //                     {/* Stats Cards */}

// //                     {readStats && (
// // <div className="stats-grid">
// // <div className="stat-card">
// // <div className="stat-value">{readStats.total}</div>
// // <div className="stat-label">Total Reads</div>
// // </div>

// //                         {Object.entries(readStats.byRole).map(

// //                           ([role, count]) => (
// // <div key={role} className="stat-card">
// // <div className="stat-value">{count}</div>
// // <div className="stat-label">{role}s</div>
// // </div>

// //                           )

// //                         )}
// // </div>

// //                     )}

// //                     {/* Reads Table */}

// //                     {reads.length === 0 ? (
// // <div className="empty-reads">
// // <div className="empty-icon">📭</div>
// // <p>No one has read this announcement yet</p>
// // </div>

// //                     ) : (
// // <div className="table-container">
// // <table className="reads-table">
// // <thead>
// // <tr>
// // <th>User ID</th>
// // <th>Role</th>
// // <th>Read At</th>
// // <th>Device</th>
// // </tr>
// // </thead>
// // <tbody>

// //                             {reads.map((r) => (
// // <tr

// //                                 key={r._id || `${r.userId}-${r.announcementId}`}
// // >
// // <td>{r.userId}</td>
// // <td>
// // <span className={`badge ${r.role}`}>

// //                                     {r.role}
// // </span>
// // </td>
// // <td>
// //   {r.readAt ? new Date(r.readAt).toLocaleString('en-US', {
// //     year: 'numeric',
// //     month: 'short',
// //     day: 'numeric',
// //     hour: '2-digit',
// //     minute: '2-digit',
// //     second: '2-digit',
// //     hour12: true
// //   }) : "-"}
// // </td>
// // <td>{r.deviceInfo?.platform || "N/A"}</td>
// // </tr>

// //                             ))}
// // </tbody>
// // </table>
// // </div>

// //                     )}
// // </>

// //                 )}
// // </div>
// // </>

// //           ) : (
// // <div className="empty-state">
// // <div className="empty-icon">❌</div>
// // <h3>Announcement Not Found</h3>
// // <p>

// //                 The announcement you're looking for doesn't exist or has been

// //                 deleted.
// // </p>
// // <button onClick={() => navigate(-1)} className="btn-primary">

// //                 ← Go Back
// // </button>
// // </div>

// //           )}
// // </main>

// //  <style jsx>{`
// //           * {
// //             margin: 0;
// //             padding: 0;
// //             box-sizing: border-box;
// //           }

// //           .page-container {
// //             min-height: 100vh;
// //             padding-top: 25px; /* to avoid overlap with navbar */
// //             background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
// //             font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
// //           }

// //           .page-header {
// //             background: linear-gradient(135deg, #2563eb, #7c3aed);
// //             color: white;
// //             padding: 1.5rem 2rem;
// //             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
// //           }

// //           .header-content {
// //             max-width: 1400px;
// //             margin: 0 auto;
// //             display: flex;
// //             align-items: center;
// //             gap: 1rem;
// //           }

// //           .back-btn {
// //             background: rgba(255, 255, 255, 0.2);
// //             color: white;
// //             border: 2px solid rgba(255, 255, 255, 0.3);
// //             padding: 0.5rem 1rem;
// //             border-radius: 0.5rem;
// //             font-weight: 600;
// //             cursor: pointer;
// //             transition: all 0.2s;
// //           }

// //           .back-btn:hover {
// //             background: rgba(255, 255, 255, 0.3);
// //           }

// //           .page-title {
// //             font-size: 1.75rem;
// //             font-weight: 700;
// //           }

// //           .gradient-text {
// //             background: linear-gradient(135deg, #fff, #dbeafe);
// //             background-clip: text;
// //             -webkit-background-clip: text;
// //             -webkit-text-fill-color: transparent;
// //           }

// //           .notification {
// //             max-width: 1400px;
// //             margin: 1rem auto;
// //             padding: 1rem 2rem;
// //             border-radius: 0.75rem;
// //             font-weight: 500;
// //             animation: slideIn 0.3s ease;
// //           }

// //           .notification.success {
// //             background: #dcfce7;
// //             color: #166534;
// //             border: 2px solid #86efac;
// //           }

// //           .notification.error {
// //             background: #fee2e2;
// //             color: #991b1b;
// //             border: 2px solid #fca5a5;
// //           }

// //           @keyframes slideIn {
// //             from {
// //               transform: translateY(-1rem);
// //               opacity: 0;
// //             }
// //             to {
// //               transform: translateY(0);
// //               opacity: 1;
// //             }
// //           }

// //           .main-content {
// //             max-width: 1400px;
// //             margin: 2rem auto;
// //             padding: 0 2rem 2rem;
// //           }

// //           .loading-state {

// //             text-align: center;

// //             padding: 4rem 2rem;

// //             background: white;

// //             border-radius: 1rem;

// //             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

// //           }

// //           .spinner {

// //             width: 3rem;

// //             height: 3rem;

// //             border: 4px solid #e2e8f0;

// //             border-top-color: #2563eb;

// //             border-radius: 50%;

// //             animation: spin 1s linear infinite;

// //             margin: 0 auto 1rem;

// //           }

// //           @keyframes spin {

// //             to {

// //               transform: rotate(360deg);

// //             }

// //           }

// //           .loading-state p {

// //             color: #64748b;

// //             font-size: 1.125rem;

// //           }

// //           .loading-state-small {

// //             text-align: center;

// //             padding: 2rem;

// //           }

// //           .spinner-small {

// //             width: 2rem;

// //             height: 2rem;

// //             border: 3px solid #e2e8f0;

// //             border-top-color: #2563eb;

// //             border-radius: 50%;

// //             animation: spin 1s linear infinite;

// //             margin: 0 auto 0.5rem;

// //           }

// //           .announcement-detail-card {

// //             background: white;

// //             border-radius: 1rem;

// //             padding: 2rem;

// //             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

// //             margin-bottom: 2rem;

// //           }

// //           .card-header {

// //             margin-bottom: 2rem;

// //           }

// //           .announcement-title {

// //             font-size: 2rem;

// //             font-weight: 700;

// //             color: #1e293b;

// //             margin-bottom: 1rem;

// //           }

// //           .badges {

// //             display: flex;

// //             gap: 0.5rem;

// //             flex-wrap: wrap;

// //           }

// //           .badge {

// //             padding: 0.25rem 0.75rem;

// //             border-radius: 9999px;

// //             font-size: 0.75rem;

// //             font-weight: 600;

// //             text-transform: uppercase;

// //           }

// //           .badge.school {

// //             background: #dbeafe;

// //             color: #1e40af;

// //           }

// //           .badge.class {

// //             background: #dcfce7;

// //             color: #166534;

// //           }

// //           .badge.priority-high {

// //             background: #fee2e2;

// //             color: #991b1b;

// //           }

// //           .badge.priority-normal {

// //             background: #fef3c7;

// //             color: #92400e;

// //           }

// //           .badge.priority-low {

// //             background: #e0e7ff;

// //             color: #3730a3;

// //           }

// //           .badge.published {

// //             background: #dcfce7;

// //             color: #166534;

// //           }

// //           .badge.draft {

// //             background: #f1f5f9;

// //             color: #475569;

// //           }

// //           .badge.student {

// //             background: #dbeafe;

// //             color: #1e40af;

// //           }

// //           .badge.parent {

// //             background: #fce7f3;

// //             color: #9f1239;

// //           }

// //           .badge.teacher {

// //             background: #dcfce7;

// //             color: #166534;

// //           }

// //           .badge.admin {

// //             background: #fef3c7;

// //             color: #92400e;

// //           }

// //           .card-body {

// //             display: flex;

// //             flex-direction: column;

// //             gap: 2rem;

// //           }

// //           .message-section h3 {

// //             font-size: 1.125rem;

// //             font-weight: 600;

// //             color: #334155;

// //             margin-bottom: 0.75rem;

// //           }

// //           .message-text {

// //             color: #475569;

// //             line-height: 1.7;

// //             font-size: 1.125rem;

// //           }

// //           /* ✅ Attachments styling */

// //           .attachments-section h3 {

// //             font-size: 1.125rem;

// //             font-weight: 600;

// //             color: #334155;

// //             margin-bottom: 0.75rem;

// //           }

// //           .attachments-empty {

// //             opacity: 0.7;

// //             color: #475569;

// //           }

// //           .attachments-list {

// //             padding-left: 1.25rem;

// //             margin: 0;

// //           }

// //           .attachments-item {

// //             margin-bottom: 0.5rem;

// //           }

// //           .attachment-link {

// //             color: #2563eb;

// //             text-decoration: none;

// //             font-weight: 600;

// //           }

// //           .attachment-link:hover {

// //             text-decoration: underline;

// //           }

// //           .info-grid {

// //             display: grid;

// //             grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));

// //             gap: 1rem;

// //             padding: 1.5rem;

// //             background: #f8fafc;

// //             border-radius: 0.75rem;

// //           }

// //           .info-item {

// //             display: flex;

// //             flex-direction: column;

// //             gap: 0.25rem;

// //           }

// //           .info-label {

// //             font-size: 0.875rem;

// //             font-weight: 600;

// //             color: #64748b;

// //           }

// //           .info-value {

// //             font-size: 1rem;

// //             color: #1e293b;

// //           }

// //           .reads-section {

// //             background: white;

// //             border-radius: 1rem;

// //             padding: 2rem;

// //             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

// //           }

// //           .section-header {

// //             margin-bottom: 1.5rem;

// //           }

// //           .section-title {

// //             font-size: 1.5rem;

// //             font-weight: 700;

// //             color: #1e293b;

// //           }

// //           .stats-grid {

// //             display: grid;

// //             grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));

// //             gap: 1rem;

// //             margin-bottom: 2rem;

// //           }

// //           .stat-card {

// //             background: linear-gradient(135deg, #2563eb, #7c3aed);

// //             color: white;

// //             padding: 1.5rem;

// //             border-radius: 0.75rem;

// //             text-align: center;

// //           }

// //           .stat-value {

// //             font-size: 2.5rem;

// //             font-weight: 700;

// //             margin-bottom: 0.25rem;

// //           }

// //           .stat-label {

// //             font-size: 0.875rem;

// //             text-transform: uppercase;

// //             opacity: 0.9;

// //           }

// //           .empty-reads {

// //             text-align: center;

// //             padding: 3rem 2rem;

// //           }

// //           .empty-icon {

// //             font-size: 3rem;

// //             margin-bottom: 1rem;

// //           }

// //           .empty-reads p {

// //             color: #64748b;

// //             font-size: 1.125rem;

// //           }

// //           .table-container {

// //             border-radius: 0.75rem;

// //             border: 2px solid #e2e8f0;

// //             overflow: hidden;

// //           }

// //           .reads-table {

// //             width: 100%;

// //             border-collapse: collapse;

// //           }

// //           .reads-table thead {

// //             background: #f8fafc;

// //           }

// //           .reads-table th {

// //             padding: 1rem;

// //             text-align: left;

// //             font-weight: 600;

// //             color: #1e293b;

// //             border-bottom: 2px solid #e2e8f0;

// //           }

// //           .reads-table td {

// //             padding: 1rem;

// //             border-bottom: 1px solid #e2e8f0;

// //             color: #475569;

// //           }

// //           .reads-table tbody tr:hover {

// //             background: #f8fafc;

// //           }

// //           .empty-state {

// //             text-align: center;

// //             padding: 4rem 2rem;

// //             background: white;

// //             border-radius: 1rem;

// //             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

// //           }

// //           .empty-state h3 {

// //             font-size: 1.5rem;

// //             color: #1e293b;

// //             margin-bottom: 0.5rem;

// //           }

// //           .empty-state p {

// //             color: #64748b;

// //             margin-bottom: 1.5rem;

// //           }

// //           .btn-primary {

// //             background: linear-gradient(135deg, #2563eb, #7c3aed);

// //             color: white;

// //             padding: 0.75rem 1.5rem;

// //             border: none;

// //             border-radius: 0.5rem;

// //             font-weight: 600;

// //             cursor: pointer;

// //             transition: all 0.3s;

// //             box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);

// //           }

// //           .btn-primary:hover {

// //             transform: translateY(-2px);

// //             box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);

// //           }

// //           @media (max-width: 768px) {
// //             .page-container {
// //               padding-top: 50px;
// //             }

// //             .info-grid {
// //               grid-template-columns: 1fr;
// //             }

// //             .stats-grid {

// //               grid-template-columns: 1fr;

// //             }

// //             .reads-table {

// //               font-size: 0.875rem;

// //             }

// //             .reads-table th,

// //             .reads-table td {

// //               padding: 0.5rem;

// //             }

// //           }

// //         `}</style>
// // </div>
// // </>

// //   );

// // }

// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { getAnnouncement } from "../../../features/announcements/api/announcements.api";
// import {
//   listAnnouncementReads,
//   markAnnouncementRead,
// } from "../../../features/announcements/api/reads.api";
// import Navbar from "../../../student/components/Navbar";

// const globalStyles = `
// /* Base Layout */
// * { box-sizing: border-box; margin: 0; padding: 0; }
// html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

// .announcement-view-section {
//   padding: 2rem 2.5rem 3rem;
//   max-width: 1400px;
//   margin: 0 auto;
//   width: 100%;
//   background: white;
//   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//   min-height: calc(100vh - 80px);
// }

// /* Welcome Section */
// .welcome-section {
//   margin-bottom: 2.5rem;
//   animation: fadeInUp 0.6s ease-out;
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   flex-wrap: wrap;
//   gap: 1rem;
// }

// @keyframes fadeInUp {
//   from {opacity:0; transform:translateY(20px);}
//   to {opacity:1; transform:translateY(0);}
// }

// .welcome-title-container {
//   flex: 1;
// }

// .welcome-title {
//   margin: 0 0 8px;
//   font-size: 2.5rem;
//   font-weight: 900;
//   letter-spacing: -0.025em;
//   color: #102a43;
//   background: linear-gradient(135deg, #102a43, #3b82f6);
//   background-clip: text;
//   -webkit-background-clip: text;
//   -webkit-text-fill-color: transparent;
// }

// .welcome-subtitle {
//   margin: 0;
//   color: #627d98;
//   font-size: 1.125rem;
//   font-weight: 500;
//   line-height: 1.6;
// }

// .back-btn {
//   // background: white;
//   // color: #3b82f6;
//   // border: 2px solid #3b82f6;
//   // padding: 0.75rem 1.5rem;
//   // border-radius: 8px;
//   // font-weight: 600;
//   // cursor: pointer;
//   // transition: all 0.3s ease;
//   // display: inline-flex;
//   // align-items: center;
//   // gap: 8px;
//   // font-size: 1rem;

//   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
//   color: white;
//   border: none;
//   padding: 0.75rem 1.5rem;
//   border-radius: 8px;
//   font-weight: 600;
//   cursor: pointer;
//   transition: all 0.3s ease;
//   box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   font-size: 1rem;
// }

// .back-btn:hover {
//   // background: #3b82f6;
//   // color: white;
//   // transform: translateY(-2px);
//   // box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);

//   background: linear-gradient(135deg, #2563eb, #1e40af);
//   transform: translateY(-2px);
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
// }

// /* Notification */
// .notification {
//   margin-bottom: 1.5rem;
//   padding: 1rem 1.5rem;
//   border-radius: 12px;
//   font-weight: 500;
//   animation: slideIn 0.3s ease;
//   box-shadow: 0 2px 8px rgba(0,0,0,0.08);
// }

// .notification.success {
//   background: linear-gradient(135deg, #dcfce7 0%, #d1fae5 100%);
//   color: #166534;
//   border: 2px solid #86efac;
// }

// .notification.error {
//   background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
//   color: #991b1b;
//   border: 2px solid #fca5a5;
// }

// @keyframes slideIn {
//   from { transform: translateY(-1rem); opacity: 0; }
//   to { transform: translateY(0); opacity: 1; }
// }

// /* Loading State */
// .loading-container {
//   padding: 3rem 2rem;
//   text-align: center;
//   color: #627d98;
//   font-size: 1.1rem;
//   font-weight: 500;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   gap: 1rem;
//   background: white;
//   border-radius: 20px;
//   border: 2px solid #e1e8f7;
//   box-shadow: 0 6px 20px rgba(0,0,0,0.06);
// }

// .loading-spinner {
//   width: 50px;
//   height: 50px;
//   border: 4px solid #e1e8f7;
//   border-top: 4px solid #3b82f6;
//   border-radius: 50%;
//   animation: spin 1s linear infinite;
// }

// @keyframes spin {
//   to { transform: rotate(360deg);}
// }

// .loading-container-small {
//   padding: 2rem;
//   text-align: center;
//   color: #627d98;
// }

// .loading-spinner-small {
//   width: 40px;
//   height: 40px;
//   border: 3px solid #e1e8f7;
//   border-top: 3px solid #3b82f6;
//   border-radius: 50%;
//   animation: spin 1s linear infinite;
//   margin: 0 auto 0.75rem;
// }

// /* Empty State */
// .empty-state {
//   text-align: center;
//   padding: 3rem 2rem;
//   border: 2px dashed #cbd5e1;
//   color: #627d98;
//   font-size: 1.1rem;
//   font-weight: 500;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   gap: 1rem;
//   background: white;
//   border-radius: 20px;
// }

// .empty-icon {
//   font-size: 4rem;
//   margin-bottom: 1rem;
//   filter: grayscale(0.3);
// }

// .empty-state h3 {
//   font-size: 1.5rem;
//   color: #1e293b;
//   margin-bottom: 0.5rem;
//   font-weight: 700;
// }

// .empty-state p {
//   color: #64748b;
//   margin-bottom: 1.5rem;
//   line-height: 1.6;
// }

// /* Card */
// .announcement-detail-card {
//   background: white;
//   border-radius: 12px;
//   padding: 2rem;
//   box-shadow: 0 2px 8px rgba(0,0,0,0.08);
//   border: 1px solid #e1e8f7;
//   margin-bottom: 2rem;
//   position: relative;
//   overflow: hidden;
// }

// .announcement-detail-card::before {
//   content: '';
//   position: absolute;
//   top: 0;
//   left: 0;
//   right: 0;
//   height: 5px;
//   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
//   background-size: 200% 100%;
//   animation: gradient 3s ease infinite;
// }

// @keyframes gradient {
//   0%{background-position:0% 50%}
//   50%{background-position:100% 50%}
//   100%{background-position:0% 50%}
// }

// .card-header {
//   margin-bottom: 2rem;
//   padding-bottom: 1.5rem;
//   border-bottom: 2px solid #e2e8f0;
// }

// .announcement-title {
//   font-size: 2rem;
//   font-weight: 700;
//   color: #1e293b;
//   margin-bottom: 1rem;
//   line-height: 1.3;
// }

// .badges {
//   display: flex;
//   gap: 0.5rem;
//   flex-wrap: wrap;
// }

// .badge {
//   padding: 0.35rem 0.85rem;
//   border-radius: 9999px;
//   font-size: 0.75rem;
//   font-weight: 600;
//   text-transform: uppercase;
//   letter-spacing: 0.025em;
//   transition: all 0.2s ease;
// }

// .badge:hover {
//   transform: scale(1.05);
// }

// .badge.school {
//   background: linear-gradient(135deg, #dbeafe, #bfdbfe);
//   color: #1e40af;
// }

// .badge.class {
//   background: linear-gradient(135deg, #dcfce7, #bbf7d0);
//   color: #166534;
// }

// .badge.priority-high {
//   background: linear-gradient(135deg, #fee2e2, #fecaca);
//   color: #991b1b;
// }

// .badge.priority-normal {
//   background: linear-gradient(135deg, #fef3c7, #fde68a);
//   color: #92400e;
// }

// .badge.priority-low {
//   background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
//   color: #3730a3;
// }

// .badge.published {
//   background: linear-gradient(135deg, #dcfce7, #bbf7d0);
//   color: #166534;
// }

// .badge.draft {
//   background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
//   color: #475569;
// }

// .badge.student {
//   background: linear-gradient(135deg, #dbeafe, #bfdbfe);
//   color: #1e40af;
// }

// .badge.parent {
//   background: linear-gradient(135deg, #fce7f3, #fbcfe8);
//   color: #9f1239;
// }

// .badge.teacher {
//   background: linear-gradient(135deg, #dcfce7, #bbf7d0);
//   color: #166534;
// }

// .badge.admin {
//   background: linear-gradient(135deg, #fef3c7, #fde68a);
//   color: #92400e;
// }

// .card-body {
//   display: flex;
//   flex-direction: column;
//   gap: 2rem;
// }

// .message-section h3,
// .attachments-section h3 {
//   font-size: 1.25rem;
//   font-weight: 700;
//   color: #334155;
//   margin-bottom: 0.75rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
// }

// .message-text {
//   color: #475569;
//   line-height: 1.7;
//   font-size: 1.0625rem;
// }

// /* Attachments */
// .attachments-section {
//   padding: 1.5rem;
//   background: linear-gradient(135deg, #f8fafc, white);
//   border-radius: 8px;
//   border: 1px solid #e2e8f0;
// }

// .attachments-empty {
//   color: #64748b;
//   font-style: italic;
// }

// .attachments-list {
//   padding-left: 0;
//   margin: 0;
//   list-style: none;
//   display: flex;
//   flex-direction: column;
//   gap: 0.75rem;
// }

// .attachments-item {
//   margin-bottom: 0;
// }

// .attachment-link {
//   color: #3b82f6;
//   text-decoration: none;
//   font-weight: 600;
//   display: inline-flex;
//   align-items: center;
//   gap: 0.5rem;
//   padding: 0.5rem 0.75rem;
//   background: white;
//   border-radius: 6px;
//   border: 1px solid #e2e8f0;
//   transition: all 0.3s ease;
// }

// .attachment-link:hover {
//   background: #3b82f6;
//   color: white;
//   transform: translateX(4px);
//   box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
// }

// /* Info Grid */
// .info-grid {
//   display: grid;
//   grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
//   gap: 1rem;
//   padding: 1.5rem;
//   background: linear-gradient(135deg, #f8fafc, white);
//   border-radius: 8px;
//   border: 1px solid #e2e8f0;
// }

// .info-item {
//   display: flex;
//   flex-direction: column;
//   gap: 0.25rem;
// }

// .info-label {
//   font-size: 0.875rem;
//   font-weight: 600;
//   color: #64748b;
//   display: flex;
//   align-items: center;
//   gap: 0.25rem;
// }

// .info-value {
//   font-size: 1rem;
//   color: #1e293b;
//   font-weight: 500;
// }

// /* Reads Section */
// .reads-section {
//   background: white;
//   border-radius: 12px;
//   padding: 2rem;
//   box-shadow: 0 2px 8px rgba(0,0,0,0.08);
//   border: 1px solid #e1e8f7;
//   position: relative;
//   overflow: hidden;
// }

// .reads-section::before {
//   content: '';
//   position: absolute;
//   top: 0;
//   left: 0;
//   right: 0;
//   height: 5px;
//   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
//   background-size: 200% 100%;
//   animation: gradient 3s ease infinite;
// }

// .section-header {
//   margin-bottom: 1.5rem;
//   padding-bottom: 1rem;
//   border-bottom: 2px solid #e2e8f0;
// }

// .section-title {
//   font-size: 1.5rem;
//   font-weight: 700;
//   color: #1e293b;
// }

// /* Stats Grid */
// .stats-grid {
//   display: grid;
//   grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
//   gap: 1rem;
//   margin-bottom: 2rem;
// }

// .stat-card {
//   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
//   color: white;
//   padding: 1.5rem;
//   border-radius: 12px;
//   text-align: center;
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
//   transition: all 0.3s ease;
// }

// .stat-card:hover {
//   transform: translateY(-3px);
//   box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
// }

// .stat-value {
//   font-size: 2.5rem;
//   font-weight: 700;
//   margin-bottom: 0.25rem;
//   text-shadow: 0 2px 4px rgba(0,0,0,0.1);
// }

// .stat-label {
//   font-size: 0.875rem;
//   text-transform: uppercase;
//   opacity: 0.9;
//   font-weight: 600;
//   letter-spacing: 0.05em;
// }

// /* Empty Reads */
// .empty-reads {
//   text-align: center;
//   padding: 3rem 2rem;
//   background: linear-gradient(135deg, #f8fafc, white);
//   border-radius: 8px;
//   border: 2px dashed #cbd5e1;
// }

// .empty-reads p {
//   color: #64748b;
//   font-size: 1.125rem;
//   margin-top: 1rem;
// }

// /* Table */
// .table-container {
//   border-radius: 8px;
//   border: 2px solid #e2e8f0;
//   overflow: auto;          /* ✅ enable horizontal scroll */
//   box-shadow: 0 2px 8px rgba(0,0,0,0.05);
//   width: 100%;
//   -webkit-overflow-scrolling: touch; /* smooth scroll on mobile */
// }

// .reads-table {
//   width: 100%;
//   border-collapse: collapse;
//   min-width: 650px; /* ✅ forces scroll instead of squish */
// }

// .reads-table thead {
//   background: linear-gradient(135deg, #f8fafc, #f1f5f9);
// }

// .reads-table th {
//   padding: 1rem 1.25rem;
//   text-align: left;
//   font-weight: 700;
//   color: #1e293b;
//   border-bottom: 2px solid #e2e8f0;
//   font-size: 0.875rem;
//   text-transform: uppercase;
//   letter-spacing: 0.05em;
// }

// .reads-table td {
//   padding: 1rem 1.25rem;
//   border-bottom: 1px solid #e2e8f0;
//   color: #475569;
//   font-size: 0.9375rem;
// }

// .reads-table tbody tr {
//   transition: all 0.2s ease;
// }

// .reads-table tbody tr:hover {
//   background: linear-gradient(135deg, #f8fafc, white);
//   transform: scale(1.005);
// }

// /* Button */
// .btn-primary {
//   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
//   color: white;
//   padding: 0.75rem 1.5rem;
//   border: none;
//   border-radius: 8px;
//   font-weight: 600;
//   cursor: pointer;
//   transition: all 0.3s ease;
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
//   display: inline-flex;
//   align-items: center;
//   gap: 0.5rem;
//   font-size: 1rem;
// }

// .btn-primary:hover {
//   background: linear-gradient(135deg, #2563eb, #1e40af);
//   transform: translateY(-2px);
//   box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
// }

// /* Responsive */
// @media (max-width: 1024px) {
//   .announcement-view-section {
//     padding: 1.5rem 2rem 2.5rem;
//   }
// }

// @media (max-width: 768px) {
//   .announcement-view-section {
//     padding: 1.5rem;
//   }

//   .welcome-section {
//     flex-direction: column;
//     align-items: flex-start;
//   }

//   .welcome-title {
//     font-size: 2rem;
//   }

//   .welcome-subtitle {
//     font-size: 1rem;
//   }

//   .announcement-detail-card,
//   .reads-section {
//     padding: 1.5rem;
//   }

//   .announcement-title {
//     font-size: 1.5rem;
//   }

//   .info-grid {
//     grid-template-columns: 1fr;
//   }

//   .stats-grid {
//     grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
//   }

//   .reads-table {
//     font-size: 0.875rem;
//   }

//   .reads-table th,
//   .reads-table td {
//     padding: 0.75rem;
//   }

//   .back-btn {
//     order: -1; /* Move Back button to top */
//   }

//   .table-container {
//     margin-left: -1rem;
//     margin-right: -1rem;
//     border-radius: 0;
//     border-left: none;
//     border-right: none;
//   }

//   .reads-table th,
//   .reads-table td {
//     white-space: nowrap; /* ✅ prevents text wrapping */
//   }

// }

// @media (max-width: 480px) {
//   .announcement-view-section {
//     padding: 1rem;
//   }

//   .welcome-title {
//     font-size: 1.75rem;
//   }

//   .announcement-detail-card,
//   .reads-section {
//     padding: 1rem;
//   }

//   .announcement-title {
//     font-size: 1.25rem;
//   }

//   .stat-value {
//     font-size: 2rem;
//   }
// }

// /* Scrollbar */
// .announcement-view-section::-webkit-scrollbar {
//   width: 10px;
// }

// .announcement-view-section::-webkit-scrollbar-track {
//   background: #f1f5f9;
//   border-radius: 10px;
// }

// .announcement-view-section::-webkit-scrollbar-thumb {
//   background: linear-gradient(135deg, #3b82f6, #2563eb);
//   border-radius: 10px;
//   transition: background 0.3s ease;
// }

// .announcement-view-section::-webkit-scrollbar-thumb:hover {
//   background: linear-gradient(135deg, #2563eb, #1e40af);
// }
// `;

// export default function TeacherAnnouncementView() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [item, setItem] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [err, setErr] = useState("");
//   const [notification, setNotification] = useState(null);
//   const [reads, setReads] = useState([]);
//   const [readsLoading, setReadsLoading] = useState(false);
//   const [readStats, setReadStats] = useState(null);

//   const showNotification = (message, type = "success") => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 5000);
//   };

//   async function load() {
//     setLoading(true);
//     setErr("");

//     try {
//       const data = await getAnnouncement(id);
//       setItem(data?.item || data?.data || data);
//     } catch (e) {
//       const msg = e?.message || "No announcement found.";
//       setErr(msg);
//       showNotification(msg, "error");
//       setItem(null);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     const styleElement = document.createElement("style");
//     styleElement.innerHTML = globalStyles;
//     document.head.appendChild(styleElement);
//     return () => document.head.removeChild(styleElement);
//   }, []);

//   useEffect(() => {
//     load();
//   }, [id]);

//   const attachments = Array.isArray(item?.attachments) ? item.attachments : [];
//   const createdByRole = String(item?.createdByRole || "").toLowerCase();
//   const isAdminCreated =
//     createdByRole === "admin" || createdByRole === "administrator";

//   useEffect(() => {
//     async function markReadIfAdminAnnouncement() {
//       if (!item?.announcementId) return;

//       const createdByRole = String(item?.createdByRole || "").toLowerCase();
//       const isAdminCreated =
//         createdByRole === "admin" || createdByRole === "administrator";
//       if (!isAdminCreated) return;

//       try {
//         await markAnnouncementRead(item.announcementId);
//       } catch (e) {
//         // best-effort; don't block viewing
//       }
//     }

//     markReadIfAdminAnnouncement();
//   }, [item?.announcementId, item?.createdByRole]);

//   // useEffect(() => {
//   //   async function loadReads() {
//   //     if (!item?.announcementId) return;
//   //     if (item?.targetType === "school") return;

//   //     setReadsLoading(true);
//   //     try {
//   //       const data = await listAnnouncementReads(item.announcementId, {
//   //         limit: 200,
//   //         skip: 0,
//   //       });

//   //       const list = Array.isArray(data) ? data : data?.data || [];
//   //       setReads(list);

//   //       const stats = {
//   //         total: list.length,
//   //         byRole: list.reduce((acc, read) => {
//   //           acc[read.role] = (acc[read.role] || 0) + 1;
//   //           return acc;
//   //         }, {}),
//   //       };
//   //       setReadStats(stats);
//   //     } catch (e) {
//   //       showNotification(e?.message || "Unable to load read receipts", "error");
//   //       setReads([]);
//   //     } finally {
//   //       setReadsLoading(false);
//   //     }
//   //   }

//   //   loadReads();
//   // }, [item?.announcementId]);
//   useEffect(() => {
//     async function loadReads() {
//       if (!item?.announcementId) return;

//       // ✅ Don't show / fetch read receipts for admin-created announcements
//       if (isAdminCreated) return;

//       // ✅ (keep your existing rule if you want)
//       if (item?.targetType === "school") return;

//       setReadsLoading(true);
//       try {
//         const data = await listAnnouncementReads(item.announcementId, {
//           limit: 200,
//           skip: 0,
//         });

//         const list = Array.isArray(data) ? data : data?.data || [];
//         setReads(list);

//         const stats = {
//           total: list.length,
//           byRole: list.reduce((acc, read) => {
//             acc[read.role] = (acc[read.role] || 0) + 1;
//             return acc;
//           }, {}),
//         };
//         setReadStats(stats);
//       } catch (e) {
//         showNotification(e?.message || "Unable to load read receipts", "error");
//         setReads([]);
//       } finally {
//         setReadsLoading(false);
//       }
//     }

//     loadReads();
//   }, [item?.announcementId, item?.targetType, isAdminCreated]);

//   return (
//     <>
//       <Navbar />
//       <div className="announcement-view-section">
//         {/* Welcome Section with Back Button */}
//         <div className="welcome-section">
//           <div className="welcome-title-container">
//             <h1 className="welcome-title">📋 Announcement Details</h1>
//             <p className="welcome-subtitle">
//               View announcement information and read receipts
//             </p>
//           </div>
//           <button onClick={() => navigate(-1)} className="back-btn">
//             Back
//           </button>
//         </div>

//         {/* Notification */}
//         {notification && (
//           <div className={`notification ${notification.type}`}>
//             {notification.message}
//           </div>
//         )}

//         {err && <div className="notification error">{err}</div>}

//         {/* Main Content */}
//         {loading ? (
//           <div className="loading-container">
//             <div className="loading-spinner"></div>
//             <p>Loading announcement...</p>
//           </div>
//         ) : item ? (
//           <>
//             {/* Announcement Card */}
//             <div className="announcement-detail-card">
//               <div className="card-header">
//                 <h2 className="announcement-title">{item?.title}</h2>
//                 <div className="badges">
//                   <span className={`badge ${item?.targetType || "class"}`}>
//                     {item?.targetType === "school"
//                       ? "🏫 School"
//                       : `🎓 ${item?.targetClass || "Class"}`}
//                   </span>
//                   <span
//                     className={`badge priority-${item?.priority || "normal"}`}
//                   >
//                     {item?.priority === "high"
//                       ? "🔴 High"
//                       : item?.priority === "normal"
//                         ? "🟡 Normal"
//                         : "🟢 Low"}
//                   </span>
//                   <span
//                     className={`badge ${item?.isPublished ? "published" : "draft"}`}
//                   >
//                     {item?.isPublished ? "✅ Published" : "📝 Draft"}
//                   </span>
//                 </div>
//               </div>

//               <div className="card-body">
//                 <div className="message-section">
//                   <h3>📝 Message</h3>
//                   <p className="message-text">{item?.message}</p>
//                 </div>

//                 {/* Attachments */}
//                 <div className="attachments-section">
//                   <h3>📎 Attachments</h3>
//                   {attachments.length === 0 ? (
//                     <p className="attachments-empty">No attachments.</p>
//                   ) : (
//                     <ul className="attachments-list">
//                       {attachments.map((a, idx) => {
//                         const name = a?.name || `Attachment ${idx + 1}`;
//                         const url = a?.url || "";
//                         return (
//                           <li key={idx} className="attachments-item">
//                             {url ? (
//                               <a
//                                 href={url}
//                                 target="_blank"
//                                 rel="noreferrer"
//                                 className="attachment-link"
//                               >
//                                 📎 {name}
//                               </a>
//                             ) : (
//                               <span>📎 {name}</span>
//                             )}
//                           </li>
//                         );
//                       })}
//                     </ul>
//                   )}
//                 </div>

//                 <div className="info-grid">
//                   <div className="info-item">
//                     <span className="info-label">📋 Announcement ID</span>
//                     <span className="info-value">
//                       {item?.announcementId || "-"}
//                     </span>
//                   </div>
//                   <div className="info-item">
//                     <span className="info-label">🎯 Target Type</span>
//                     <span className="info-value">
//                       {item?.targetType || "-"}
//                     </span>
//                   </div>
//                   {item?.targetClass && (
//                     <div className="info-item">
//                       <span className="info-label">🎓 Target Class</span>
//                       <span className="info-value">{item.targetClass}</span>
//                     </div>
//                   )}
//                   <div className="info-item">
//                     <span className="info-label">👤 Created By</span>
//                     <span className="info-value">
//                       {item?.createdByRole || "-"} (
//                       {item?.createdByUserId || "-"})
//                     </span>
//                   </div>
//                   {item?.createdAt && (
//                     <div className="info-item">
//                       <span className="info-label">📅 Created At</span>
//                       <span className="info-value">
//                         {new Date(item.createdAt).toLocaleString()}
//                       </span>
//                     </div>
//                   )}
//                   {item?.publishedAt && (
//                     <div className="info-item">
//                       <span className="info-label">📅 Published At</span>
//                       <span className="info-value">
//                         {new Date(item.publishedAt).toLocaleString()}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Read Receipts Section */}
//             <div className="reads-section">
//               {/* <div className="section-header">
//                 <h2 className="section-title">👁️ Read Receipts</h2>
//               </div> */}
//               {/* 👁️ Read Receipts (ONLY if NOT admin-created) */}
//               {!isAdminCreated && (
//                 <div className="reads-section">
//                   <div className="section-header">
//                     <h2 className="section-title">👁️ Read Receipts</h2>
//                   </div>

//                   {readsLoading ? (
//                     <div className="loading-container-small">
//                       <div className="loading-spinner-small"></div>
//                       <p>Loading read receipts...</p>
//                     </div>
//                   ) : (
//                     <>
//                       {readStats && (
//                         <div className="stats-grid">
//                           <div className="stat-card">
//                             <div className="stat-value">{readStats.total}</div>
//                             <div className="stat-label">Total Reads</div>
//                           </div>

//                           {Object.entries(readStats.byRole).map(
//                             ([role, count]) => (
//                               <div key={role} className="stat-card">
//                                 <div className="stat-value">{count}</div>
//                                 <div className="stat-label">{role}s</div>
//                               </div>
//                             ),
//                           )}
//                         </div>
//                       )}

//                       {reads.length === 0 ? (
//                         <div className="empty-reads">
//                           <div className="empty-icon">📭</div>
//                           <p>No one has read this announcement yet</p>
//                         </div>
//                       ) : (
//                         <div className="table-container">
//                           <table className="reads-table">
//                             <thead>
//                               <tr>
//                                 <th>User ID</th>
//                                 <th>Role</th>
//                                 <th>Read At</th>
//                                 <th>Device</th>
//                               </tr>
//                             </thead>
//                             <tbody>
//                               {reads.map((r) => (
//                                 <tr
//                                   key={
//                                     r._id || `${r.userId}-${r.announcementId}`
//                                   }
//                                 >
//                                   <td>{r.userId}</td>
//                                   <td>
//                                     <span className={`badge ${r.role}`}>
//                                       {r.role}
//                                     </span>
//                                   </td>
//                                   <td>
//                                     {r.readAt
//                                       ? new Date(r.readAt).toLocaleString(
//                                           "en-US",
//                                           {
//                                             year: "numeric",
//                                             month: "short",
//                                             day: "numeric",
//                                             hour: "2-digit",
//                                             minute: "2-digit",
//                                             second: "2-digit",
//                                             hour12: true,
//                                           },
//                                         )
//                                       : "-"}
//                                   </td>
//                                   <td>{r.deviceInfo?.platform || "N/A"}</td>
//                                 </tr>
//                               ))}
//                             </tbody>
//                           </table>
//                         </div>
//                       )}
//                     </>
//                   )}
//                 </div>
//               )}

//               {readsLoading ? (
//                 <div className="loading-container-small">
//                   <div className="loading-spinner-small"></div>
//                   <p>Loading read receipts...</p>
//                 </div>
//               ) : (
//                 <>
//                   {/* Stats Cards */}
//                   {readStats && (
//                     <div className="stats-grid">
//                       <div className="stat-card">
//                         <div className="stat-value">{readStats.total}</div>
//                         <div className="stat-label">Total Reads</div>
//                       </div>
//                       {Object.entries(readStats.byRole).map(([role, count]) => (
//                         <div key={role} className="stat-card">
//                           <div className="stat-value">{count}</div>
//                           <div className="stat-label">{role}s</div>
//                         </div>
//                       ))}
//                     </div>
//                   )}

//                   {/* Reads Table */}
//                   {reads.length === 0 ? (
//                     <div className="empty-reads">
//                       <div className="empty-icon">📭</div>
//                       <p>No one has read this announcement yet</p>
//                     </div>
//                   ) : (
//                     <div className="table-container">
//                       <table className="reads-table">
//                         <thead>
//                           <tr>
//                             <th>User ID</th>
//                             <th>Role</th>
//                             <th>Read At</th>
//                             <th>Device</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {reads.map((r) => (
//                             <tr
//                               key={r._id || `${r.userId}-${r.announcementId}`}
//                             >
//                               <td>{r.userId}</td>
//                               <td>
//                                 <span className={`badge ${r.role}`}>
//                                   {r.role}
//                                 </span>
//                               </td>
//                               <td>
//                                 {r.readAt
//                                   ? new Date(r.readAt).toLocaleString("en-US", {
//                                       year: "numeric",
//                                       month: "short",
//                                       day: "numeric",
//                                       hour: "2-digit",
//                                       minute: "2-digit",
//                                       second: "2-digit",
//                                       hour12: true,
//                                     })
//                                   : "-"}
//                               </td>
//                               <td>{r.deviceInfo?.platform || "N/A"}</td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   )}
//                 </>
//               )}
//             </div>
//           </>
//         ) : (
//           <div className="empty-state">
//             <div className="empty-icon">❌</div>
//             <h3>Announcement Not Found</h3>
//             <p>
//               The announcement you're looking for doesn't exist or has been
//               deleted.
//             </p>
//             <button onClick={() => navigate(-1)} className="btn-primary">
//               ← Go Back
//             </button>
//           </div>
//         )}
//       </div>
//     </>
//   );
// }

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAnnouncement } from "../../../features/announcements/api/announcements.api";
import {
  listAnnouncementReads,
  markAnnouncementRead,
} from "../../../features/announcements/api/reads.api";
import Navbar from "../../../student/components/Navbar";
const API_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  "http://localhost:8000/api";

// convert "http://localhost:8000/api" -> "http://localhost:8000"
const FILE_BASE = API_URL.replace(/\/api\/?$/, "");

function buildFileUrl(u) {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u; // already absolute
  const path = u.startsWith("/") ? u : `/${u}`;
  return `${FILE_BASE}${path}`;
}

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.announcement-view-section {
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

.back-btn {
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

.back-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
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

.loading-container-small {
  padding: 2rem;
  text-align: center;
  color: #627d98;
}

.loading-spinner-small {
  width: 40px;
  height: 40px;
  border: 3px solid #e1e8f7;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 0.75rem;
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
  line-height: 1.6;
}

/* Card */
.announcement-detail-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
  margin-bottom: 2rem;
  position: relative;
  overflow: hidden;
}

.announcement-detail-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
  background-size: 200% 100%;
  animation: gradient 3s ease infinite;
}

@keyframes gradient {
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

.card-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid #e2e8f0;
}

.announcement-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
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

.badge.student {
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  color: #1e40af;
}

.badge.parent {
  background: linear-gradient(135deg, #fce7f3, #fbcfe8);
  color: #9f1239;
}

.badge.teacher {
  background: linear-gradient(135deg, #dcfce7, #bbf7d0);
  color: #166534;
}

.badge.admin {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #92400e;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.message-section h3,
.attachments-section h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.message-text {
  color: #475569;
  line-height: 1.7;
  font-size: 1.0625rem;
}

/* Attachments */
.attachments-section {
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.attachments-empty {
  color: #64748b;
  font-style: italic;
}

.attachments-list {
  padding-left: 0;
  margin: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.attachments-item {
  margin-bottom: 0;
}

.attachment-link {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: white;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.attachment-link:hover {
  background: #3b82f6;
  color: white;
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.info-value {
  font-size: 1rem;
  color: #1e293b;
  font-weight: 500;
}

/* Reads Section */
.reads-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
  position: relative;
  overflow: hidden;
}

.reads-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
  background-size: 200% 100%;
  animation: gradient 3s ease infinite;
}

.section-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e2e8f0;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.stat-label {
  font-size: 0.875rem;
  text-transform: uppercase;
  opacity: 0.9;
  font-weight: 600;
  letter-spacing: 0.05em;
}

/* Empty Reads */
.empty-reads {
  text-align: center;
  padding: 3rem 2rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 8px;
  border: 2px dashed #cbd5e1;
}

.empty-reads p {
  color: #64748b;
  font-size: 1.125rem;
  margin-top: 1rem;
}

/* Table */
.table-container {
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  overflow: auto;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  width: 100%;
  -webkit-overflow-scrolling: touch;
}

.reads-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 650px;
}

.reads-table thead {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
}

.reads-table th {
  padding: 1rem 1.25rem;
  text-align: left;
  font-weight: 700;
  color: #1e293b;
  border-bottom: 2px solid #e2e8f0;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.reads-table td {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  color: #475569;
  font-size: 0.9375rem;
}

.reads-table tbody tr {
  transition: all 0.2s ease;
}

.reads-table tbody tr:hover {
  background: linear-gradient(135deg, #f8fafc, white);
  transform: scale(1.005);
}

/* Button */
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
  gap: 0.5rem;
  font-size: 1rem;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
}

/* Responsive */
@media (max-width: 1024px) {
  .announcement-view-section {
    padding: 1.5rem 2rem 2.5rem;
  }
}

@media (max-width: 768px) {
  .announcement-view-section {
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
  
  .announcement-detail-card,
  .reads-section {
    padding: 1.5rem;
  }
  
  .announcement-title {
    font-size: 1.5rem;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }

  .back-btn {
    order: -1;
  }

  .table-container {
    margin-left: -1rem;
    margin-right: -1rem;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }

  .reads-table th,
  .reads-table td {
    white-space: nowrap;
    padding: 0.75rem;
  }
}

@media (max-width: 480px) {
  .announcement-view-section {
    padding: 1rem;
  }
  
  .welcome-title {
    font-size: 1.75rem;
  }
  
  .announcement-detail-card,
  .reads-section {
    padding: 1rem;
  }
  
  .announcement-title {
    font-size: 1.25rem;
  }
  
  .stat-value {
    font-size: 2rem;
  }
}

/* Scrollbar */
.announcement-view-section::-webkit-scrollbar { width: 10px; }
.announcement-view-section::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
.announcement-view-section::-webkit-scrollbar-thumb { background: linear-gradient(135deg, #3b82f6, #2563eb); border-radius: 10px; transition: background 0.3s ease; }
.announcement-view-section::-webkit-scrollbar-thumb:hover { background: linear-gradient(135deg, #2563eb, #1e40af); }
`;

export default function TeacherAnnouncementView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [notification, setNotification] = useState(null);

  const [reads, setReads] = useState([]);
  const [readsLoading, setReadsLoading] = useState(false);
  const [readStats, setReadStats] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const data = await getAnnouncement(id);
      setItem(data?.item || data?.data || data);
    } catch (e) {
      const msg = e?.message || "No announcement found.";
      setErr(msg);
      showNotification(msg, "error");
      setItem(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    load();
  }, [id]);

  const attachments = Array.isArray(item?.attachments) ? item.attachments : [];
  const createdByRole = String(item?.createdByRole || "").toLowerCase();
  const isAdminCreated =
    createdByRole === "admin" || createdByRole === "administrator";

  // ✅ Mark read ONLY for admin-created announcements (best-effort)
  useEffect(() => {
    async function markReadIfAdminAnnouncement() {
      if (!item?.announcementId) return;
      if (!isAdminCreated) return;
      try {
        await markAnnouncementRead(item.announcementId);
      } catch (e) {
        // best-effort
      }
    }
    markReadIfAdminAnnouncement();
  }, [item?.announcementId, isAdminCreated]);

  // ✅ Load read receipts ONLY for teacher-created class announcements
  useEffect(() => {
    async function loadReads() {
      if (!item?.announcementId) return;

      // ✅ Don't show / fetch read receipts for admin-created announcements
      if (isAdminCreated) return;

      // ✅ Don't show read receipts for school target
      if (item?.targetType === "school") return;

      setReadsLoading(true);
      try {
        const data = await listAnnouncementReads(item.announcementId, {
          limit: 200,
          skip: 0,
        });

        const list = Array.isArray(data) ? data : data?.data || [];
        setReads(list);

        const stats = {
          total: list.length,
          byRole: list.reduce((acc, read) => {
            const role = read?.role || "unknown";
            acc[role] = (acc[role] || 0) + 1;
            return acc;
          }, {}),
        };
        setReadStats(stats);
      } catch (e) {
        showNotification(e?.message || "Unable to load read receipts", "error");
        setReads([]);
        setReadStats(null);
      } finally {
        setReadsLoading(false);
      }
    }

    loadReads();
  }, [item?.announcementId, item?.targetType, isAdminCreated]);

  return (
    <>
      <Navbar />
      <div className="announcement-view-section">
        {/* Welcome Section with Back Button */}
        <div className="welcome-section">
          <div className="welcome-title-container">
            <h1 className="welcome-title">📋 Announcement Details</h1>
            <p className="welcome-subtitle">
              View announcement information and read receipts
            </p>
          </div>
          <button onClick={() => navigate(-1)} className="back-btn">
            Back
          </button>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`notification ${notification.type}`}>
            {notification.message}
          </div>
        )}

        {err && <div className="notification error">{err}</div>}

        {/* Main Content */}
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading announcement...</p>
          </div>
        ) : item ? (
          <>
            {/* Announcement Card */}
            <div className="announcement-detail-card">
              <div className="card-header">
                <h2 className="announcement-title">{item?.title}</h2>
                <div className="badges">
                  <span className={`badge ${item?.targetType || "class"}`}>
                    {item?.targetType === "school"
                      ? "🏫 School"
                      : `🎓 ${item?.targetClass || "Class"}`}
                  </span>
                  <span
                    className={`badge priority-${item?.priority || "normal"}`}
                  >
                    {item?.priority === "high"
                      ? "🔴 High"
                      : item?.priority === "normal"
                        ? "🟡 Normal"
                        : "🟢 Low"}
                  </span>
                  <span
                    className={`badge ${item?.isPublished ? "published" : "draft"}`}
                  >
                    {item?.isPublished ? "✅ Published" : "📝 Draft"}
                  </span>
                </div>
              </div>

              <div className="card-body">
                <div className="message-section">
                  <h3>📝 Message</h3>
                  <p className="message-text">{item?.message}</p>
                </div>

                {/* Attachments */}
                <div className="attachments-section">
                  <h3>📎 Attachments</h3>
                  {attachments.length === 0 ? (
                    <p className="attachments-empty">No attachments.</p>
                  ) : (
                    <ul className="attachments-list">
                      {attachments.map((a, idx) => {
                        const name = a?.name || `Attachment ${idx + 1}`;
                        const url = a?.url || "";
                        return (
                          <li key={idx} className="attachments-item">
                            {url ? (
                              <a
                                href={buildFileUrl(url)}
                                target="_blank"
                                rel="noreferrer"
                                className="attachment-link"
                              >
                                📎 {name}
                              </a>
                            ) : (
                              <span>📎 {name}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-label">📋 Announcement ID</span>
                    <span className="info-value">
                      {item?.announcementId || "-"}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">🎯 Target Type</span>
                    <span className="info-value">
                      {item?.targetType || "-"}
                    </span>
                  </div>
                  {item?.targetClass && (
                    <div className="info-item">
                      <span className="info-label">🎓 Target Class</span>
                      <span className="info-value">{item.targetClass}</span>
                    </div>
                  )}
                  <div className="info-item">
                    <span className="info-label">👤 Created By</span>
                    <span className="info-value">
                      {item?.createdByRole || "-"} (
                      {item?.createdByUserId || "-"})
                    </span>
                  </div>
                  {item?.createdAt && (
                    <div className="info-item">
                      <span className="info-label">📅 Created At</span>
                      <span className="info-value">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {item?.publishedAt && (
                    <div className="info-item">
                      <span className="info-label">📅 Published At</span>
                      <span className="info-value">
                        {new Date(item.publishedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ✅ Read Receipts (ONLY if NOT admin-created AND NOT school) */}
            {!isAdminCreated && item?.targetType !== "school" && (
              <div className="reads-section">
                <div className="section-header">
                  <h2 className="section-title">👁️ Read Receipts</h2>
                </div>

                {readsLoading ? (
                  <div className="loading-container-small">
                    <div className="loading-spinner-small"></div>
                    <p>Loading read receipts...</p>
                  </div>
                ) : (
                  <>
                    {readStats && (
                      <div className="stats-grid">
                        <div className="stat-card">
                          <div className="stat-value">{readStats.total}</div>
                          <div className="stat-label">Total Reads</div>
                        </div>

                        {Object.entries(readStats.byRole).map(
                          ([role, count]) => (
                            <div key={role} className="stat-card">
                              <div className="stat-value">{count}</div>
                              <div className="stat-label">{role}s</div>
                            </div>
                          ),
                        )}
                      </div>
                    )}

                    {reads.length === 0 ? (
                      <div className="empty-reads">
                        <div className="empty-icon">📭</div>
                        <p>No one has read this announcement yet</p>
                      </div>
                    ) : (
                      <div className="table-container">
                        <table className="reads-table">
                          <thead>
                            <tr>
                              <th>User ID</th>
                              <th>Role</th>
                              <th>Read At</th>
                              <th>Device</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reads.map((r) => (
                              <tr
                                key={r._id || `${r.userId}-${r.announcementId}`}
                              >
                                <td>{r.userId}</td>
                                <td>
                                  <span className={`badge ${r.role}`}>
                                    {r.role}
                                  </span>
                                </td>
                                <td>
                                  {r.readAt
                                    ? new Date(r.readAt).toLocaleString(
                                        "en-US",
                                        {
                                          year: "numeric",
                                          month: "short",
                                          day: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          second: "2-digit",
                                          hour12: true,
                                        },
                                      )
                                    : "-"}
                                </td>
                                <td>{r.deviceInfo?.platform || "N/A"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">❌</div>
            <h3>Announcement Not Found</h3>
            <p>
              The announcement you're looking for doesn't exist or has been
              deleted.
            </p>
            <button onClick={() => navigate(-1)} className="btn-primary">
              ← Go Back
            </button>
          </div>
        )}
      </div>
    </>
  );
}
