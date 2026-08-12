import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet } from "../../../lib/api";
import {
  createAnnouncement,
  publishAnnouncement,
} from "../../../features/announcements/api/announcements.api";

// import { createAnnouncement } from "../../../features/announcements/api/announcements.api";
import Navbar from "../../../student/components/Navbar";
import { uploadAttachment } from "../../../features/uploads/upload.api";

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.create-announcement-section {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
}

/* Welcome Section */
.welcome-section { 
  margin-bottom: 2.5rem; 
  animation: fadeInUp 0.6s ease-out; 
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

@keyframes fadeInUp { 
  from {opacity:0; transform:translateY(20px);} 
  to {opacity:1; transform:translateY(0);} 
}

.welcome-title-container {
  flex: 1;
}

.welcome-title {
  margin: 0 0 8px; 
  font-size: 2.5rem; 
  font-weight: 900; 
  letter-spacing: -0.025em; 
  color: #102a43;
  background: linear-gradient(135deg, #102a43, #3b82f6);
  background-clip: text; 
  -webkit-background-clip: text; 
  -webkit-text-fill-color: transparent;
}

.welcome-subtitle { 
  margin: 0; 
  color: #627d98; 
  font-size: 1.125rem; 
  font-weight: 500; 
  line-height: 1.6; 
}

.back-btn {
  // background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);//white;
  // color: white // #3b82f6;
  // border: 2px solid #3b82f6;
  // padding: 0.75rem 1.5rem;
  // border-radius: 8px;
  // font-weight: 600;
  // cursor: pointer;
  // transition: all 0.3s ease;
  // display: inline-flex;
  // align-items: center;
  // gap: 8px;
  // font-size: 1rem;

  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
}

.back-btn:hover {
  // background: #3b82f6;
  // color: white;
  // transform: translateY(-2px);
  // box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);

  background: linear-gradient(135deg, #2563eb, #1e40af);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

/* Notification */
.notification {
  margin-bottom: 1.5rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  font-weight: 500;
  animation: slideIn 0.3s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.notification.success {
  background: linear-gradient(135deg, #dcfce7 0%, #d1fae5 100%);
  color: #166534;
  border: 2px solid #86efac;
}

.notification.error {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
  border: 2px solid #fca5a5;
}

@keyframes slideIn {
  from { transform: translateY(-1rem); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* Form Container */
.form-container {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e1e8f7;
  position: relative;
  overflow: hidden;
}

.form-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
  background-size: 200% 100%;
  animation: gradient 3s ease infinite;
}

@keyframes gradient {
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

.form {
  max-width: 100%;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  font-weight: 600;
  color: #334155;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.char-count {
  float: right;
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 400;
}

.input, .textarea, .select {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.3s ease;
  background: white;
}

.input:focus, .textarea:focus, .select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.textarea {
  resize: vertical;
  line-height: 1.6;
}

.select:disabled {
  background: #f1f5f9;
  cursor: not-allowed;
  opacity: 0.6;
}

.checkbox-group {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
}

.checkbox:hover {
  color: #3b82f6;
}

.checkbox input {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
  accent-color: #3b82f6;
}

.help-text {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #64748b;
  line-height: 1.5;
}

.help-text.error {
  color: #dc2626;
  font-weight: 500;
}

/* Attachments */
.attachments-list {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: linear-gradient(135deg, #f8fafc, white);
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.attachment-item:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
}

.attachment-item a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.attachment-item a:hover {
  text-decoration: underline;
}

.btn-remove {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  border: none;
  border-radius: 50%;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  font-size: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.btn-remove:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

/* Buttons */
.btn-secondary {
  background: white;
  color: #3b82f6;
  padding: 0.75rem 1.5rem;
  border: 2px solid #3b82f6;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
}

.btn-secondary:hover:not(:disabled) {
  background: #3b82f6;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.btn-draft {
  background: linear-gradient(135deg, #64748b, #475569);
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1.125rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(100, 116, 139, 0.3);
}

.btn-draft:hover:not(:disabled) {
  background: linear-gradient(135deg, #475569, #334155);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(100, 116, 139, 0.4);
}

.btn-publish {
  background: linear-gradient(135deg, #16a34a, #15803d);
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1.125rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
}

.btn-publish:hover:not(:disabled) {
  background: linear-gradient(135deg, #15803d, #166534);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(22, 163, 74, 0.4);
}

.btn-draft:disabled,
.btn-publish:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* Info Boxes */
.info-boxes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-top: 1.5rem;
}

.info-box {
  padding: 1rem 1.25rem;
  border-radius: 8px;
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  font-size: 0.875rem;
  border: 2px solid;
  transition: all 0.3s ease;
}

.info-box:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.info-box.draft {
  background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  border-color: #cbd5e1;
}

.info-box.publish {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border-color: #86efac;
}

.info-box .info-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.info-box p {
  margin: 0;
  color: #334155;
  line-height: 1.5;
}

.info-box strong {
  color: #1e293b;
  display: block;
  margin-bottom: 0.25rem;
}

/* Responsive */
@media (max-width: 1024px) {
  .create-announcement-section {
    padding: 1.5rem 2rem 2.5rem;
  }
}

@media (max-width: 768px) {
  .create-announcement-section {
    padding: 1.5rem;
  }
  
  .welcome-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .welcome-title {
    font-size: 2rem;
  }
  
  .welcome-subtitle {
    font-size: 1rem;
  }
  
  .form-container {
    padding: 1.5rem;
  }
  
  .action-buttons,
  .info-boxes {
    grid-template-columns: 1fr;
  }
  
  .checkbox-group {
    flex-direction: column;
    gap: 1rem;
  }

  .back-btn {
    order: -1; /* Move Back button to top */
  }
}

@media (max-width: 480px) {
  .create-announcement-section {
    padding: 1rem;
  }
  
  .welcome-title {
    font-size: 1.75rem;
  }
  
  .form-container {
    padding: 1rem;
  }
}

/* Scrollbar */
.create-announcement-section::-webkit-scrollbar { 
  width: 10px; 
}

.create-announcement-section::-webkit-scrollbar-track { 
  background: #f1f5f9; 
  border-radius: 10px; 
}

.create-announcement-section::-webkit-scrollbar-thumb { 
  background: linear-gradient(135deg, #3b82f6, #2563eb); 
  border-radius: 10px; 
  transition: background 0.3s ease; 
}

.create-announcement-section::-webkit-scrollbar-thumb:hover { 
  background: linear-gradient(135deg, #2563eb, #1e40af); 
}
`;

export default function CreateAnnouncement() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    targetType: "class",
    targetClass: "",
    visibleTo: ["student", "parent"],
    priority: "normal",
    attachments: [],
  });

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  async function loadClasses() {
    try {
      const overview = await apiGet("/teacher/overview");
      const assigned =
        overview?.assigned_classes ||
        overview?.assignedClasses ||
        overview?.data?.assigned_classes ||
        [];
      setClasses(Array.isArray(assigned) ? assigned : []);
    } catch (e) {
      showNotification(e?.message || "Failed to load classes", "error");
      setClasses([]);
    }
  }

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  useEffect(() => {
    loadClasses();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleVisibility = (role) => {
    setFormData((prev) => ({
      ...prev,
      visibleTo: prev.visibleTo.includes(role)
        ? prev.visibleTo.filter((r) => r !== role)
        : [...prev.visibleTo, role],
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadAttachment(file);

      setFormData((prev) => ({
        ...prev,
        attachments: [
          ...prev.attachments,
          {
            name: uploaded.name || file.name,
            url: uploaded.url,
          },
        ],
      }));

      showNotification("✅ File uploaded and attached!", "success");
    } catch (err) {
      showNotification(err?.message || "❌ Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeAttachment = (index) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  async function onCreate(saveAsDraft = true) {
    if (!formData.title.trim()) {
      showNotification("❌ Please enter a title", "error");
      return;
    }
    if (!formData.message.trim()) {
      showNotification("❌ Please enter a message", "error");
      return;
    }
    if (!formData.targetClass) {
      showNotification("❌ Please select a class", "error");
      return;
    }
    if (!classes.includes(formData.targetClass)) {
      showNotification("❌ Please select a valid class", "error");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      message: formData.message.trim(),
      targetType: "class",
      targetClass: formData.targetClass,
      visibleTo: formData.visibleTo,
      priority: formData.priority,
      attachments: formData.attachments.map((a) => ({
        name: a.name,
        url: a.url,
      })),
      // isPublished: !saveAsDraft,
    };
    setLoading(true);

    try {
      const created = await createAnnouncement(payload);

      const announcementId =
        created?.announcementId ||
        created?.data?.announcementId ||
        created?.item?.announcementId;

      if (!announcementId) {
        throw new Error("Announcement created but announcementId not returned");
      }

      // ✅ if Publish Now → call backend publish API
      if (!saveAsDraft) {
        await publishAnnouncement(announcementId);
      }

      if (saveAsDraft) {
        showNotification("✅ Announcement saved as draft!", "success");
      } else {
        showNotification("✅ Announcement published successfully!", "success");
      }

      setTimeout(() => navigate("/teacher/announcements"), 1500);
    } catch (e) {
      showNotification(
        e?.message || "❌ Failed to create announcement",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="create-announcement-section">
        {/* Welcome Section with Back Button */}
        <div className="welcome-section">
          <div className="welcome-title-container">
            <h1 className="welcome-title">✏️ Create Announcement</h1>
            <p className="welcome-subtitle">
              Share important information with your students and parents
            </p>
          </div>
          <button onClick={() => navigate(-1)} className="back-btn">
            Back
          </button>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`notification ${notification.type}`}>
            {notification.message}
          </div>
        )}

        {/* Form Container */}
        <div className="form-container">
          <div className="form">
            <div className="form-group">
              <label>
                Title *
                <span className="char-count">{formData.title.length}/150</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter announcement title"
                maxLength={150}
                className="input"
              />
            </div>

            <div className="form-group">
              <label>Message *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Enter announcement message..."
                rows={6}
                className="textarea"
              />
            </div>

            <div className="form-group">
              <label>Target Class *</label>
              <select
                name="targetClass"
                value={formData.targetClass}
                onChange={handleInputChange}
                className="select"
                disabled={classes.length === 0}
              >
                <option value="">Select class...</option>
                {classes.map((c) => (
                  <option key={c} value={c}>
                    🎓 {c}
                  </option>
                ))}
              </select>
              {classes.length === 0 && (
                <span className="help-text error">
                  ⚠️ No assigned classes found. Contact admin to assign classes.
                </span>
              )}
            </div>

            <div className="form-group">
              <label>Visible To *</label>
              <div className="checkbox-group">
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={formData.visibleTo.includes("student")}
                    onChange={() => toggleVisibility("student")}
                  />
                  Students
                </label>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={formData.visibleTo.includes("parent")}
                    onChange={() => toggleVisibility("parent")}
                  />
                  Parents
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                className="select"
              >
                <option value="low">🟢 Low</option>
                <option value="normal">🟡 Normal</option>
                <option value="high">🔴 High</option>
              </select>
            </div>

            {/* Attachments */}
            <div className="form-group">
              <label>Attachments</label>

              <label
                className="btn-secondary"
                style={{
                  display: "inline-block",
                  opacity: uploading ? 0.7 : 1,
                }}
              >
                {uploading ? "⏳ Uploading..." : "+ Upload Attachment"}
                <input
                  type="file"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  disabled={uploading}
                />
              </label>

              {formData.attachments.length > 0 && (
                <div className="attachments-list">
                  {formData.attachments.map((att, idx) => (
                    <div key={idx} className="attachment-item">
                      <a href={att.url} target="_blank" rel="noreferrer">
                        📎 {att.name}
                      </a>
                      <button
                        onClick={() => removeAttachment(idx)}
                        className="btn-remove"
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button
                onClick={() => onCreate(true)}
                disabled={
                  loading ||
                  !formData.title ||
                  !formData.message ||
                  classes.length === 0
                }
                className="btn-draft"
              >
                {loading ? "⏳ Saving..." : "📝 Save as Draft"}
              </button>

              <button
                onClick={() => onCreate(false)}
                disabled={
                  loading ||
                  !formData.title ||
                  !formData.message ||
                  classes.length === 0
                }
                className="btn-publish"
              >
                {loading ? "⏳ Publishing..." : "🚀 Publish Now"}
              </button>
            </div>

            <div className="info-boxes">
              <div className="info-box draft">
                <span className="info-icon">📝</span>
                <p>
                  <strong>Save as Draft:</strong> Only you can see this
                  announcement. You can edit and publish it later.
                </p>
              </div>
              <div className="info-box publish">
                <span className="info-icon">🚀</span>
                <p>
                  <strong>Publish Now:</strong> Students and parents will see
                  this announcement immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
