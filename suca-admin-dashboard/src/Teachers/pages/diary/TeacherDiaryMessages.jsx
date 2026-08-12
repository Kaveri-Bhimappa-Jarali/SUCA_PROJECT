import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../student/components/Navbar";
import {
  listTeacherMessages,
  sendTeacherMessage,
} from "../../../api/diaryMessages";
import { api } from "../../../lib/api";

const API_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_URL) ||
  "http://localhost:8000/api";

const FILE_BASE = API_URL.replace(/\/api\/?$/, "");

const IS_DEV =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.DEV) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.NODE_ENV !== "production");

function buildFileUrl(u) {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  const path = u.startsWith("/") ? u : `/${u}`;
  return `${FILE_BASE}${path}`;
}

const globalStyles = `
* { box-sizing: border-box; }
html, body { background-color: #f8fafc; margin: 0; padding: 0; min-height: 100vh; }

.diary-shell {
  padding: 2rem 2.5rem 3rem;
  max-width: 1300px;
  margin: 0 auto;
  width: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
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
  grid-template-columns: 0.6fr 1.4fr;
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  padding: 1.25rem;
}

.student-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 620px;
  overflow-y: auto;
  padding-right: 6px;
}

.student-item {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.student-item.active {
  border-color: #2563eb;
  background: #eff6ff;
}

.student-name {
  font-weight: 700;
  color: #0f172a;
}

.student-meta {
  color: #64748b;
  font-size: 0.85rem;
}

.thread {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: 420px;
  overflow-y: auto;
  padding-right: 6px;
  margin-bottom: 1rem;
}

.message {
  border-radius: 14px;
  padding: 1rem 1.1rem;
  border: 1px solid #e5e7eb;
  background: #f8fafc;
}

.message.teacher {
  background: linear-gradient(135deg, #ecfeff, #ffffff);
  border-color: #99f6e4;
}

.message.student {
  background: linear-gradient(135deg, #fff7ed, #ffffff);
  border-color: #fed7aa;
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

@media (max-width: 1080px) {
  .diary-grid {
    grid-template-columns: 1fr;
  }
}
`;

function deriveTeacherId() {
  const sucauser = JSON.parse(localStorage.getItem("sucauser") || "{}");
  const sucaUserAlt = JSON.parse(localStorage.getItem("suca:user") || "{}");
  return (
    sucauser?.userId ||
    sucauser?.teacherId ||
    sucauser?.uid ||
    sucaUserAlt?.userId ||
    sucaUserAlt?.teacherId ||
    localStorage.getItem("teacherId") ||
    ""
  );
}

function normalizeStudent(raw = {}) {
  const uid =
    raw.uid ||
    raw.auth_uid ||
    raw.authUid ||
    raw.firebaseUid ||
    "";
  const userId =
    raw.userId ||
    raw.studentId ||
    raw.studentID ||
    raw.id ||
    raw._id ||
    "";
  const name =
    raw.name ||
    raw.fullName ||
    raw.fullname ||
    raw.displayName ||
    raw.studentName ||
    userId ||
    "Student";
  const className =
    raw.class ||
    raw.className ||
    raw.classId ||
    raw.section ||
    raw.sectionName ||
    raw.grade ||
    "";
  return {
    uid,
    userId,
    studentId: userId,
    name,
    className,
    raw,
  };
}

export default function TeacherDiaryMessages() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [messageType, setMessageType] = useState("comment");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [studentsRaw, setStudentsRaw] = useState(null);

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

  const loadStudents = async () => {
    setError("");
    setStudentsLoading(true);
    try {
      const teacherId = deriveTeacherId();
      const res = await api.get(
        `/teacher/students${teacherId ? `?teacherId=${encodeURIComponent(teacherId)}` : ""}`
      );
      setStudentsRaw(res);
      const items = res?.students || res?.data?.students || res?.data || res || [];
      const normalized = Array.isArray(items)
        ? items.map(normalizeStudent)
        : [];
      setStudents(normalized);
      if (!selectedStudent && normalized.length > 0) {
        setSelectedStudent(normalized[0]);
      }
    } catch (err) {
      setError(err?.message || "Failed to load students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  const loadMessages = async (studentUid, studentId) => {
    if (!studentUid && !studentId) return;
    setLoading(true);
    setError("");
    try {
      const res = await listTeacherMessages({ studentUid, studentId, limit: 200 });
      const items = Array.isArray(res)
        ? res
        : res?.items || res?.data?.items || res?.data || res?.messages || [];
      setMessages(items || []);
    } catch (err) {
      setError(err?.message || "Failed to load diary messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent?.uid || selectedStudent?.userId) {
      loadMessages(selectedStudent.uid, selectedStudent.userId);
    }
  }, [selectedStudent?.uid, selectedStudent?.userId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedStudent?.userId && !selectedStudent?.uid) {
      setError("Please select a student.");
      return;
    }
    if (!text.trim()) {
      setError("Please enter a message.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const studentUid = selectedStudent.uid || "";
      const studentId = selectedStudent.userId || "";
      if (file) {
        const form = new FormData();
        form.append("messageType", messageType);
        form.append("message", text.trim());
        if (studentUid) {
          form.append("studentUid", studentUid);
        } else {
          form.append("studentId", studentId);
        }
        form.append("file", file);
        await sendTeacherMessage(form);
      } else {
        await sendTeacherMessage({
          studentUid: studentUid || undefined,
          studentId: studentUid ? undefined : studentId,
          messageType,
          message: text.trim(),
        });
      }
      setText("");
      setFile(null);
      await loadMessages(studentUid, studentId);
    } catch (err) {
      setError(err?.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="diary-shell">
        <div className="diary-header">
          <div>
            <h1 className="diary-title">Student Diary</h1>
            <p className="diary-subtitle">Connect with students in your classes.</p>
          </div>
          <button className="btn secondary" onClick={loadStudents}>
            Refresh Students
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="diary-grid">
          <div className="card">
            <div className="student-list">
              {studentsLoading ? (
                <div className="empty">Loading students...</div>
              ) : students.length === 0 ? (
                <div className="empty">No students assigned.</div>
              ) : (
                students.map((student) => (
                  <div
                    key={student.uid || student.userId || student._id}
                    className={`student-item ${
                      (selectedStudent?.uid && selectedStudent?.uid === student.uid) ||
                      selectedStudent?.userId === student.userId
                        ? "active"
                        : ""
                    }`}
                    onClick={() => setSelectedStudent(student)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedStudent(student);
                      }
                    }}
                  >
                    <div className="student-name">{student.name || student.userId}</div>
                    <div className="student-meta">
                      {student.className || "Class"} • {student.userId || "ID"}
                    </div>
                  </div>
                ))
              )}
            </div>
            {IS_DEV && (
              <pre style={{ marginTop: "1rem", fontSize: "0.75rem", color: "#64748b", whiteSpace: "pre-wrap" }}>
                {JSON.stringify(studentsRaw, null, 2)}
              </pre>
            )}
          </div>

          <div className="card">
            <div className="thread">
              {loading ? (
                <div className="empty">Loading messages...</div>
              ) : sortedMessages.length === 0 ? (
                <div className="empty">No diary messages for this student.</div>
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
                        <span className="badge type">{msg.messageType || msg.category || "comment"}</span>
                        <span className="badge direction">{direction}</span>
                        {acked ? (
                          <span className="badge ack">Acknowledged</span>
                        ) : (
                          <span className="badge pending">Pending</span>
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

            <form onSubmit={handleSend}>
              <div className="form-group">
              <label>Message Type</label>
              <select
                className="select"
                value={messageType}
                onChange={(e) => setMessageType(e.target.value)}
              >
                <option value="comment">Comment</option>
                <option value="complaint">Complaint</option>
                <option value="appreciation">Appreciation</option>
                </select>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea
                  className="textarea"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a message for the student..."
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
      </div>
    </>
  );
}
