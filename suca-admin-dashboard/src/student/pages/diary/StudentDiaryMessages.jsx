import { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/Navbar";
import {
  acknowledgeMessage,
  getStudentTeacherLookup,
  listStudentMessages,
  sendStudentMessage,
} from "../../../api/diaryMessages";

const API_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_URL) ||
  "http://localhost:8000/api";

const FILE_BASE = API_URL.replace(/\/api\/?$/, "");

function buildFileUrl(u) {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  const path = u.startsWith("/") ? u : `/${u}`;
  return `${FILE_BASE}${path}`;
}

const globalStyles = `
* { box-sizing: border-box; }
html, body { background-color: #f8fafc; margin: 0; padding: 0; min-height: 100vh; }

.diary-section {
  padding: 2rem 2.5rem 3rem;
  margin-left: 300px;
  width: calc(100% - 300px);
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
  overflow-x: hidden;
}

@media (max-width: 1200px) {
  .diary-section {
    margin-left: 80px;
    width: calc(100% - 80px);
    padding: 1.5rem 2rem 2.5rem;
  }
}

@media (max-width: 768px) {
  .diary-section {
    margin-left: 0;
    width: 100%;
    padding: 1.5rem;
    padding-top: 80px;
  }
}

@media (max-width: 480px) {
  .diary-section {
    padding: 1rem;
    padding-top: 70px;
  }
}

.diary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.diary-title {
  font-size: 2.1rem;
  font-weight: 800;
  margin: 0;
  color: #0f172a;
}

.diary-subtitle {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 1rem;
}

.diary-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  padding: 1.25rem;
}

.thread {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: 620px;
  overflow-y: auto;
  padding-right: 6px;
}

.message {
  border-radius: 14px;
  padding: 1rem 1.1rem;
  border: 1px solid #e5e7eb;
  background: #f8fafc;
}

.message.teacher {
  background: linear-gradient(135deg, #eff6ff, #ffffff);
  border-color: #bfdbfe;
}

.message.student {
  background: linear-gradient(135deg, #ecfeff, #ffffff);
  border-color: #99f6e4;
}

.message-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.5rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.badge.type {
  background: #e0f2fe;
  color: #0369a1;
}

.badge.direction {
  background: #f1f5f9;
  color: #475569;
}

.badge.ack {
  background: #dcfce7;
  color: #166534;
}

.badge.pending {
  background: #fee2e2;
  color: #991b1b;
}

.message-meta {
  font-size: 0.8rem;
  color: #64748b;
}

.message-text {
  margin: 0.4rem 0 0;
  color: #0f172a;
  white-space: pre-wrap;
}

.attachments {
  margin-top: 0.6rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.attachment-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 0.85rem;
  color: #2563eb;
  text-decoration: none;
  background: #eff6ff;
  border-radius: 999px;
  padding: 6px 10px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.form-group label {
  font-weight: 600;
  color: #1f2937;
}

.input, .select, .textarea {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.75rem 0.9rem;
  font-size: 0.95rem;
  background: white;
}

.textarea {
  min-height: 140px;
  resize: vertical;
}

.btn {
  border: none;
  border-radius: 10px;
  padding: 0.75rem 1rem;
  font-weight: 700;
  cursor: pointer;
}

.btn.primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: white;
}

.btn.secondary {
  background: #e2e8f0;
  color: #0f172a;
}

.error {
  background: #fee2e2;
  color: #991b1b;
  border-radius: 10px;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
}

.empty {
  padding: 2rem;
  text-align: center;
  color: #64748b;
}

.ack-btn {
  margin-left: auto;
  background: #0ea5e9;
  color: white;
  border: none;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}

@media (max-width: 980px) {
  .diary-grid {
    grid-template-columns: 1fr;
  }
}
`;

export default function StudentDiaryMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [messageType, setMessageType] = useState("note");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [ackLoading, setAckLoading] = useState({});
  const [teacherUid, setTeacherUid] = useState("");

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  const sortedMessages = useMemo(() => {
    const items = Array.isArray(messages) ? [...messages] : [];
    items.sort((a, b) => {
      const da = new Date(a.createdAt || a.updatedAt || 0).getTime();
      const db = new Date(b.createdAt || b.updatedAt || 0).getTime();
      return da - db;
    });
    return items;
  }, [messages]);

  const loadMessages = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listStudentMessages({ limit: 200 });
      const items = Array.isArray(res)
        ? res
        : res?.items || res?.data?.items || res?.data || res?.messages || [];
      setMessages(items || []);
      if (!teacherUid && Array.isArray(items) && items.length > 0) {
        const inferred = items.find((m) => m?.teacherUid)?.teacherUid;
        if (inferred) setTeacherUid(inferred);
      }
    } catch (err) {
      setError(err?.message || "Failed to load diary messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const resolveTeacherUid = async () => {
    try {
      const res = await getStudentTeacherLookup();
      const uid = res?.teacherUid || res?.data?.teacherUid || "";
      if (uid) {
        setTeacherUid(uid);
        return uid;
      }
    } catch (err) {
      setError(err?.message || "Unable to resolve class teacher.");
    }
    return "";
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Please enter a message.");
      return;
    }
    let resolvedTeacherUid = teacherUid;
    if (!resolvedTeacherUid) {
      resolvedTeacherUid = await resolveTeacherUid();
    }
    if (!resolvedTeacherUid) {
      setError("Class teacher not found. Please contact support.");
      return;
    }
    setSending(true);
    setError("");
    try {
      if (file) {
        const form = new FormData();
        form.append("messageType", messageType);
        form.append("message", text.trim());
        form.append("teacherUid", resolvedTeacherUid);
        form.append("file", file);
        await sendStudentMessage(form);
      } else {
        await sendStudentMessage({
          teacherUid: resolvedTeacherUid,
          messageType,
          message: text.trim(),
        });
      }
      setText("");
      setFile(null);
      await loadMessages();
    } catch (err) {
      setError(err?.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleAck = async (messageId) => {
    if (!messageId) return;
    setAckLoading((prev) => ({ ...prev, [messageId]: true }));
    try {
      await acknowledgeMessage(messageId);
      await loadMessages();
    } catch (err) {
      setError(err?.message || "Failed to acknowledge message.");
    } finally {
      setAckLoading((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  return (
    <>
      <Navbar />
      <div className="diary-section">
        <div className="diary-header">
          <div>
            <h1 className="diary-title">Student Diary</h1>
            <p className="diary-subtitle">Chat with your class teacher.</p>
          </div>
          <button className="btn secondary" onClick={loadMessages}>
            Refresh
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="diary-grid">
          <div className="card">
            <div className="thread">
              {loading ? (
                <div className="empty">Loading messages...</div>
              ) : sortedMessages.length === 0 ? (
                <div className="empty">No diary messages yet.</div>
              ) : (
                sortedMessages.map((msg) => {
                  const fromRole = (msg?.fromRole || "").toLowerCase();
                  const acked = Boolean(msg?.acknowledged || msg?.acknowledgedAt);
                  const direction = msg?.direction
                    ? msg.direction.replace(/_/g, " ")
                    : fromRole === "teacher"
                      ? "Teacher → Student"
                      : "Student → Teacher";
                  return (
                    <div
                      key={msg.messageId || msg._id}
                      className={`message ${fromRole === "teacher" ? "teacher" : "student"}`}
                    >
                      <div className="message-head">
                        <span className="badge type">{msg.messageType || msg.category || "note"}</span>
                        <span className="badge direction">{direction}</span>
                        {acked ? (
                          <span className="badge ack">Acknowledged</span>
                        ) : (
                          <span className="badge pending">Pending</span>
                        )}
                        {fromRole === "teacher" && !acked && (
                          <button
                            className="ack-btn"
                            type="button"
                            disabled={ackLoading[msg.messageId]}
                            onClick={() => handleAck(msg.messageId)}
                          >
                            {ackLoading[msg.messageId] ? "Acknowledging..." : "Acknowledge"}
                          </button>
                        )}
                      </div>
                      <div className="message-meta">
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleString()
                          : "Just now"}
                      </div>
                      <p className="message-text">{msg.message || ""}</p>
                      {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                        <div className="attachments">
                          {msg.attachments.map((att, idx) => (
                            <a
                              key={`${msg.messageId || msg._id}-att-${idx}`}
                              className="attachment-link"
                              href={buildFileUrl(att?.url)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              📎 {att?.name || `Attachment ${idx + 1}`}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <form className="card" onSubmit={handleSend}>
            <div className="form-group">
              <label>Message Type</label>
              <select
                className="select"
                value={messageType}
                onChange={(e) => setMessageType(e.target.value)}
              >
                <option value="note">Note</option>
                <option value="complaint">Complaint</option>
              </select>
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea
                className="textarea"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your note for your class teacher..."
              />
            </div>
            <div className="form-group">
              <label>Attachment (optional)</label>
              <input
                className="input"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
            <button className="btn primary" type="submit" disabled={sending}>
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
