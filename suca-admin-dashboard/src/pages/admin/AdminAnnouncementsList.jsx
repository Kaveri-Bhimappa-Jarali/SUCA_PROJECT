import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const globalStyles = `
.admin-announcements-list {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.admin-announcements-list .welcome-section {
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.admin-announcements-list .welcome-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.admin-announcements-list .welcome-subtitle {
  margin: 0.35rem 0 0;
  color: #64748b;
  font-size: 1.05rem;
}

.admin-announcements-list .header-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.admin-announcements-list .btn-create,
.admin-announcements-list .btn-refresh {
  border: none;
  border-radius: 10px;
  padding: 0.75rem 1.1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.admin-announcements-list .btn-create {
  color: white;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 8px 22px rgba(59, 130, 246, 0.25);
}

.admin-announcements-list .btn-refresh {
  color: #1e293b;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}

.admin-announcements-list .btn-create:hover,
.admin-announcements-list .btn-refresh:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.10);
}

.admin-announcements-list .notification {
  border-radius: 12px;
  padding: 1rem 1.1rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.admin-announcements-list .notification.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.admin-announcements-list .notification.success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.admin-announcements-list .announcements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1rem;
}

.admin-announcements-list .announcement-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.admin-announcements-list .announcement-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
}

.admin-announcements-list .card-top {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  align-items: flex-start;
}

.admin-announcements-list .card-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
}

.admin-announcements-list .badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.admin-announcements-list .badge {
  padding: 0.32rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.admin-announcements-list .badge.school { background: #dbeafe; color: #1e40af; }
.admin-announcements-list .badge.class { background: #dcfce7; color: #166534; }
.admin-announcements-list .badge.published { background: #dcfce7; color: #166534; }
.admin-announcements-list .badge.draft { background: #f1f5f9; color: #475569; }
.admin-announcements-list .badge.priority-high { background: #fee2e2; color: #991b1b; }
.admin-announcements-list .badge.priority-normal { background: #fef3c7; color: #92400e; }
.admin-announcements-list .badge.priority-low { background: #e0e7ff; color: #3730a3; }

.admin-announcements-list .card-message {
  margin: 0;
  color: #475569;
  line-height: 1.65;
  white-space: pre-wrap;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.admin-announcements-list .card-meta {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  color: #64748b;
  font-size: 0.875rem;
}

.admin-announcements-list .card-actions {
  margin-top: 0.25rem;
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.admin-announcements-list .action-btn {
  border: none;
  border-radius: 10px;
  padding: 0.65rem 0.9rem;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.admin-announcements-list .action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(15, 23, 42, 0.12);
}

.admin-announcements-list .action-btn.view { background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe; }
.admin-announcements-list .action-btn.publish { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
.admin-announcements-list .action-btn.delete { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }

.admin-announcements-list .empty-state {
  background: linear-gradient(135deg, #f8fafc, white);
  border: 2px dashed #cbd5e1;
  border-radius: 16px;
  padding: 2.25rem;
  text-align: center;
  color: #64748b;
}

.admin-announcements-list .empty-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
.admin-announcements-list .empty-title { font-weight: 800; color: #0f172a; margin: 0.5rem 0; font-size: 1.25rem; }

.admin-announcements-list .loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem;
  gap: 1rem;
}

.admin-announcements-list .loading-spinner {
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
  .admin-announcements-list { padding: 1.25rem; }
  .admin-announcements-list .welcome-title { font-size: 2rem; }
}
`;

export default function AdminAnnouncementsList() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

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

  async function loadAnnouncements() {
    setErr("");
    setLoading(true);
    try {
      const data = await adminFetch("/api/admin/announcements?limit=50&skip=0");
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setItems([]);
      setErr(e?.message || String(e));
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
    loadAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function publishAnnouncement(id) {
    setErr("");
    try {
      await adminFetch(`/api/admin/announcements/${id}/publish`, {
        method: "POST",
      });
      await loadAnnouncements();
    } catch (e) {
      setErr(e?.message || String(e));
    }
  }

  async function deleteAnnouncement(id) {
    if (!window.confirm("Delete this announcement?")) return;
    setErr("");
    try {
      await adminFetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
      await loadAnnouncements();
    } catch (e) {
      setErr(e?.message || String(e));
    }
  }

  return (
    <div className="dashboard-container">
      <AdminNavbar onMenu={() => setSidebarOpen(true)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="admin-announcements-list">
          <div className="welcome-section">
            <div>
              <h1 className="welcome-title">📢 School Announcements</h1>
              <p className="welcome-subtitle">
                View and manage all school-wide announcements
              </p>
            </div>
            <div className="header-actions">
              <button
                className="btn-create"
                onClick={() => navigate("/admin/announcements/create")}
              >
                ✏️ Create New
              </button>
              <button className="btn-refresh" onClick={loadAnnouncements}>
                🔄 Refresh
              </button>
            </div>
          </div>

          {err && <div className="notification error">{err}</div>}

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading announcements...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3 className="empty-title">No announcements yet</h3>
              <p>Create your first school-wide announcement to get started</p>
            </div>
          ) : (
            <div className="announcements-grid">
              {items.map((a) => {
                const id = a.announcementId || a._id;
                return (
                  <div key={id} className="announcement-card">
                    <div className="card-top">
                      <div>
                        <h3 className="card-title">
                          {a?.title || "(No title)"}
                        </h3>
                      </div>

                      <div className="badges">
                        <span className={`badge ${a?.targetType || "school"}`}>
                          {a?.targetType === "class"
                            ? `🎓 ${a?.targetClass || "Class"}`
                            : "🏫 School"}
                        </span>
                        <span
                          className={`badge priority-${a?.priority || "normal"}`}
                        >
                          {a?.priority === "high"
                            ? "🔴"
                            : a?.priority === "normal"
                              ? "🟡"
                              : "🟢"}
                        </span>
                        <span
                          className={`badge ${a?.isPublished ? "published" : "draft"}`}
                        >
                          {a?.isPublished ? "✅ Published" : "📝 Draft"}
                        </span>
                      </div>
                    </div>

                    <p className="card-message">{a?.message || ""}</p>

                    <div className="card-meta">
                      <small>🎯 Target: {a?.targetType || "-"}</small>
                      {a?.targetClass && (
                        <small>🎓 Class: {a.targetClass}</small>
                      )}
                      {a?.createdAt && (
                        <small>
                          ⏰ {new Date(a.createdAt).toLocaleDateString()}
                        </small>
                      )}
                    </div>

                    <div className="card-actions">
                      <button
                        onClick={() => navigate(`/admin/announcements/${id}`)}
                        className="action-btn view"
                      >
                        View Details
                      </button>
                      {!a.isPublished && (
                        <button
                          onClick={() => publishAnnouncement(id)}
                          className="action-btn publish"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => deleteAnnouncement(id)}
                        className="action-btn delete"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
