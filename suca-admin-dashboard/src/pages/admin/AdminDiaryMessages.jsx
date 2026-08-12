import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "../../components/Navbar2";
import AdminSidebar from "../../components/Sidebar2";
import { listAdminMessages } from "../../api/diaryMessages";

const globalStyles = `
* { box-sizing: border-box; }
html, body { background-color: #f8fafc; margin: 0; padding: 0; min-height: 100vh; }

.dashboard-container {
  display: flex;
  min-height: 100vh;
  background: #f8fafc;
}

.dashboard-main {
  flex: 1;
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin: 0;
  color: #0f172a;
}

.filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.filter-card, .table-card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  padding: 1.25rem;
}

.filter-group label {
  font-weight: 600;
  color: #1f2937;
  display: block;
  margin-bottom: 0.35rem;
}

.input, .select {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.7rem 0.85rem;
  font-size: 0.9rem;
  background: white;
}

.btn {
  border: none;
  border-radius: 10px;
  padding: 0.7rem 1rem;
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

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.table th, .table td {
  text-align: left;
  padding: 0.75rem;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: top;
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

.empty {
  text-align: center;
  padding: 2rem;
  color: #64748b;
}
`;

export default function AdminDiaryMessages() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    teacherUid: "",
    studentUid: "",
    classId: "",
    messageType: "",
    acknowledged: "",
  });

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  const loadMessages = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listAdminMessages({ ...filters, limit: 200 });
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
    loadMessages();
  }, []);

  const filteredMessages = useMemo(() => {
    return messages;
  }, [messages]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="dashboard-container">
      <AdminNavbar onMenu={() => setSidebarOpen(true)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="page-header">
          <h1 className="page-title">Student Diary Messages</h1>
          <div>
            <button className="btn secondary" onClick={loadMessages}>
              Refresh
            </button>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="filter-card">
          <div className="filters">
            <div className="filter-group">
              <label>Teacher ID</label>
              <input
                className="input"
                value={filters.teacherUid}
                onChange={(e) => handleFilterChange("teacherUid", e.target.value)}
                placeholder="teacher uid"
              />
            </div>
            <div className="filter-group">
              <label>Student ID</label>
              <input
                className="input"
                value={filters.studentUid}
                onChange={(e) => handleFilterChange("studentUid", e.target.value)}
                placeholder="student uid"
              />
            </div>
            <div className="filter-group">
              <label>Class</label>
              <input
                className="input"
                value={filters.classId}
                onChange={(e) => handleFilterChange("classId", e.target.value)}
                placeholder="class-a"
              />
            </div>
            <div className="filter-group">
              <label>Category</label>
              <select
                className="select"
                value={filters.messageType}
                onChange={(e) => handleFilterChange("messageType", e.target.value)}
              >
                <option value="">All</option>
                <option value="comment">Comment</option>
                <option value="complaint">Complaint</option>
                <option value="appreciation">Appreciation</option>
                <option value="note">Note</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Acknowledged</label>
              <select
                className="select"
                value={filters.acknowledged}
                onChange={(e) => handleFilterChange("acknowledged", e.target.value)}
              >
                <option value="">All</option>
                <option value="true">Acknowledged</option>
                <option value="false">Pending</option>
              </select>
            </div>
            <div className="filter-group" style={{ alignSelf: "end" }}>
              <button className="btn primary" onClick={loadMessages}>
                Apply Filters
              </button>
            </div>
          </div>
        </div>

        <div className="table-card">
          {loading ? (
            <div className="empty">Loading messages...</div>
          ) : filteredMessages.length === 0 ? (
            <div className="empty">No diary messages found.</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Message</th>
                  <th>Participants</th>
                  <th>Class</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((msg) => {
                  const fromRole = (msg?.fromRole || "").toLowerCase();
                  const direction = msg?.direction
                    ? msg.direction.replace(/_/g, " ")
                    : fromRole === "teacher"
                      ? "Teacher → Student"
                      : "Student → Teacher";
                  const acked = Boolean(msg?.acknowledged || msg?.acknowledgedAt);
                  return (
                    <tr key={msg.messageId || msg._id}>
                      <td>
                        <div style={{ fontWeight: 700, marginBottom: "6px" }}>
                          {msg.messageId || msg._id}
                        </div>
                        <div className="badge type">{msg.messageType || msg.category || "note"}</div>
                        <div style={{ marginTop: "8px", color: "#334155" }}>
                          {msg.message || ""}
                        </div>
                      </td>
                      <td>
                        <div>{msg.teacherId || "—"}</div>
                        <div>{msg.studentId || "—"}</div>
                        <div className="badge direction" style={{ marginTop: "6px" }}>
                          {direction}
                        </div>
                      </td>
                      <td>{msg.className || "—"}</td>
                      <td>
                        {acked ? (
                          <span className="badge ack">Acknowledged</span>
                        ) : (
                          <span className="badge pending">Pending</span>
                        )}
                      </td>
                      <td>
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
