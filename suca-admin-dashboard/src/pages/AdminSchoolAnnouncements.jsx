import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/Navbar2.jsx";
import AdminSidebar from "../components/Sidebar2.jsx";

const adminAnnouncementStyles = `
* { box-sizing: border-box; margin: 0; padding: 0; }

.admin-announcements {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-header {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.admin-announcements .page-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}

.admin-announcements .gradient-text {
  background: linear-gradient(135deg, #fff, #dbeafe);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.admin-announcements .header-actions {
  display: flex;
  gap: 0.75rem;
}

.admin-announcements .btn-create {
  background: rgba(255, 255, 255, 0.95);
  color: #2563eb;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.admin-announcements .btn-create:hover {
  background: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.admin-announcements .btn-refresh {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.admin-announcements .btn-refresh:hover {
  background: rgba(255, 255, 255, 0.3);
}

.main-content {
  max-width: 1400px;
  margin: 2rem auto;
  padding: 0 2rem 2rem;
  min-height: calc(100vh - 200px);
}

.admin-announcements .notification {
  padding: 1rem 2rem;
  border-radius: 0.75rem;
  font-weight: 500;
  animation: slideIn 0.3s ease;
  margin-bottom: 1rem;
}

.admin-announcements .notification.success {
  background: #dcfce7;
  color: #166534;
  border: 2px solid #86efac;
}

.admin-announcements .notification.error {
  background: #fee2e2;
  color: #991b1b;
  border: 2px solid #fca5a5;
}

@keyframes slideIn {
  from { transform: translateY(-1rem); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.admin-announcements .create-card {
  background: linear-gradient(135deg, #f8fafc, white);
  border-radius: 1rem;
  padding: 2rem;
  border: 2px solid #e2e8f0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  transition: all 0.3s;
}

.admin-announcements .create-card:hover {
  border-color: #2563eb;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.admin-announcements .create-title {
  margin: 0 0 1.25rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

.admin-announcements .field {
  width: 100%;
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  border: 2px solid #e2e8f0;
  outline: none;
  font-size: 1rem;
  margin-bottom: 1rem;
  font-family: inherit;
  transition: all 0.2s;
}

.admin-announcements .field:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.admin-announcements .btn-primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: white;
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
  width: 100%;
}

.admin-announcements .btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
}

.admin-announcements .btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.admin-announcements .section-title {
  margin: 0 0 1.5rem;
  color: #1e293b;
  font-size: 1.5rem;
  font-weight: 700;
}

.admin-announcements .announcements-grid {
  display: grid;
  gap: 1.5rem;
}

.admin-announcements .announcement-card {
  background: linear-gradient(135deg, #f8fafc, white);
  border: 2px solid #e2e8f0;
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.3s;
}

.admin-announcements .announcement-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: #2563eb;
}

.admin-announcements .card-top {
  margin-bottom: 1rem;
}

.admin-announcements .card-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.75rem;
}

.admin-announcements .badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.admin-announcements .badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.admin-announcements .badge.school { background: #dbeafe; color: #1e40af; }
.admin-announcements .badge.class { background: #dcfce7; color: #166534; }
.admin-announcements .badge.published { background: #dcfce7; color: #166534; }
.admin-announcements .badge.draft { background: #f1f5f9; color: #475569; }
.admin-announcements .badge.priority-high { background: #fee2e2; color: #991b1b; }
.admin-announcements .badge.priority-normal { background: #fef3c7; color: #92400e; }
.admin-announcements .badge.priority-low { background: #e0e7ff; color: #3730a3; }

.admin-announcements .card-message {
  color: #475569;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.admin-announcements .card-meta {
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

.admin-announcements .card-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.admin-announcements .action-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
  flex: 1;
}

.admin-announcements .action-btn.reads {
  background: #e0e7ff;
  color: #3730a3;
}

.admin-announcements .action-btn.reads:hover {
  background: #6366f1;
  color: white;
}

.admin-announcements .action-btn.publish {
  background: #dcfce7;
  color: #166534;
}

.admin-announcements .action-btn.publish:hover {
  background: #16a34a;
  color: white;
}

.admin-announcements .action-btn.delete {
  background: #fee2e2;
  color: #991b1b;
}

.admin-announcements .action-btn.delete:hover {
  background: #dc2626;
  color: white;
}

.admin-announcements .loading-state,
.admin-announcements .empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.admin-announcements .spinner {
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

.admin-announcements .loading-state p {
  color: #64748b;
  font-size: 1.125rem;
}

.admin-announcements .empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.admin-announcements .empty-state h3 {
  font-size: 1.5rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.admin-announcements .empty-state p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .admin-announcements .header-actions {
    width: 100%;
  }

  .admin-announcements .btn-create,
  .admin-announcements .btn-refresh {
    flex: 1;
  }

  .main-content {
    padding: 0 1.25rem 2rem;
  }
}
`;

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

  // 1) Strong preference: dedicated admin token key
  let token = (localStorage.getItem("admin_access_token") || "").trim();

  // 2) Fallback for older builds: idToken/token, but only if it looks like our HS256 admin JWT.
  if (!token) {
    const candidate =
      localStorage.getItem("idToken") || localStorage.getItem("token") || "";

    const alg = decodeJwtHeaderAlg(candidate);
    if (!isAdminDashboard || alg === "HS256") {
      token = candidate;
    } else if (candidate) {
      // Likely a Firebase ID token (RS256) being used for admin endpoints.
      console.warn(
        "[ADMIN] Ignoring non-HS256 token for admin dashboard. alg=",
        alg,
      );
    }
  }

  // Try parsing auth json if present
  const authRaw = localStorage.getItem("auth");
  if (!token && authRaw) {
    try {
      const obj = JSON.parse(authRaw);
      const candidate = obj?.token || obj?.idToken || obj?.access_token || "";
      const alg = decodeJwtHeaderAlg(candidate);
      if (!isAdminDashboard || alg === "HS256") token = candidate;
    } catch {}
  }

  // Try other common storage keys
  if (!token) {
    const candidate = localStorage.getItem("adminToken") || "";
    const alg = decodeJwtHeaderAlg(candidate);
    if (!isAdminDashboard || alg === "HS256") token = candidate;
  }

  // Debug: log all localStorage keys
  if (!token) {
    console.warn(
      "No admin token found. Available localStorage keys:",
      Object.keys(localStorage),
    );
  }

  token = (token || "").trim();
  if (token.toLowerCase().startsWith("bearer ")) token = token.slice(7).trim();
  return token;
}

function formatFastApiError(data) {
  // FastAPI validation errors are usually: { detail: [ {loc,msg,type}, ... ] }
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

export default function AdminSchoolAnnouncements() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [attachmentsFiles, setAttachmentsFiles] = useState([]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const tokenExists = useMemo(() => !!getAdminToken(), [err]);

  // async function adminFetch(path, opts = {}) {
  //   const token = getAdminToken();
  //   console.log("[ADMIN] token exists?", !!token, "path:", path);

  //   if (!token) {
  //     throw new Error(
  //       "Admin token missing or not an admin JWT. Please log in again as Admin/Administrator.",
  //     );
  //   }

  //   const res = await fetch(`${API_BASE}${path}`, {
  //     ...opts,
  //     headers: {
  //       ...(opts.headers || {}),
  //       Authorization: `Bearer ${token}`,
  //       "Content-Type": "application/json",
  //     },
  //   });

  //   const text = await res.text();
  //   let data;
  //   try {
  //     data = text ? JSON.parse(text) : null;
  //   } catch {
  //     data = text || null;
  //   }

  //   if (res.status === 401) {
  //     throw new Error(
  //       formatFastApiError(data) || "Unauthorized - Please login as admin",
  //     );
  //   }

  //   if (!res.ok) {
  //     throw new Error(
  //       formatFastApiError(data) || `Request failed (${res.status})`,
  //     );
  //   }

  //   return data;
  // }
  async function adminFetch(path, opts = {}) {
    const token = getAdminToken();
    if (!token) {
      throw new Error(
        "Admin token missing. Please log in again as Admin/Administrator.",
      );
    }

    const isFormData = opts.body instanceof FormData;

    const res = await fetch(`${API_BASE}${path}`, {
      ...opts,
      headers: {
        ...(opts.headers || {}),
        Authorization: `Bearer ${token}`,
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
      },
    });

    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text || null;
    }

    if (res.status === 401)
      throw new Error(formatFastApiError(data) || "Unauthorized");
    if (!res.ok)
      throw new Error(
        formatFastApiError(data) || `Request failed (${res.status})`,
      );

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
    styleElement.innerHTML = adminAnnouncementStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    loadAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createDraft() {
    setErr("");
    try {
      // ✅ Keep payload minimal and matching what your Postman success used
      const payload = {
        title: title.trim(),
        message: message.trim(),
        targetType: "school",
        targetClass: null,
        visibleTo: ["student", "teacher", "parent"], // Visible to everyone
        priority: "normal",
        attachments: [],
      };

      await adminFetch("/api/admin/announcements", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setTitle("");
      setMessage("");
      await loadAnnouncements();
    } catch (e) {
      setErr(e?.message || String(e));
    }
  }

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
        <div className="admin-announcements">
          {/* Header */}
          <header className="page-header">
            <div className="header-content">
              <h1 className="page-title">
                📢 <span className="gradient-text">School Announcements</span>
              </h1>
              <div className="header-actions">
                <button
                  className="btn-create"
                  onClick={() => {
                    const el = document.getElementById("admin-create-draft");
                    if (el)
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  ✏️ Create Draft
                </button>
                <button className="btn-refresh" onClick={loadAnnouncements}>
                  🔄 Refresh
                </button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="main-content">
            {!tokenExists && (
              <div className="notification error">
                ⚠️ Admin authentication required — please log in as
                Admin/Administrator.
              </div>
            )}

            {err && <div className="notification error">{err}</div>}

            <div id="admin-create-draft" className="create-card">
              <h2 className="create-title">Create Draft</h2>

              <input
                className="field"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <textarea
                className="field"
                rows={6}
                placeholder="Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <button
                className="btn-primary"
                onClick={createDraft}
                disabled={!title.trim() || !message.trim() || !getAdminToken()}
              >
                Create Draft
              </button>
            </div>

            <h2 className="section-title">All Announcements</h2>

            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading announcements...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No Announcements Yet</h3>
                <p>Create your first school-wide announcement draft above</p>
              </div>
            ) : (
              <div className="announcements-grid">
                {items.map((a) => {
                  const id = a.announcementId || a._id;
                  return (
                    <div key={id} className="announcement-card">
                      <div className="card-top">
                        <h3 className="card-title">
                          {a?.title || "(No title)"}
                        </h3>
                        <div className="badges">
                          <span
                            className={`badge ${a?.targetType || "school"}`}
                          >
                            {a?.targetType === "class"
                              ? `🎓 ${a?.targetClass || "Class"}`
                              : "🏫 School"}
                          </span>
                          <span
                            className={`badge priority-${a?.priority || "normal"}`}
                          >
                            {a?.priority === "high"
                              ? "🔴 High"
                              : a?.priority === "normal"
                                ? "🟡 Normal"
                                : "🟢 Low"}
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
                        {a.isPublished && (
                          <button
                            onClick={() =>
                              navigate(
                                `/admin/announcements/${a.announcementId || a._id}`,
                              )
                            }
                            className="action-btn reads"
                            title="View announcement details and read receipts"
                          >
                            👁️ View
                          </button>
                        )}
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
          </main>
        </div>
      </div>
    </div>
  );
}
