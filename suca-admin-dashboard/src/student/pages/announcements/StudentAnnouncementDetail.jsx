import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAnnouncement } from "../../../features/announcements/api/announcements.api";
import { markAnnouncementRead } from "../../../features/announcements/api/reads.api";
import Navbar from "../../../student/components/Navbar";
const API_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  "http://localhost:8000/api";

const FILE_BASE = API_URL.replace(/\/api\/?$/, "");

function buildFileUrl(u) {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  const path = u.startsWith("/") ? u : `/${u}`;
  return `${FILE_BASE}${path}`;
}

export default function StudentAnnouncementDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const loadAnnouncement = async () => {
    setLoading(true);
    try {
      const data = await getAnnouncement(id);
      const ann = data?.item || data?.data || data;

      // Verify student has access
      if (!ann.isPublished) {
        showNotification("This announcement is not available", "error");
        navigate("/student/announcements");
        return;
      }

      if (!ann.visibleTo?.includes("student")) {
        showNotification("You don't have access to this announcement", "error");
        navigate("/student/announcements");
        return;
      }

      setAnnouncement(ann);

      // Mark as read automatically when viewing
      if (!ann.isRead) {
        await markAsRead(ann);
      }
    } catch (e) {
      console.error("Failed to load announcement", e);
      showNotification(e?.message || "Failed to load announcement", "error");
      setAnnouncement(null);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (ann) => {
    if (marking) return; // Prevent duplicate calls

    setMarking(true);
    try {
      const announcementId = ann.announcementId || ann._id || ann.id;
      if (!announcementId) {
        throw new Error("Missing announcement ID");
      }

      // Use the same teacher announcement reads API for all announcements (teacher or admin)
      await markAnnouncementRead(announcementId);

      // Update local state
      setAnnouncement((prev) => ({ ...prev, isRead: true }));

      // Silent success - no notification needed for auto-mark
    } catch (e) {
      console.warn("Failed to mark as read", e);
      // Silent failure - don't disrupt user experience
    } finally {
      setMarking(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadAnnouncement();
    }
  }, [id]);

  return (
    <>
      <Navbar />
      <div className="page-container">
        {/* Header */}
        <header className="page-header">
          <div className="header-content">
            <button
              onClick={() => navigate("/student/announcements")}
              className="back-btn"
            >
              Back to Announcements
            </button>
            <div className="header-right">
              {announcement?.isRead && (
                <div className="read-badge">✅ Read</div>
              )}
            </div>
          </div>
        </header>

        {/* Notification */}
        {notification && (
          <div className={`notification ${notification.type}`}>
            {notification.message}
          </div>
        )}

        {/* Main Content */}
        <main className="main-content">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading announcement...</p>
            </div>
          ) : !announcement ? (
            <div className="empty-state">
              <div className="empty-icon">❌</div>
              <h3>Announcement Not Found</h3>
              <p>
                The announcement you're looking for doesn't exist or is no
                longer available.
              </p>
              <button
                onClick={() => navigate("/student/announcements")}
                className="btn-primary"
              >
                Back to Announcements
              </button>
            </div>
          ) : (
            <div className="announcement-detail">
              {/* Main Card */}
              <div className="detail-card">
                <div className="card-header">
                  <div className="badges-row">
                    <span className={`badge ${announcement.targetType}`}>
                      {announcement.targetType === "school"
                        ? "🏫 School-wide"
                        : `🎓 ${announcement.targetClass || "Class"}`}
                    </span>
                    <span
                      className={`badge priority-${announcement.priority || "normal"}`}
                    >
                      {announcement.priority === "high"
                        ? "🔴 High Priority"
                        : announcement.priority === "normal"
                          ? "🟡 Normal"
                          : "🟢 Low Priority"}
                    </span>
                  </div>

                  <h1 className="announcement-title">{announcement.title}</h1>

                  <div className="meta-info">
                    <div className="meta-item">
                      <span className="meta-icon">👤</span>
                      <span>
                        Posted by{" "}
                        {announcement.createdByRole === "admin"
                          ? "School Admin"
                          : "Teacher"}
                      </span>
                    </div>
                    {announcement.publishedAt && (
                      <div className="meta-item">
                        <span className="meta-icon">📅</span>
                        <span>
                          {new Date(announcement.publishedAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {announcement.targetClass && (
                      <div className="meta-item">
                        <span className="meta-icon">🎓</span>
                        <span>Class: {announcement.targetClass}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="card-body">
                  <h3 className="section-heading">📝 Message</h3>
                  <div className="message-content">{announcement.message}</div>
                </div>

                {/* Attachments */}
                {announcement.attachments &&
                  announcement.attachments.length > 0 && (
                    <div className="attachments-section">
                      <h3 className="section-heading">📎 Attachments</h3>
                      <div className="attachments-grid">
                        {announcement.attachments.map((att, idx) => (
                          <a
                            key={idx}
                            href={buildFileUrl(att.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="attachment-card"
                          >
                            <div className="attachment-icon">📄</div>
                            <div className="attachment-info">
                              <div className="attachment-name">{att.name}</div>
                              {att.size && (
                                <div className="attachment-size">
                                  {(att.size / 1024).toFixed(2)} KB
                                </div>
                              )}
                            </div>
                            <div className="download-icon">⬇️</div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Info Box */}
                <div className="info-box">
                  <div className="info-icon">ℹ️</div>
                  <div className="info-content">
                    <p className="info-text">
                      This announcement has been marked as read. Your
                      teacher/admin can see that you've viewed this message.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="actions-bar">
                <button
                  onClick={() => navigate("/student/announcements")}
                  className="btn-back"
                >
                  Back to All Announcements
                </button>
              </div>
            </div>
          )}
        </main>

        <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }

        .page-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          padding-top: 25px; /* to avoid overlap with navbar */
          margin-left: 250px;
          transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @media (max-width: 1024px) {
          .page-container {
            margin-left: 70px;
          }
        }

        @media (max-width: 768px) {
          .page-container {
            margin-left: 0;
            padding-top: 25px;
          }
        }

        .page-header {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 1.5rem 2rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .back-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .back-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .header-right {
          display: flex;
          gap: 1rem;
        }

        .read-badge {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 600;
          border: 2px solid rgba(255, 255, 255, 0.3);
        }

        .notification {
          max-width: 1200px;
          margin: 1rem auto;
          padding: 1rem 2rem;
          border-radius: 0.75rem;
          font-weight: 500;
          animation: slideIn 0.3s ease;
        }

        .notification.success {
          background: #dcfce7;
          color: #166534;
          border: 2px solid #86efac;
        }

        .notification.error {
          background: #fee2e2;
          color: #991b1b;
          border: 2px solid #fca5a5;
        }

        @keyframes slideIn {
          from { transform: translateY(-1rem); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .main-content {
          max-width: 1200px;
          margin: 2rem auto;
          padding: 0 2rem 2rem;
        }

        .loading-state {
          text-align: center;
          padding: 4rem 2rem;
          background: white;
          border-radius: 1rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .spinner {
          width: 3rem;
          height: 3rem;
          border: 4px solid #e2e8f0;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-state p {
          color: #64748b;
          font-size: 1.125rem;
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          background: white;
          border-radius: 1rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }

        .empty-state h3 {
          font-size: 1.5rem;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          color: #64748b;
          margin-bottom: 1.5rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 0.5rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
        }

        .announcement-detail {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .detail-card {
          background: white;
          border-radius: 1rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .card-header {
          background: linear-gradient(135deg, #f8fafc, white);
          padding: 2rem;
          border-bottom: 2px solid #e2e8f0;
        }

        .badges-row {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .badge {
          padding: 0.5rem 1rem;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .badge.school {
          background: #dbeafe;
          color: #1e40af;
        }

        .badge.class {
          background: #dcfce7;
          color: #166534;
        }

        .badge.priority-high {
          background: #fee2e2;
          color: #991b1b;
        }

        .badge.priority-normal {
          background: #fef3c7;
          color: #92400e;
        }

        .badge.priority-low {
          background: #e0e7ff;
          color: #3730a3;
        }

        .announcement-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
          line-height: 1.3;
        }

        .meta-info {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #64748b;
          font-size: 0.875rem;
        }

        .meta-icon {
          font-size: 1.25rem;
        }

        .card-body {
          padding: 2rem;
        }

        .section-heading {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .message-content {
          background: #f8fafc;
          padding: 1.5rem;
          border-radius: 0.75rem;
          border-left: 4px solid #2563eb;
          color: #334155;
          line-height: 1.7;
          font-size: 1.125rem;
          white-space: pre-wrap;
        }

        .attachments-section {
          padding: 2rem;
          background: #f8fafc;
          border-top: 2px solid #e2e8f0;
        }

        .attachments-grid {
          display: grid;
          gap: 1rem;
        }

        .attachment-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 0.75rem;
          text-decoration: none;
          transition: all 0.2s;
        }

        .attachment-card:hover {
          border-color: #2563eb;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
          transform: translateX(4px);
        }

        .attachment-icon {
          font-size: 2rem;
        }

        .attachment-info {
          flex: 1;
        }

        .attachment-name {
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 0.25rem;
        }

        .attachment-size {
          font-size: 0.875rem;
          color: #64748b;
        }

        .download-icon {
          font-size: 1.5rem;
        }

        .info-box {
          margin: 2rem;
          padding: 1.5rem;
          background: #eff6ff;
          border: 2px solid #bfdbfe;
          border-radius: 0.75rem;
          display: flex;
          gap: 1rem;
        }

        .info-icon {
          font-size: 1.5rem;
        }

        .info-content {
          flex: 1;
        }

        .info-text {
          color: #1e40af;
          line-height: 1.6;
          margin: 0;
        }

        .actions-bar {
          display: flex;
          justify-content: center;
          gap: 1rem;
        }

        .btn-back {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 1rem 2rem;
          border: none;
          border-radius: 0.75rem;
          font-weight: 600;
          font-size: 1.125rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }

        .btn-back:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
        }

        @media (max-width: 768px) {
          .page-container {
          padding-top: 50px;
        }

          .announcement-title {
            font-size: 1.5rem;
          }

          .meta-info {
            flex-direction: column;
            gap: 0.75rem;
          }

          .message-content {
            font-size: 1rem;
          }

          .card-header,
          .card-body,
          .attachments-section,
          .info-box {
            padding: 1.5rem;
          }
        }
      `}</style>
      </div>
    </>
  );
}

// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { getAnnouncement } from "../../../features/announcements/api/announcements.api";
// import { markAnnouncementRead } from "../../../features/announcements/api/reads.api";
// import Navbar from '../../../student/components/Navbar';

// const globalStyles = `
// /* Base Layout */
// * { box-sizing: border-box; margin: 0; padding: 0; }
// html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

// .detail-section {
//   padding: 2rem 2.5rem 3rem;
//   margin-left: 300px;
//   width: calc(100% - 300px);
//   background: white;
//   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//   min-height: 100vh;
//   transition: margin-left 0.3s ease, width 0.3s ease;
// }

// /* Header Section */
// .detail-header {
//   margin-bottom: 2.5rem;
//   animation: fadeInUp 0.6s ease-out;
// }

// @keyframes fadeInUp {
//   from { opacity: 0; transform: translateY(20px); }
//   to { opacity: 1; transform: translateY(0); }
// }

// .back-button {
//   background: white;
//   color: #3b82f6;
//   border: 2px solid #3b82f6;
//   padding: 0.75rem 1.5rem;
//   border-radius: 8px;
//   font-weight: 600;
//   cursor: pointer;
//   transition: all 0.3s ease;
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   font-size: 1rem;
// }

// .back-button:hover {
//   background: #3b82f6;
//   color: white;
//   transform: translateY(-2px);
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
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
//   to { transform: rotate(360deg); }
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
// }

// .btn-primary {
//   background: white;
//   color: #3b82f6;
//   padding: 0.75rem 1.5rem;
//   border: 2px solid #3b82f6;
//   border-radius: 8px;
//   font-weight: 600;
//   cursor: pointer;
//   transition: all 0.3s ease;
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   font-size: 1rem;
// }

// .btn-primary:hover {
//   background: #3b82f6;
//   color: white;
//   transform: translateY(-2px);
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
// }

// /* Detail Card */
// .announcement-detail-card {
//   background: white;
//   border-radius: 12px;
//   box-shadow: 0 2px 8px rgba(0,0,0,0.08);
//   border: 1px solid #e1e8f7;
//   overflow: hidden;
//   position: relative;
//   margin-bottom: 2rem;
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
//   padding: 1.5rem;
//   background: white;
//   border-bottom: 1px solid #e2e8f0;
// }

// .badges-row {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   gap: 1rem;
//   margin-bottom: 1.5rem;
//   flex-wrap: nowrap;
// }

// .badges-left {
//   display: flex;
//   gap: 0.5rem;
//   align-items: center;
//   flex-wrap: wrap;
// }

// .meta-right {
//   display: flex;
//   flex-direction: column;
//   gap: 0.5rem;
//   align-items: flex-end;
// }

// .meta-right .meta-item {
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
//   font-size: 0.875rem;
//   color: #64748b;
// }

// .title-section {
//   display: block;
//   width: 100%;
//   margin-bottom: 1rem;
// }

// .class-info {
//   display: flex;
//   justify-content: center;
//   padding-top: 1rem;
//   border-top: 1px solid #e2e8f0;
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

// .read-badge {
//   background: linear-gradient(135deg, #dcfce7, #bbf7d0);
//   color: #166534;
//   padding: 0.35rem 0.85rem;
//   border-radius: 9999px;
//   font-size: 0.75rem;
//   font-weight: 700;
//   text-transform: uppercase;
//   letter-spacing: 0.025em;
// }

// .announcement-title {
//   font-size: 1.75rem;
//   font-weight: 700;
//   color: #1e293b;
//   margin: 0;
//   line-height: 1.3;
//   word-wrap: break-word;
//   overflow-wrap: break-word;
//   text-align: center;
// }

// .meta-item {
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
// }

// .meta-icon {
//   font-size: 1rem;
// }

// .card-body {
//   padding: 1.5rem;
// }

// .section-heading {
//   font-size: 1rem;
//   font-weight: 700;
//   color: #1e293b;
//   margin-bottom: 0.75rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
// }

// .message-content {
//   background: linear-gradient(135deg, #f8fafc, #f1f5f9);
//   padding: 1.5rem;
//   border-radius: 12px;
//   border-left: 5px solid #3b82f6;
//   color: #475569;
//   line-height: 1.6;
//   font-size: 0.95rem;
//   white-space: pre-wrap;
//   box-shadow: 0 2px 8px rgba(0,0,0,0.04);
// }

// .attachments-section {
//   padding: 1.5rem;
//   background: white;
//   border-top: 1px solid #e2e8f0;
// }

// .attachments-grid {
//   display: grid;
//   gap: 1rem;
// }

// .attachment-card {
//   display: flex;
//   align-items: center;
//   gap: 1rem;
//   padding: 1rem 1.25rem;
//   background: white;
//   border: 2px solid #e2e8f0;
//   border-radius: 12px;
//   text-decoration: none;
//   transition: all 0.3s ease;
//   box-shadow: 0 2px 4px rgba(0,0,0,0.04);
// }

// .attachment-card:hover {
//   border-color: #3b82f6;
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
//   transform: translateX(4px);
// }

// .attachment-icon {
//   font-size: 2rem;
// }

// .attachment-info {
//   flex: 1;
// }

// .attachment-name {
//   font-weight: 600;
//   color: #1e293b;
//   margin-bottom: 0.25rem;
// }

// .attachment-size {
//   font-size: 0.875rem;
//   color: #64748b;
// }

// .download-icon {
//   font-size: 1.5rem;
// }

// .info-box {
//   margin: 1.5rem;
//   padding: 1.5rem;
//   background: linear-gradient(135deg, #eff6ff, #dbeafe);
//   border: 2px solid #93c5fd;
//   border-radius: 12px;
//   display: flex;
//   gap: 1rem;
//   align-items: flex-start;
//   box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
// }

// .info-icon {
//   font-size: 1.5rem;
// }

// .info-content {
//   flex: 1;
// }

// .info-text {
//   color: #1e40af;
//   line-height: 1.6;
//   margin: 0;
//   font-size: 0.875rem;
// }

// .actions-bar {
//   display: flex;
//   justify-content: center;
//   gap: 1rem;
//   margin-top: 2rem;
// }

// .btn-back {
//   background: linear-gradient(135deg, #dbeafe, #bfdbfe);
//   color: #1e40af;
//   border: 1px solid #93c5fd;
//   padding: 0.65rem 1.25rem;
//   border-radius: 8px;
//   font-weight: 600;
//   cursor: pointer;
//   transition: all 0.3s ease;
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   font-size: 0.875rem;
// }

// .btn-back:hover {
//   background: linear-gradient(135deg, #3b82f6, #2563eb);
//   color: white;
//   transform: translateY(-2px);
//   box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
// }

// /* Responsive */
// @media (max-width: 1024px) {
//   .detail-section {
//     margin-left: 80px;
//     width: calc(100% - 80px);
//     padding: 1.5rem 2rem 2.5rem;
//   }
// }

// @media (max-width: 768px) {
//   .detail-section {
//     margin-left: 0;
//     width: 100%;
//     padding: 1.5rem;
//     padding-top: 80px;
//   }

//   .badges-row {
//     flex-direction: column;
//     align-items: flex-start;
//     gap: 1rem;
//   }

//   .meta-right {
//     align-items: flex-start;
//   }

//   .announcement-title {
//     font-size: 1.5rem;
//     text-align: left;
//   }

//   .message-content {
//     font-size: 0.95rem;
//     padding: 1.25rem;
//   }

//   .card-header,
//   .card-body,
//   .attachments-section,
//   .info-box {
//     padding: 1.5rem;
//   }
// }

// @media (max-width: 480px) {
//   .detail-section {
//     padding: 1rem;
//     padding-top: 70px;
//   }

//   .announcement-title {
//     font-size: 1.25rem;
//   }

//   .card-header,
//   .card-body,
//   .attachments-section,
//   .info-box {
//     padding: 1rem;
//   }

//   .back-button,
//   .btn-primary,
//   .btn-back {
//     width: 100%;
//     justify-content: center;
//   }

//   .badges-left {
//     flex-wrap: wrap;
//   }
// }

// /* Scrollbar */
// .detail-section::-webkit-scrollbar {
//   width: 10px;
// }

// .detail-section::-webkit-scrollbar-track {
//   background: #f1f5f9;
//   border-radius: 10px;
// }

// .detail-section::-webkit-scrollbar-thumb {
//   background: linear-gradient(135deg, #3b82f6, #2563eb);
//   border-radius: 10px;
//   transition: background 0.3s ease;
// }

// .detail-section::-webkit-scrollbar-thumb:hover {
//   background: linear-gradient(135deg, #2563eb, #1e40af);
// }
// `;

// export default function StudentAnnouncementDetail() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [announcement, setAnnouncement] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [marking, setMarking] = useState(false);
//   const [notification, setNotification] = useState(null);

//   const showNotification = (message, type = "success") => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 5000);
//   };

//   const loadAnnouncement = async () => {
//     setLoading(true);
//     try {
//       const data = await getAnnouncement(id);
//       const ann = data?.item || data?.data || data;

//       // Verify student has access
//       if (!ann.isPublished) {
//         showNotification("This announcement is not available", "error");
//         navigate("/student/announcements");
//         return;
//       }

//       if (!ann.visibleTo?.includes('student')) {
//         showNotification("You don't have access to this announcement", "error");
//         navigate("/student/announcements");
//         return;
//       }

//       setAnnouncement(ann);

//       // Mark as read automatically when viewing
//       if (!ann.isRead) {
//         await markAsRead(ann);
//       }
//     } catch (e) {
//       console.error('Failed to load announcement', e);
//       showNotification(e?.message || "Failed to load announcement", "error");
//       setAnnouncement(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const markAsRead = async (ann) => {
//     if (marking) return; // Prevent duplicate calls

//     setMarking(true);
//     try {
//       const announcementId = ann.announcementId || ann._id || ann.id;
//       if (!announcementId) {
//         throw new Error('Missing announcement ID');
//       }

//       // Use the same teacher announcement reads API for all announcements (teacher or admin)
//       await markAnnouncementRead(announcementId);

//       // Update local state
//       setAnnouncement(prev => ({ ...prev, isRead: true }));

//       // Silent success - no notification needed for auto-mark
//     } catch (e) {
//       console.warn('Failed to mark as read', e);
//       // Silent failure - don't disrupt user experience
//     } finally {
//       setMarking(false);
//     }
//   };

//   useEffect(() => {
//     const styleElement = document.createElement('style');
//     styleElement.innerHTML = globalStyles;
//     document.head.appendChild(styleElement);
//     return () => document.head.removeChild(styleElement);
//   }, []);

//   useEffect(() => {
//     if (id) {
//       loadAnnouncement();
//     }
//   }, [id]);

//   return (
//     <>
//       <Navbar />
//       <div className="detail-section">
//         {/* Header */}
//         <div className="detail-header">
//           <button onClick={() => navigate("/student/announcements")} className="back-button">
//             ← Back to Announcements
//           </button>
//         </div>

//         {/* Notification */}
//         {notification && (
//           <div className={`notification ${notification.type}`}>
//             {notification.message}
//           </div>
//         )}

//         {/* Main Content */}
//         {loading ? (
//           <div className="loading-container">
//             <div className="loading-spinner"></div>
//             <p>Loading announcement...</p>
//           </div>
//         ) : !announcement ? (
//           <div className="empty-state">
//             <div className="empty-icon">❌</div>
//             <h3>Announcement Not Found</h3>
//             <p>The announcement you're looking for doesn't exist or is no longer available.</p>
//             <button
//               onClick={() => navigate("/student/announcements")}
//               className="btn-primary"
//             >
//               ← Back to Announcements
//             </button>
//           </div>
//         ) : (
//           <>
//             {/* Main Card */}
//             <div className="announcement-detail-card">
//               <div className="card-header">
//                 <div className="badges-row">
//                   <div className="badges-left">
//                     <span className={`badge ${announcement.targetType}`}>
//                       {announcement.targetType === 'school' ? '🏫 School' : `🎓 ${announcement.targetClass || 'Class'}`}
//                     </span>
//                     <span className={`badge priority-${announcement.priority || 'normal'}`}>
//                       {announcement.priority === 'high' ? '🔴' : announcement.priority === 'normal' ? '🟡' : '🟢'}
//                     </span>
//                     {announcement.isRead && (
//                       <span className="read-badge">
//                         ✅ Read
//                       </span>
//                     )}
//                   </div>

//                   <div className="meta-right">
//                     <div className="meta-item">
//                       <span className="meta-icon">👤</span>
//                       <span>By: {announcement.createdByRole === 'admin' ? 'School Admin' : 'Teacher'}</span>
//                     </div>
//                     {announcement.publishedAt && (
//                       <div className="meta-item">
//                         <span className="meta-icon">📅</span>
//                         <span>{new Date(announcement.publishedAt).toLocaleDateString()}</span>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 <div className="title-section">
//                   <h1 className="announcement-title">{announcement.title}</h1>
//                 </div>

//                 {announcement.targetClass && (
//                   <div className="class-info">
//                     <div className="meta-item">
//                       <span className="meta-icon">🎓</span>
//                       <span>Class: {announcement.targetClass}</span>
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div className="card-body">
//                 <h3 className="section-heading">📝 Message</h3>
//                 <div className="message-content">
//                   {announcement.message}
//                 </div>
//               </div>

//               {/* Attachments */}
//               {announcement.attachments && announcement.attachments.length > 0 && (
//                 <div className="attachments-section">
//                   <h3 className="section-heading">📎 Attachments</h3>
//                   <div className="attachments-grid">
//                     {announcement.attachments.map((att, idx) => (
//                       <a
//                         key={idx}
//                         href={att.url}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="attachment-card"
//                       >
//                         <div className="attachment-icon">📄</div>
//                         <div className="attachment-info">
//                           <div className="attachment-name">{att.name}</div>
//                           {att.size && (
//                             <div className="attachment-size">
//                               {(att.size / 1024).toFixed(2)} KB
//                             </div>
//                           )}
//                         </div>
//                         <div className="download-icon">⬇️</div>
//                       </a>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Info Box */}
//               <div className="info-box">
//                 <div className="info-icon">ℹ️</div>
//                 <div className="info-content">
//                   <p className="info-text">
//                     This announcement has been marked as read. Your teacher/admin can see that you've viewed this message.
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Action Buttons */}
//             <div className="actions-bar">
//               <button
//                 onClick={() => navigate("/student/announcements")}
//                 className="btn-back"
//               >
//                 ← Back to All Announcements
//               </button>
//             </div>
//           </>
//         )}
//       </div>
//     </>
//   );
// }
