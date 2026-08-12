import { useEffect, useMemo, useState } from "react";
import { createLessonContent } from "../../../api/lessonContents";
import { uploadFile } from "../../../api/uploads";
import Navbar from "../../../student/components/Navbar";

const globalStyles = `
* { box-sizing: border-box; }
.lesson-form-wrap {
  padding: 2rem 2.5rem 3rem;
  max-width: 1100px;
  margin: 0 auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.form-title {
  font-size: 2rem;
  font-weight: 800;
  color: #102a43;
}

.btn-secondary {
  background: white;
  color: #2563eb;
  border: 2px solid #2563eb;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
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

.lesson-form {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.input, .select, .textarea {
  width: 100%;
  padding: 0.65rem 0.8rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
  outline: none;
}

.textarea { min-height: 100px; resize: vertical; }

.input:focus, .select:focus, .textarea:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
}

.section-title {
  margin: 1.5rem 0 0.75rem;
  font-weight: 700;
  color: #1e293b;
}

.inline-actions {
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
  background: #e2e8f0;
}

.row-item {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 120px auto;
  gap: 0.5rem;
  align-items: center;
}

.row-item.single {
  grid-template-columns: 1fr auto;
}

.checkbox-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

@media (max-width: 768px) {
  .lesson-form-wrap { padding: 1.5rem; }
  .row-item { grid-template-columns: 1fr; }
}
`;

export default function CreateLessonContent({ onBack, onCreated }) {
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const [lastPayload, setLastPayload] = useState(null);
  const [lastResponse, setLastResponse] = useState(null);
  const [lastError, setLastError] = useState("");
  const [form, setForm] = useState({
    class: "",
    subject: "",
    title: "",
    description: "",
    contentType: "link",
    chapter: "",
    topicTags: "",
    visibleTo: { student: true, parent: false },
    isPublished: true,
  });
  const [links, setLinks] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [linkInput, setLinkInput] = useState("");

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  const visibleToList = useMemo(() => {
    return Object.entries(form.visibleTo)
      .filter(([, v]) => v)
      .map(([k]) => k);
  }, [form.visibleTo]);

  const handleChange = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const addLink = () => {
    const value = linkInput.trim();
    if (!value) return;
    if (!value.startsWith("https://")) {
      setNotification({ type: "error", message: "Links must start with https://"} );
      return;
    }
    setLinks((prev) => [...prev, value]);
    setLinkInput("");
  };
  const removeLink = (index) =>
    setLinks((prev) => prev.filter((_, i) => i !== index));
  
  const handleFilePick = (fileList) => {
    const items = Array.from(fileList || []);
    if (!items.length) return;
    setSelectedFiles((prev) => {
      const existing = new Set(prev.map((f) => `${f.name}|${f.size}|${f.lastModified}`));
      const next = items.filter((f) => !existing.has(`${f.name}|${f.size}|${f.lastModified}`));
      return [...prev, ...next];
    });
  };

  const removeSelectedFile = (index) =>
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));

  const buildPayload = (fileItemsOverride) => {
    const topicTags = (form.topicTags || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const linkItems = links.map((l) => l.trim()).filter(Boolean);
    const fileItems = Array.isArray(fileItemsOverride) ? fileItemsOverride : [];

    return {
      class: form.class.trim(),
      subject: form.subject.trim(),
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      contentType: form.contentType,
      chapter: form.chapter.trim() || undefined,
      topicTags: topicTags.length ? topicTags : undefined,
      files: fileItems.length ? fileItems : undefined,
      links: linkItems.length ? linkItems : undefined,
      visibleTo: visibleToList,
      isPublished: !!form.isPublished,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setNotification(null);
    try {
      const trimmedClass = form.class.trim();
      const trimmedSubject = form.subject.trim();
      const trimmedTitle = form.title.trim();
      if (!trimmedClass || !trimmedSubject || !trimmedTitle) {
        throw new Error("Class, subject, and title are required.");
      }

      const hasLinks = links.map((l) => l.trim()).filter(Boolean).length > 0;
      const hasFiles = selectedFiles.length > 0;

      if (form.contentType === "link" && !hasLinks) {
        throw new Error("At least one link is required.");
      }
      if ((form.contentType === "pdf" || form.contentType === "image") && !hasFiles) {
        throw new Error("At least one file is required.");
      }
      if (form.contentType === "mixed" && !(hasLinks || hasFiles)) {
        throw new Error("Add at least one link or file.");
      }

      setUploading(true);
      let uploadedFiles = [];
      if (selectedFiles.length > 0) {
        uploadedFiles = await Promise.all(
          selectedFiles.map(async (file) => {
            const rawUrl = await uploadFile(file);
            let normalizedUrl = String(rawUrl || "").trim();
            if (normalizedUrl.startsWith("http://") || normalizedUrl.startsWith("https://")) {
              try {
                normalizedUrl = new URL(normalizedUrl).pathname || normalizedUrl;
              } catch (_) {}
            } else if (!normalizedUrl.startsWith("/")) {
              normalizedUrl = `/uploads/${normalizedUrl}`;
            }
            return { name: file.name, url: normalizedUrl, mimeType: file.type, size: file.size };
          })
        );
      }

      const payload = buildPayload(uploadedFiles);
      setLastPayload(payload);
      setLastError("");
      const created = await createLessonContent(payload);
      setLastResponse(created);
      setNotification({ type: "success", message: "Content created successfully" });
      setSelectedFiles([]);
      if (typeof onCreated === "function") {
        onCreated(created);
      }
      if (onBack) onBack();
    } catch (err) {
      setLastError(err?.message || "Create failed");
      setNotification({ type: "error", message: err?.message || "Create failed" });
    } finally {
      setUploading(false);
      setLoading(false);
    }
  };

  const isDebug = process.env.NODE_ENV !== "production";

  return (
    <>
      <Navbar />
      <div className="lesson-form-wrap">
        <div className="form-header">
          <div>
            <div className="form-title">Create Lesson Content</div>
          </div>
          <button className="btn-secondary" onClick={onBack}>
            Back
          </button>
        </div>

      {notification && (
        <div className={`notification ${notification.type}`}>{notification.message}</div>
      )}

      <form className="lesson-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-row">
            <label>Class</label>
            <input className="input" value={form.class} onChange={(e) => handleChange("class", e.target.value)} required />
          </div>
          <div className="form-row">
            <label>Subject</label>
            <input className="input" value={form.subject} onChange={(e) => handleChange("subject", e.target.value)} required />
          </div>
          <div className="form-row">
            <label>Title</label>
            <input className="input" value={form.title} onChange={(e) => handleChange("title", e.target.value)} required />
          </div>
          <div className="form-row">
            <label>Content Type</label>
            <select className="select" value={form.contentType} onChange={(e) => handleChange("contentType", e.target.value)}>
              <option value="pdf">pdf</option>
              <option value="image">image</option>
              <option value="link">link</option>
              <option value="mixed">mixed</option>
            </select>
          </div>
          <div className="form-row">
            <label>Chapter</label>
            <input className="input" value={form.chapter} onChange={(e) => handleChange("chapter", e.target.value)} />
          </div>
          <div className="form-row">
            <label>Topic Tags (comma separated)</label>
            <input className="input" value={form.topicTags} onChange={(e) => handleChange("topicTags", e.target.value)} />
          </div>
        </div>

        <div className="form-row" style={{ marginTop: "1rem" }}>
          <label>Description</label>
          <textarea className="textarea" value={form.description} onChange={(e) => handleChange("description", e.target.value)} />
        </div>

        <div className="section-title">Visible To</div>
        <div className="checkbox-row">
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.visibleTo.student}
              onChange={(e) => handleChange("visibleTo", { ...form.visibleTo, student: e.target.checked })}
            />
            Student
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.visibleTo.parent}
              onChange={(e) => handleChange("visibleTo", { ...form.visibleTo, parent: e.target.checked })}
            />
            Parent
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => handleChange("isPublished", e.target.checked)}
            />
            Published
          </label>
        </div>

        {(form.contentType === "link" || form.contentType === "mixed") && (
          <>
            <div className="section-title">Links</div>
            <div className="row-item single">
              <input
                className="input"
                placeholder="https://..."
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
              />
              <button type="button" className="btn-small" onClick={addLink}>
                Add
              </button>
            </div>
            {links.length > 0 && (
              <div className="inline-actions" style={{ marginTop: "0.5rem", flexDirection: "column", alignItems: "stretch" }}>
                {links.map((link, index) => (
                  <div className="row-item single" key={`link-${index}`}>
                    <input className="input" value={link} readOnly />
                    <button type="button" className="btn-small" onClick={() => removeLink(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {(form.contentType === "pdf" ||
          form.contentType === "image" ||
          form.contentType === "mixed") && (
          <>
            <div className="section-title">Files</div>
            <div className="form-row">
              <input
                className="input"
                type="file"
                multiple
                accept="application/pdf,image/*"
                onChange={(e) => {
                  handleFilePick(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
            <div className="form-row" style={{ marginTop: "0.5rem" }}>
              <label style={{ fontWeight: 600 }}>Folder Upload (optional)</label>
              <input
                className="input"
                type="file"
                multiple
                webkitdirectory="true"
                directory="true"
                onChange={(e) => {
                  handleFilePick(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
            {selectedFiles.length > 0 && (
              <div className="inline-actions" style={{ marginTop: "0.5rem", flexDirection: "column", alignItems: "stretch" }}>
                {selectedFiles.map((file, index) => (
                  <div className="row-item single" key={`file-${index}`}>
                    <input
                      className="input"
                      value={`${file.name} (${Math.round(file.size / 1024)} KB)`}
                      readOnly
                    />
                    <button type="button" className="btn-small" onClick={() => removeSelectedFile(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
            {uploading && (
              <div style={{ marginTop: "0.5rem", fontWeight: 600 }}>Uploading files...</div>
            )}
          </>
        )}

        <div style={{ marginTop: "1.5rem" }}>
          <button type="submit" className="btn-primary" disabled={loading || uploading}>
            {loading || uploading ? "Saving..." : "Create Content"}
          </button>
        </div>
      </form>

      {isDebug && (
        <div className="lesson-form" style={{ marginTop: "1rem" }}>
          <div className="section-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Debug</span>
            <button
              type="button"
              className="btn-small"
              onClick={() => setDebugOpen((v) => !v)}
            >
              {debugOpen ? "Hide" : "Show"}
            </button>
          </div>
          {debugOpen && (
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>Payload</div>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(lastPayload, null, 2)}
                </pre>
              </div>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>Last Response</div>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(lastResponse, null, 2)}
                </pre>
              </div>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>Last Error</div>
                <pre style={{ whiteSpace: "pre-wrap", color: lastError ? "#991b1b" : "inherit" }}>
                  {lastError || ""}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </>
  );
}
