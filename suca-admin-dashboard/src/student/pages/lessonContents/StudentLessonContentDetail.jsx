import React, { useEffect, useState } from "react";
import { getLessonContent } from "../../../api/lessonContents";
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

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  color: #475569;
  font-size: 0.95rem;
  margin-top: 0.5rem;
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

.section-title {
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
  font-weight: 700;
  color: #1e293b;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chip {
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
  font-size: 0.8rem;
  font-weight: 600;
}

.list {
  display: grid;
  gap: 0.6rem;
}

.link {
  color: #2563eb;
  text-decoration: none;
  font-weight: 600;
}

.file-row {
  display: grid;
  gap: 0.25rem;
  padding: 0.75rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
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

export default function StudentLessonContentDetail({ contentId, onBack }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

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
        const data = await getLessonContent(contentId);
        const normalized = data?.item || data?.data || data;
        if (mounted) setItem(normalized || null);
      } catch (e) {
        if (mounted) setErr(e?.message || "Failed to load lesson content");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [contentId]);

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
          <div style={{ marginTop: "1rem" }}>
            <button className="btn-secondary" onClick={onBack}>Back</button>
          </div>
        </div>
      </>
    );
  }

  const title = item?.title || "(Untitled)";
  const subject = item?.subject || "N/A";
  const chapter = item?.chapter || "";
  const status = item?.lessonStatus || "";
  const description = item?.description || "";
  const topicTags = Array.isArray(item?.topicTags) ? item.topicTags : [];
  const links = Array.isArray(item?.links) ? item.links : [];
  const files = Array.isArray(item?.files) ? item.files : [];
  const BASE = process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:8000";

  const normalizeLink = (raw) => {
    if (!raw) return "";
    const value = String(raw).trim();
    if (!value) return "";
    return value.startsWith("http") ? value : `https://${value}`;
  };

  const normalizeFileUrl = (raw) => {
    if (!raw) return "";
    const value = String(raw).trim();
    if (!value) return "";
    if (value.startsWith("http")) return value;
    if (value.startsWith("/uploads/")) return `${BASE}${value}`;
    return `${BASE}/uploads/${value}`;
  };

  return (
    <>
      <Navbar />
      <div className="lesson-contents-section">
        <div className="header">
          <div>
            <div className="title">{title}</div>
            <div className="subtitle">{subject}{chapter ? ` • ${chapter}` : ""}</div>
            {status ? <div className="badge" style={{ marginTop: "0.5rem", display: "inline-block" }}>{status}</div> : null}
          </div>
          <button className="btn-secondary" onClick={onBack}>Back</button>
        </div>

        <div className="card">
          <div className="section-title">Description</div>
          {description ? (
            <div style={{ color: "#475569", lineHeight: 1.6 }}>{description}</div>
          ) : (
            <div className="empty">No description provided.</div>
          )}

          <div className="section-title">Topic Tags</div>
          {topicTags.length ? (
            <div className="chips">
              {topicTags.map((tag, idx) => (
                <span className="chip" key={`${tag}-${idx}`}>{tag}</span>
              ))}
            </div>
          ) : (
            <div className="empty">No topic tags.</div>
          )}

          <div className="section-title">Links</div>
          {links.length ? (
            <div className="list">
              {links.map((link, idx) => (
                <a key={`link-${idx}`} className="link" href={normalizeLink(link)} target="_blank" rel="noreferrer">
                  {link}
                </a>
              ))}
            </div>
          ) : (
            <div className="empty">No links available.</div>
          )}

          <div className="section-title">Files</div>
          {files.length ? (
            <div className="list">
              {files.map((file, idx) => (
                <div className="file-row" key={`file-${idx}`}>
                  <a className="link" href={normalizeFileUrl(file?.url) || "#"} target="_blank" rel="noreferrer">
                    {file?.name || file?.url || "Open file"}
                  </a>
                  <div style={{ color: "#64748b", fontSize: "0.85rem" }}>
                    {file?.mimeType || "unknown"} {file?.size ? `• ${Math.round(file.size / 1024)} KB` : ""}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">No files available.</div>
          )}
        </div>
      </div>
    </>
  );
}
