import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "../../components/Navbar2.jsx";
import AdminSidebar from "../../components/Sidebar2.jsx";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

function getAdminToken() {
  const dashboard = (localStorage.getItem("dashboard") || "").toLowerCase();
  const isAdminDashboard =
    dashboard === "admin" || dashboard === "administrator";

  const decodeJwtHeaderAlg = (t) => {
    try {
      const [h] = String(t || "").split(".");
      if (!h) return null;
      const b64 = h.replace(/-/g, "+").replace(/_/g, "/");
      const padded = b64 + "===".slice((b64.length + 3) % 4);
      const json = JSON.parse(atob(padded));
      return json?.alg || null;
    } catch {
      return null;
    }
  };

  let token = (localStorage.getItem("admin_access_token") || "").trim();

  if (!token) {
    const candidate =
      localStorage.getItem("idToken") || localStorage.getItem("token") || "";

    const alg = decodeJwtHeaderAlg(candidate);
    if (!isAdminDashboard || alg === "HS256") {
      token = candidate;
    }
  }

  const authRaw = localStorage.getItem("auth");
  if (!token && authRaw) {
    try {
      const obj = JSON.parse(authRaw);
      const candidate = obj?.token || obj?.idToken || obj?.access_token || "";
      const alg = decodeJwtHeaderAlg(candidate);
      if (!isAdminDashboard || alg === "HS256") token = candidate;
    } catch {}
  }

  if (!token) {
    const candidate = localStorage.getItem("adminToken") || "";
    const alg = decodeJwtHeaderAlg(candidate);
    if (!isAdminDashboard || alg === "HS256") token = candidate;
  }

  token = (token || "").trim();
  if (token.toLowerCase().startsWith("bearer ")) token = token.slice(7).trim();
  return token;
}

function formatFastApiError(data) {
  if (!data) return "Request failed";
  if (typeof data === "string") return data;
  if (data.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((e) => {
          const loc = Array.isArray(e.loc) ? e.loc.join(".") : "";
          return `${loc}: ${e.msg}`;
        })
        .join(" | ");
    }
  }
  try {
    return JSON.stringify(data);
  } catch {
    return "Request failed";
  }
}
const buildAttachmentHref = (u) => {
  if (!u) return "";
  // already full URL
  if (/^https?:\/\//i.test(u)) return u;
  // force backend URL (NOT React app)
  return `${API_BASE}${u.startsWith("/") ? u : `/${u}`}`;
};

const globalStyles = `
* { box-sizing: border-box; margin: 0; padding: 0; }

.admin-announcement-view {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.admin-announcement-view .welcome-section {
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.admin-announcement-view .welcome-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.admin-announcement-view .welcome-subtitle {
  margin: 0.35rem 0 0;
  color: #64748b;
  font-size: 1.05rem;
}

.admin-announcement-view .back-btn {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 0.65rem 1rem;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  transition: all 0.2s ease;
}

.admin-announcement-view .back-btn:hover {
  background: #e2e8f0;
  transform: translateX(-2px);
}

.admin-announcement-view .notification {
  border-radius: 12px;
  padding: 1rem 1.1rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.admin-announcement-view .notification.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.admin-announcement-view .announcement-detail-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
  margin-bottom: 2rem;
}

.admin-announcement-view .card-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid #e2e8f0;
}

.admin-announcement-view .announcement-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
}

.admin-announcement-view .badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.admin-announcement-view .badge {
  padding: 0.35rem 0.85rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.admin-announcement-view .badge.school { background: #dbeafe; color: #1e40af; }
.admin-announcement-view .badge.class { background: #dcfce7; color: #166534; }
.admin-announcement-view .badge.published { background: #dcfce7; color: #166534; }
.admin-announcement-view .badge.draft { background: #f1f5f9; color: #475569; }
.admin-announcement-view .badge.priority-high { background: #fee2e2; color: #991b1b; }
.admin-announcement-view .badge.priority-normal { background: #fef3c7; color: #92400e; }
.admin-announcement-view .badge.priority-low { background: #e0e7ff; color: #3730a3; }
.admin-announcement-view .badge.student { background: #dbeafe; color: #1e40af; }
.admin-announcement-view .badge.parent { background: #fce7f3; color: #9f1239; }
.admin-announcement-view .badge.teacher { background: #dcfce7; color: #166534; }
.admin-announcement-view .badge.admin,
.admin-announcement-view .badge.administrator { background: #fef3c7; color: #92400e; }

.admin-announcement-view .card-body {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.admin-announcement-view .message-section h3,
.admin-announcement-view .attachments-section h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 0.75rem;
}

.admin-announcement-view .message-text {
  color: #475569;
  line-height: 1.7;
  font-size: 1.0625rem;
  white-space: pre-wrap;
}

.admin-announcement-view .attachments-section {
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.admin-announcement-view .attachments-empty {
  color: #64748b;
  font-style: italic;
}

.admin-announcement-view .info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.admin-announcement-view .info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.admin-announcement-view .info-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
}

.admin-announcement-view .info-value {
  font-size: 1rem;
  color: #1e293b;
  font-weight: 500;
}

.admin-announcement-view .reads-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
}

.admin-announcement-view .section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1.5rem;
}

.admin-announcement-view .stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.admin-announcement-view .stat-card {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.admin-announcement-view .stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.admin-announcement-view .stat-label {
  font-size: 0.875rem;
  text-transform: uppercase;
  opacity: 0.9;
  font-weight: 600;
}

.admin-announcement-view .table-container {
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  overflow: auto;
}

.admin-announcement-view .reads-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 650px;
}

.admin-announcement-view .reads-table thead {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
}

.admin-announcement-view .reads-table th {
  padding: 1rem 1.25rem;
  text-align: left;
  font-weight: 700;
  color: #1e293b;
  border-bottom: 2px solid #e2e8f0;
  font-size: 0.875rem;
  text-transform: uppercase;
}

.admin-announcement-view .reads-table td {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  color: #475569;
  font-size: 0.9375rem;
}

.admin-announcement-view .reads-table tbody tr:hover {
  background: linear-gradient(135deg, #f8fafc, white);
}

.admin-announcement-view .empty-reads {
  text-align: center;
  padding: 3rem 2rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 8px;
  border: 2px dashed #cbd5e1;
}

.admin-announcement-view .empty-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.admin-announcement-view .loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem;
  gap: 1rem;
}

.admin-announcement-view .loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .admin-announcement-view { padding: 1.25rem; }
  .admin-announcement-view .welcome-title { font-size: 2rem; }
}
`;

export default function AdminAnnouncementView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  async function adminFetch(path, opts = {}) {
    const token = getAdminToken();

    if (!token) {
      throw new Error("Admin token missing. Please log in as Admin.");
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...opts,
      headers: {
        ...(opts.headers || {}),
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text || null;
    }

    if (res.status === 401) {
      throw new Error(
        formatFastApiError(data) || "Unauthorized - Please login as admin",
      );
    }

    if (!res.ok) {
      throw new Error(
        formatFastApiError(data) || `Request failed (${res.status})`,
      );
    }

    return data;
  }

  async function load() {
    setLoading(true);
    setErr("");

    try {
      const data = await adminFetch(`/api/admin/announcements/${id}`);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // const attachments = Array.isArray(item?.attachments) ? item.attachments : [];
  // ✅ Normalize attachments from any possible backend shape
  const rawAttachments =
    item?.attachments ??
    item?.files ??
    item?.uploadedFiles ??
    item?.uploads ??
    item?.attachmentFiles ??
    [];

  const normalizedAttachments = (
    Array.isArray(rawAttachments) ? rawAttachments : []
  )
    .map((a) => {
      // if backend stores string URLs
      if (typeof a === "string") {
        const url = a;
        const name = url.split("/").pop() || "Attachment";
        return { name, url };
      }

      // if backend stores object
      const url =
        a?.url ||
        a?.fileUrl ||
        a?.downloadUrl ||
        a?.publicUrl ||
        a?.path ||
        a?.location ||
        "";

      const name =
        a?.name ||
        a?.filename ||
        a?.originalName ||
        (typeof url === "string" && url ? url.split("/").pop() : "") ||
        "Attachment";

      return { name, url };
    })
    .filter((x) => x.name || x.url);

  useEffect(() => {
    async function loadReads() {
      if (!item?.announcementId) return;

      setReadsLoading(true);
      try {
        const data = await adminFetch(
          `/api/announcement-reads?announcementId=${item.announcementId}`,
        );

        const list = Array.isArray(data) ? data : data?.data || [];
        setReads(list);

        const stats = {
          total: list.length,
          byRole: list.reduce((acc, read) => {
            acc[read.role] = (acc[read.role] || 0) + 1;
            return acc;
          }, {}),
        };
        setReadStats(stats);
      } catch (e) {
        showNotification(e?.message || "Unable to load read receipts", "error");
        setReads([]);
      } finally {
        setReadsLoading(false);
      }
    }

    loadReads();
  }, [item?.announcementId]);

  return (
    <div className="dashboard-container">
      <AdminNavbar onMenu={() => setSidebarOpen(true)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="admin-announcement-view">
          {/* Welcome Section with Back Button */}
          <div className="welcome-section">
            <div>
              <h1 className="welcome-title">📋 Announcement Details</h1>
              <p className="welcome-subtitle">
                View announcement information and read receipts
              </p>
            </div>
            <button
              onClick={() => navigate("/admin/announcements")}
              className="back-btn"
            >
              ← Back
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
                    <span className={`badge ${item?.targetType || "school"}`}>
                      {item?.targetType === "class"
                        ? `🎓 ${item?.targetClass || "Class"}`
                        : "🏫 School"}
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
                  {/* <div className="attachments-section">
                    <h3>📎 Attachments</h3>
                    {attachments.length === 0 ? (
                      <p className="attachments-empty">No attachments.</p>
                    ) : (
                      <ul>
                        {attachments.map((a, idx) => {
                          const name = a?.name || `Attachment ${idx + 1}`;
                          const url = a?.url || "";
                          return (
                            <li key={idx}>
                              {url ? (
                                <a href={url} target="_blank" rel="noreferrer">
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
                  </div> */}
                  {/* ✅ Attachments */}
                  <div className="attachments-section">
                    <h3>📎 Attachments</h3>

                    {normalizedAttachments.length === 0 ? (
                      <p className="attachments-empty">No attachments.</p>
                    ) : (
                      <ul>
                        {normalizedAttachments.map((f, idx) => (
                          <li key={`${f.name}-${idx}`}>
                            {f.url ? (
                              <a
                                href={buildAttachmentHref(f.url)}
                                target="_blank"
                                rel="noreferrer"
                              >
                                📎 {f.name}
                              </a>
                            ) : (
                              <span>📎 {f.name}</span>
                            )}
                          </li>
                        ))}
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
                        {item?.createdByRole || "-"}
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

              {/* Read Receipts Section */}
              <div className="reads-section">
                <h2 className="section-title">👁️ Read Receipts</h2>

                {readsLoading ? (
                  <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading read receipts...</p>
                  </div>
                ) : (
                  <>
                    {/* Stats Cards */}
                    {readStats && (
                      <div className="stats-grid">
                        <div className="stat-card">
                          <div className="stat-value">{readStats.total}</div>
                          <div className="stat-label">Total Reads</div>
                        </div>
                        {Object.entries(readStats.byRole).map(
                          ([role, count]) => (
                            <div
                              key={role}
                              className="stat-card"
                              style={{
                                background:
                                  "linear-gradient(135deg, #10b981, #059669)",
                              }}
                            >
                              <div className="stat-value">{count}</div>
                              <div className="stat-label">{role}s</div>
                            </div>
                          ),
                        )}
                      </div>
                    )}

                    {/* Reads Table */}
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
                            </tr>
                          </thead>
                          <tbody>
                            {reads.map((r) => (
                              <tr
                                key={r._id || `${r.userId}-${r.announcementId}`}
                              >
                                <td>{r.userId}</td>
                                <td>
                                  <span
                                    className={`badge ${String(r.role || "").toLowerCase()}`}
                                  >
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
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="empty-reads">
              <div className="empty-icon">❌</div>
              <p>Announcement not found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
