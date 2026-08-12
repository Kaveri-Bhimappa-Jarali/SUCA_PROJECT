import { useEffect, useMemo, useState } from "react";
import {
  deleteLessonContent,
  listLessonContents,
  setLessonStatus,
  updateLessonContent,
} from "../../../api/lessonContents";
import CreateLessonContent from "./CreateLessonContent";
import EditLessonContent from "./EditLessonContent";
import Navbar from "../../../student/components/Navbar";

const globalStyles = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.lesson-contents-section {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
}

.lesson-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}

.lesson-title {
  font-size: 2.25rem;
  font-weight: 900;
  color: #102a43;
  letter-spacing: -0.02em;
}

.lesson-subtitle {
  margin-top: 6px;
  color: #627d98;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.3);
}

.btn-secondary {
  background: white;
  color: #2563eb;
  border: 2px solid #2563eb;
  padding: 0.7rem 1.4rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #2563eb;
  color: white;
}

.filters {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
  align-items: end;
}

.input {
  width: 100%;
  padding: 0.65rem 0.8rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
  outline: none;
}

.input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
}

.notification {
  margin-bottom: 1rem;
  padding: 0.85rem 1.2rem;
  border-radius: 10px;
  font-weight: 600;
}

.notification.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #86efac;
}

.notification.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.loading {
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  text-align: center;
  color: #64748b;
}

.empty {
  padding: 2rem;
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  text-align: center;
  color: #64748b;
}

.content-grid {
  display: grid;
  gap: 1rem;
}

.content-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.content-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.content-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1rem;
  color: #475569;
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}

.badge {
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}

.badge.published {
  background: #dcfce7;
  color: #166534;
}

.badge.draft {
  background: #f1f5f9;
  color: #475569;
}

.badge.status {
  background: #e0e7ff;
  color: #3730a3;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-small {
  padding: 0.45rem 0.8rem;
  border-radius: 8px;
  border: none;
  font-size: 0.85rem;
  cursor: pointer;
  font-weight: 600;
}

.btn-edit { background: #dbeafe; color: #1e40af; }
.btn-edit:hover { background: #bfdbfe; }
.btn-toggle { background: #fef3c7; color: #92400e; }
.btn-toggle:hover { background: #fde68a; }
.btn-status { background: #ede9fe; color: #5b21b6; }
.btn-status:hover { background: #ddd6fe; }
.btn-delete { background: #fee2e2; color: #991b1b; }
.btn-delete:hover { background: #fecaca; }

@media (max-width: 768px) {
  .lesson-contents-section { padding: 1.5rem; }
  .lesson-title { font-size: 1.8rem; }
}
`;

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString();
}

export default function TeacherLessonContents({ setView: setViewProp, contentId: contentIdProp }) {
  const [view, setView] = useState("list");
  const [activeId, setActiveId] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [filters, setFilters] = useState({ class: "", subject: "" });

  const contentId = contentIdProp || activeId;

  const setViewSafe = (next, id) => {
    if (typeof setViewProp === "function") {
      setViewProp(next, id);
      return;
    }
    setView(next);
    setActiveId(id || null);
  };

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  const queryParams = useMemo(
    () => ({
      page: 1,
      limit: 50,
      class: filters.class || undefined,
      subject: filters.subject || undefined,
    }),
    [filters]
  );

  async function load() {
    setLoading(true);
    try {
      const data = await listLessonContents(queryParams);
      const arr = Array.isArray(data) ? data : data?.items || data?.data || [];
      setItems(arr);
    } catch (e) {
      setItems([]);
      setNotification({ type: "error", message: e?.message || "Failed to load contents" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [queryParams]);

  const handleTogglePublish = async (item) => {
    try {
      await updateLessonContent(item.contentId, { isPublished: !item.isPublished });
      setNotification({ type: "success", message: "Publish status updated" });
      await load();
    } catch (e) {
      setNotification({ type: "error", message: e?.message || "Failed to update publish status" });
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.lessonStatus === "completed" ? "planned" : "completed";
    try {
      await setLessonStatus(item.contentId, nextStatus);
      setNotification({ type: "success", message: "Lesson status updated" });
      await load();
    } catch (e) {
      setNotification({ type: "error", message: e?.message || "Failed to update status" });
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm("Delete this content?")) return;
    try {
      await deleteLessonContent(item.contentId);
      setNotification({ type: "success", message: "Content deleted" });
      await load();
    } catch (e) {
      const msg = (e?.message || "").toLowerCase();
      if (msg.includes("403") || msg.includes("not allowed") || msg.includes("forbidden")) {
        setNotification({ type: "error", message: "You are not allowed to delete this content." });
      } else {
        setNotification({ type: "error", message: e?.message || "Delete failed" });
      }
    }
  };

  const handleCreated = async (created) => {
    setNotification({ type: "success", message: "Content created successfully" });
    if (created && created.contentId) {
      setItems((prev) => [created, ...prev.filter((item) => item.contentId !== created.contentId)]);
      return;
    }
    await load();
  };

  if (view === "create") {
    return (
      <>
        <Navbar />
        <CreateLessonContent
          onBack={() => setViewSafe("list")}
          onCreated={handleCreated}
          setView={setViewSafe}
        />
      </>
    );
  }

  if (view === "edit") {
    if (!contentId) {
      return (
        <div className="lesson-contents-section">
          <div className="notification error">Missing content id</div>
          <button className="btn-secondary" onClick={() => setViewSafe("list")}>
            Back
          </button>
        </div>
      );
    }
    return (
      <>
        <Navbar />
        <EditLessonContent
          contentId={contentId}
          onBack={() => setViewSafe("list")}
          setView={setViewSafe}
        />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="lesson-contents-section">
      <div className="lesson-header">
        <div>
          <h1 className="lesson-title">Lesson Contents</h1>
          <p className="lesson-subtitle">Manage lessons, notes, and content items</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => setViewSafe("create")}>
            Create
          </button>
          <button className="btn-secondary" onClick={load}>
            Refresh
          </button>
        </div>
      </div>

      {notification && (
        <div className={`notification ${notification.type}`}>{notification.message}</div>
      )}

      <div className="filters">
        <div className="filters-grid">
          <div>
            <label>Class</label>
            <input
              className="input"
              value={filters.class}
              onChange={(e) => setFilters((f) => ({ ...f, class: e.target.value }))}
              placeholder="e.g. 10A"
            />
          </div>
          <div>
            <label>Subject</label>
            <input
              className="input"
              value={filters.subject}
              onChange={(e) => setFilters((f) => ({ ...f, subject: e.target.value }))}
              placeholder="e.g. Math"
            />
          </div>
          <div>
            <button className="btn-secondary" onClick={() => setFilters({ class: "", subject: "" })}>
              Clear
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading lesson contents...</div>
      ) : items.length === 0 ? (
        <div className="empty">No lesson contents found.</div>
      ) : (
        <div className="content-grid">
          {items.map((item) => (
            <div className="content-card" key={item.contentId}>
              <div className="content-title">{item.title || "(No title)"}</div>
              <div className="content-meta">
                <span>Class: {item.class}</span>
                <span>Subject: {item.subject}</span>
                <span className="badge status">{item.lessonStatus}</span>
                <span className={`badge ${item.isPublished ? "published" : "draft"}`}>
                  {item.isPublished ? "Published" : "Draft"}
                </span>
                <span>Updated: {formatDate(item.updatedAt)}</span>
              </div>
              <div className="card-actions">
                <button className="btn-small btn-edit" onClick={() => setViewSafe("edit", item.contentId)}>
                  Edit
                </button>
                <button className="btn-small btn-toggle" onClick={() => handleTogglePublish(item)}>
                  Toggle Publish
                </button>
                <button className="btn-small btn-status" onClick={() => handleToggleStatus(item)}>
                  Mark {item.lessonStatus === "completed" ? "Planned" : "Completed"}
                </button>
                <button className="btn-small btn-delete" onClick={() => handleDelete(item)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </>
  );
}
