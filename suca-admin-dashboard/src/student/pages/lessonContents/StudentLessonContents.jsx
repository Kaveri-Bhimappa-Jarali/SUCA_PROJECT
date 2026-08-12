import React, { useEffect, useState } from "react";
import { listLessonContents } from "../../../api/lessonContents";
import StudentLessonContentDetail from "./StudentLessonContentDetail";
import Navbar from "../../components/Navbar";

const globalStyles = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.lesson-contents-section {
  padding: 2rem 2.5rem 3rem;
  margin-left: 300px;
  width: calc(100% - 300px);
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
  transition: margin-left 0.3s ease, width 0.3s ease;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.title {
  font-size: 2rem;
  font-weight: 900;
  color: #102a43;
}

.subtitle {
  color: #627d98;
  margin-top: 0.5rem;
  font-size: 1rem;
}

.btn-secondary {
  background: white;
  color: #3b82f6;
  border: 2px solid #3b82f6;
  padding: 0.65rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #3b82f6;
  color: white;
}

.loading, .error, .empty {
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  text-align: center;
  color: #64748b;
  background: white;
}

.content-grid {
  display: grid;
  gap: 1.2rem;
}

.content-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
  cursor: pointer;
}

.content-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.12);
  border-color: #3b82f6;
}

.card-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  color: #475569;
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}

.card-preview {
  color: #64748b;
  font-size: 0.88rem;
  line-height: 1.5;
}

.badge {
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  background: #e0e7ff;
  color: #3730a3;
}

@media (max-width: 1024px) {
  .lesson-contents-section {
    margin-left: 80px;
    width: calc(100% - 80px);
    padding: 1.5rem 2rem 2.5rem;
  }
}

@media (max-width: 768px) {
  .lesson-contents-section {
    margin-left: 0;
    width: 100%;
    padding: 1.5rem;
    padding-top: 80px;
  }
}
`;

export default function StudentLessonContents() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await listLessonContents({ page: 1, limit: 20 });
        if (mounted) setItems(Array.isArray(data) ? data : (data?.items || data?.data || []));
      } catch (e) {
        if (mounted) setErr(e?.message || "Failed to load lesson contents");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (selectedId) {
    return (
      <>
        <Navbar />
        <StudentLessonContentDetail
          contentId={selectedId}
          onBack={() => setSelectedId(null)}
        />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="lesson-contents-section">
          <div className="loading">Loading...</div>
        </div>
      </>
    );
  }
  if (err) {
    return (
      <>
        <Navbar />
        <div className="lesson-contents-section">
          <div className="error" style={{ color: "#991b1b" }}>{err}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="lesson-contents-section">
        <div className="header">
          <div>
            <div className="title">Lessons / Notes</div>
            <div className="subtitle">Explore lesson notes and learning materials</div>
          </div>
        </div>
        {items.length === 0 ? (
          <div className="empty">No published lesson content available for your class yet.</div>
        ) : (
          <div className="content-grid">
            {items.map((it) => (
              <div
                key={it.contentId || it.id}
                className="content-card"
                onClick={() => setSelectedId(it.contentId || it.id)}
              >
                <div className="card-title">{it.title || "(Untitled)"}</div>
                <div className="card-meta">
                  {it.subject} {it.chapter ? `• ${it.chapter}` : ""} {it.lessonStatus ? `• ${it.lessonStatus}` : ""}
                </div>
                <div className="card-preview">
                  {it.description
                    ? `${String(it.description).slice(0, 120)}${String(it.description).length > 120 ? "..." : ""}`
                    : ((Array.isArray(it.links) && it.links.length) || (Array.isArray(it.files) && it.files.length))
                      ? "Tap to view links/files"
                      : "No additional content"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
