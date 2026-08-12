// // // // import { useEffect, useState } from "react";
// // // // import { useNavigate } from "react-router-dom";
// // // // import AdminNavbar from "../../components/Navbar2.jsx";
// // // // import AdminSidebar from "../../components/Sidebar2.jsx";

// // // // const API_BASE =
// // // //   (typeof import.meta !== "undefined" &&
// // // //     import.meta.env &&
// // // //     import.meta.env.VITE_API_BASE) ||
// // // //   "http://127.0.0.1:8000";

// // // // function getAdminToken() {
// // // //   const dashboard = (localStorage.getItem("dashboard") || "").toLowerCase();
// // // //   const isAdminDashboard =
// // // //     dashboard === "admin" || dashboard === "administrator";

// // // //   const decodeJwtHeaderAlg = (t) => {
// // // //     try {
// // // //       const [h] = String(t || "").split(".");
// // // //       if (!h) return null;
// // // //       const b64 = h.replace(/-/g, "+").replace(/_/g, "/");
// // // //       const padded = b64 + "===".slice((b64.length + 3) % 4);
// // // //       const json = JSON.parse(atob(padded));
// // // //       return json?.alg || null;
// // // //     } catch {
// // // //       return null;
// // // //     }
// // // //   };

// // // //   let token = (localStorage.getItem("admin_access_token") || "").trim();

// // // //   if (!token) {
// // // //     const candidate =
// // // //       localStorage.getItem("idToken") || localStorage.getItem("token") || "";

// // // //     const alg = decodeJwtHeaderAlg(candidate);
// // // //     if (!isAdminDashboard || alg === "HS256") {
// // // //       token = candidate;
// // // //     }
// // // //   }

// // // //   const authRaw = localStorage.getItem("auth");
// // // //   if (!token && authRaw) {
// // // //     try {
// // // //       const obj = JSON.parse(authRaw);
// // // //       const candidate = obj?.token || obj?.idToken || obj?.access_token || "";
// // // //       const alg = decodeJwtHeaderAlg(candidate);
// // // //       if (!isAdminDashboard || alg === "HS256") token = candidate;
// // // //     } catch {}
// // // //   }

// // // //   if (!token) {
// // // //     const candidate = localStorage.getItem("adminToken") || "";
// // // //     const alg = decodeJwtHeaderAlg(candidate);
// // // //     if (!isAdminDashboard || alg === "HS256") token = candidate;
// // // //   }

// // // //   token = (token || "").trim();
// // // //   if (token.toLowerCase().startsWith("bearer ")) token = token.slice(7).trim();
// // // //   return token;
// // // // }

// // // // function formatFastApiError(data) {
// // // //   if (!data) return "Request failed";
// // // //   if (typeof data === "string") return data;
// // // //   if (data.detail) {
// // // //     if (typeof data.detail === "string") return data.detail;
// // // //     if (Array.isArray(data.detail)) {
// // // //       return data.detail
// // // //         .map((e) => {
// // // //           const loc = Array.isArray(e.loc) ? e.loc.join(".") : "";
// // // //           return `${loc}: ${e.msg}`;
// // // //         })
// // // //         .join(" | ");
// // // //     }
// // // //   }
// // // //   try {
// // // //     return JSON.stringify(data);
// // // //   } catch {
// // // //     return "Request failed";
// // // //   }
// // // // }

// // // // const globalStyles = `
// // // // .admin-create-announcement {
// // // //   padding: 2rem 2.5rem 3rem;
// // // //   max-width: 900px;
// // // //   margin: 0 auto;
// // // //   width: 100%;
// // // //   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// // // // }

// // // // .admin-create-announcement .page-header {
// // // //   margin-bottom: 2rem;
// // // // }

// // // // .admin-create-announcement .header-content {
// // // //   display: flex;
// // // //   align-items: center;
// // // //   gap: 1rem;
// // // // }

// // // // .admin-create-announcement .back-btn {
// // // //   background: #f1f5f9;
// // // //   border: 1px solid #e2e8f0;
// // // //   padding: 0.65rem 1rem;
// // // //   border-radius: 10px;
// // // //   cursor: pointer;
// // // //   font-weight: 700;
// // // //   transition: all 0.2s ease;
// // // // }

// // // // .admin-create-announcement .back-btn:hover {
// // // //   background: #e2e8f0;
// // // //   transform: translateX(-2px);
// // // // }

// // // // .admin-create-announcement .page-title {
// // // //   font-size: 2rem;
// // // //   font-weight: 800;
// // // //   color: #0f172a;
// // // //   margin: 0;
// // // // }

// // // // .admin-create-announcement .gradient-text {
// // // //   background: linear-gradient(135deg, #2563eb, #7c3aed);
// // // //   -webkit-background-clip: text;
// // // //   -webkit-text-fill-color: transparent;
// // // //   background-clip: text;
// // // // }

// // // // .admin-create-announcement .notification {
// // // //   border-radius: 12px;
// // // //   padding: 1rem 1.1rem;
// // // //   margin-bottom: 1.5rem;
// // // //   font-weight: 600;
// // // // }

// // // // .admin-create-announcement .notification.error {
// // // //   background: #fef2f2;
// // // //   border: 1px solid #fecaca;
// // // //   color: #991b1b;
// // // // }

// // // // .admin-create-announcement .notification.success {
// // // //   background: #f0fdf4;
// // // //   border: 1px solid #bbf7d0;
// // // //   color: #166534;
// // // // }

// // // // .admin-create-announcement .form-container {
// // // //   background: white;
// // // //   border-radius: 16px;
// // // //   padding: 2rem;
// // // //   box-shadow: 0 4px 12px rgba(0,0,0,0.08);
// // // //   border: 1px solid #e2e8f0;
// // // // }

// // // // .admin-create-announcement .form-group {
// // // //   margin-bottom: 1.5rem;
// // // // }

// // // // .admin-create-announcement .form-group label {
// // // //   display: block;
// // // //   margin-bottom: 0.5rem;
// // // //   font-weight: 700;
// // // //   color: #0f172a;
// // // //   font-size: 0.95rem;
// // // // }

// // // // .admin-create-announcement .input,
// // // // .admin-create-announcement .textarea,
// // // // .admin-create-announcement .select {
// // // //   width: 100%;
// // // //   padding: 0.85rem 0.95rem;
// // // //   border-radius: 10px;
// // // //   border: 1px solid #e2e8f0;
// // // //   outline: none;
// // // //   font-size: 1rem;
// // // //   font-family: inherit;
// // // //   transition: all 0.2s ease;
// // // // }

// // // // .admin-create-announcement .input:focus,
// // // // .admin-create-announcement .textarea:focus,
// // // // .admin-create-announcement .select:focus {
// // // //   border-color: #93c5fd;
// // // //   box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
// // // // }

// // // // .admin-create-announcement .textarea {
// // // //   resize: vertical;
// // // //   min-height: 150px;
// // // // }

// // // // .admin-create-announcement .checkbox-group {
// // // //   display: flex;
// // // //   gap: 1.25rem;
// // // //   flex-wrap: wrap;
// // // // }

// // // // .admin-create-announcement .checkbox {
// // // //   display: flex;
// // // //   align-items: center;
// // // //   gap: 0.5rem;
// // // //   cursor: pointer;
// // // //   font-weight: 600;
// // // // }

// // // // .admin-create-announcement .checkbox input[type="checkbox"] {
// // // //   width: 18px;
// // // //   height: 18px;
// // // //   cursor: pointer;
// // // // }

// // // // .admin-create-announcement .form-actions {
// // // //   display: flex;
// // // //   gap: 0.75rem;
// // // //   flex-wrap: wrap;
// // // //   margin-top: 2rem;
// // // // }

// // // // .admin-create-announcement .btn-primary,
// // // // .admin-create-announcement .btn-secondary {
// // // //   border: none;
// // // //   border-radius: 10px;
// // // //   padding: 0.85rem 1.5rem;
// // // //   font-weight: 800;
// // // //   cursor: pointer;
// // // //   transition: all 0.2s ease;
// // // //   font-size: 1rem;
// // // // }

// // // // .admin-create-announcement .btn-primary {
// // // //   background: linear-gradient(135deg, #3b82f6, #2563eb);
// // // //   color: white;
// // // //   box-shadow: 0 8px 22px rgba(59, 130, 246, 0.25);
// // // //   flex: 1;
// // // //   min-width: 180px;
// // // // }

// // // // .admin-create-announcement .btn-primary:hover:not(:disabled) {
// // // //   transform: translateY(-2px);
// // // //   box-shadow: 0 12px 28px rgba(59, 130, 246, 0.35);
// // // // }

// // // // .admin-create-announcement .btn-primary:disabled {
// // // //   opacity: 0.55;
// // // //   cursor: not-allowed;
// // // //   box-shadow: none;
// // // // }

// // // // .admin-create-announcement .btn-secondary {
// // // //   background: #f1f5f9;
// // // //   color: #0f172a;
// // // //   border: 1px solid #e2e8f0;
// // // // }

// // // // .admin-create-announcement .btn-secondary:hover:not(:disabled) {
// // // //   background: #e2e8f0;
// // // // }

// // // // .admin-create-announcement .help-text {
// // // //   font-size: 0.875rem;
// // // //   color: #64748b;
// // // //   margin-top: 0.5rem;
// // // //   display: block;
// // // // }

// // // // @media (max-width: 768px) {
// // // //   .admin-create-announcement { padding: 1.25rem; }
// // // //   .admin-create-announcement .form-container { padding: 1.25rem; }
// // // // }
// // // // `;

// // // // export default function AdminAnnouncementCreate() {
// // // //   const navigate = useNavigate();
// // // //   const [sidebarOpen, setSidebarOpen] = useState(false);

// // // //   const [formData, setFormData] = useState({
// // // //     title: "",
// // // //     message: "",
// // // //     visibleTo: ["student", "teacher", "parent"],
// // // //     priority: "normal",
// // // //   });

// // // //   const [loading, setLoading] = useState(false);
// // // //   const [notification, setNotification] = useState(null);

// // // //   const showNotification = (message, type = "success") => {
// // // //     setNotification({ message, type });
// // // //     setTimeout(() => setNotification(null), 5000);
// // // //   };

// // // //   useEffect(() => {
// // // //     const styleElement = document.createElement("style");
// // // //     styleElement.innerHTML = globalStyles;
// // // //     document.head.appendChild(styleElement);
// // // //     return () => document.head.removeChild(styleElement);
// // // //   }, []);

// // // //   const handleInputChange = (e) => {
// // // //     const { name, value } = e.target;
// // // //     setFormData((prev) => ({ ...prev, [name]: value }));
// // // //   };

// // // //   const toggleVisibility = (role) => {
// // // //     setFormData((prev) => ({
// // // //       ...prev,
// // // //       visibleTo: prev.visibleTo.includes(role)
// // // //         ? prev.visibleTo.filter((r) => r !== role)
// // // //         : [...prev.visibleTo, role],
// // // //     }));
// // // //   };

// // // //   async function adminFetch(path, opts = {}) {
// // // //     const token = getAdminToken();

// // // //     if (!token) {
// // // //       throw new Error("Admin token missing. Please log in as Admin.");
// // // //     }

// // // //     const res = await fetch(`${API_BASE}${path}`, {
// // // //       ...opts,
// // // //       headers: {
// // // //         ...(opts.headers || {}),
// // // //         Authorization: `Bearer ${token}`,
// // // //         "Content-Type": "application/json",
// // // //       },
// // // //     });

// // // //     const text = await res.text();
// // // //     let data;
// // // //     try {
// // // //       data = text ? JSON.parse(text) : null;
// // // //     } catch {
// // // //       data = text || null;
// // // //     }

// // // //     if (res.status === 401) {
// // // //       throw new Error(
// // // //         formatFastApiError(data) || "Unauthorized - Please login as admin",
// // // //       );
// // // //     }

// // // //     if (!res.ok) {
// // // //       throw new Error(
// // // //         formatFastApiError(data) || `Request failed (${res.status})`,
// // // //       );
// // // //     }

// // // //     return data;
// // // //   }

// // // //   async function onCreate(saveAsDraft = true) {
// // // //     if (!formData.title.trim()) {
// // // //       showNotification("❌ Please enter a title", "error");
// // // //       return;
// // // //     }
// // // //     if (!formData.message.trim()) {
// // // //       showNotification("❌ Please enter a message", "error");
// // // //       return;
// // // //     }

// // // //     const payload = {
// // // //       title: formData.title.trim(),
// // // //       message: formData.message.trim(),
// // // //       targetType: "school",
// // // //       targetClass: null,
// // // //       visibleTo: formData.visibleTo,
// // // //       priority: formData.priority,
// // // //       attachments: [],
// // // //     };

// // // //     setLoading(true);
// // // //     try {
// // // //       const response = await adminFetch("/api/admin/announcements", {
// // // //         method: "POST",
// // // //         body: JSON.stringify(payload),
// // // //       });

// // // //       if (saveAsDraft) {
// // // //         showNotification("✅ Announcement saved as draft!", "success");
// // // //       } else {
// // // //         // Publish immediately after creation
// // // //         const announcementId = response?.announcementId || response?._id;
// // // //         if (announcementId) {
// // // //           await adminFetch(
// // // //             `/api/admin/announcements/${announcementId}/publish`,
// // // //             {
// // // //               method: "POST",
// // // //             },
// // // //           );
// // // //         }
// // // //         showNotification("✅ Announcement published successfully!", "success");
// // // //       }

// // // //       setTimeout(() => navigate("/admin/announcements"), 1500);
// // // //     } catch (e) {
// // // //       showNotification(
// // // //         e?.message || "❌ Failed to create announcement",
// // // //         "error",
// // // //       );
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //   }

// // // //   return (
// // // //     <div className="dashboard-container">
// // // //       <AdminNavbar onMenu={() => setSidebarOpen(true)} />
// // // //       <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

// // // //       <div className="dashboard-main">
// // // //         <div className="admin-create-announcement">
// // // //           <header className="page-header">
// // // //             <div className="header-content">
// // // //               <button
// // // //                 onClick={() => navigate("/admin/announcements")}
// // // //                 className="back-btn"
// // // //               >
// // // //                 ← Back
// // // //               </button>
// // // //               <h1 className="page-title">
// // // //                 <span className="gradient-text">Create</span> Announcement
// // // //               </h1>
// // // //             </div>
// // // //           </header>

// // // //           {notification && (
// // // //             <div className={`notification ${notification.type}`}>
// // // //               {notification.message}
// // // //             </div>
// // // //           )}

// // // //           <div className="form-container">
// // // //             <div className="form-group">
// // // //               <label>Title *</label>
// // // //               <input
// // // //                 type="text"
// // // //                 name="title"
// // // //                 value={formData.title}
// // // //                 onChange={handleInputChange}
// // // //                 placeholder="Enter announcement title"
// // // //                 maxLength={150}
// // // //                 className="input"
// // // //               />
// // // //             </div>

// // // //             <div className="form-group">
// // // //               <label>Message *</label>
// // // //               <textarea
// // // //                 name="message"
// // // //                 value={formData.message}
// // // //                 onChange={handleInputChange}
// // // //                 placeholder="Enter announcement message..."
// // // //                 rows={6}
// // // //                 className="textarea"
// // // //               />
// // // //             </div>

// // // //             <div className="form-group">
// // // //               <label>Visible To *</label>
// // // //               <div className="checkbox-group">
// // // //                 <label className="checkbox">
// // // //                   <input
// // // //                     type="checkbox"
// // // //                     checked={formData.visibleTo.includes("student")}
// // // //                     onChange={() => toggleVisibility("student")}
// // // //                   />
// // // //                   Students
// // // //                 </label>
// // // //                 <label className="checkbox">
// // // //                   <input
// // // //                     type="checkbox"
// // // //                     checked={formData.visibleTo.includes("parent")}
// // // //                     onChange={() => toggleVisibility("parent")}
// // // //                   />
// // // //                   Parents
// // // //                 </label>
// // // //                 <label className="checkbox">
// // // //                   <input
// // // //                     type="checkbox"
// // // //                     checked={formData.visibleTo.includes("teacher")}
// // // //                     onChange={() => toggleVisibility("teacher")}
// // // //                   />
// // // //                   Teachers
// // // //                 </label>
// // // //               </div>
// // // //               <span className="help-text">
// // // //                 Select who can view this school-wide announcement
// // // //               </span>
// // // //             </div>

// // // //             <div className="form-group">
// // // //               <label>Priority</label>
// // // //               <select
// // // //                 name="priority"
// // // //                 value={formData.priority}
// // // //                 onChange={handleInputChange}
// // // //                 className="select"
// // // //               >
// // // //                 <option value="low">🟢 Low</option>
// // // //                 <option value="normal">🟡 Normal</option>
// // // //                 <option value="high">🔴 High</option>
// // // //               </select>
// // // //             </div>

// // // //             <div className="form-actions">
// // // //               <button
// // // //                 onClick={() => onCreate(true)}
// // // //                 className="btn-secondary"
// // // //                 disabled={loading}
// // // //               >
// // // //                 {loading ? "⏳ Saving..." : "📝 Save as Draft"}
// // // //               </button>
// // // //               <button
// // // //                 onClick={() => onCreate(false)}
// // // //                 className="btn-primary"
// // // //                 disabled={loading}
// // // //               >
// // // //                 {loading ? "⏳ Publishing..." : "🚀 Publish Now"}
// // // //               </button>
// // // //             </div>
// // // //           </div>
// // // //         </div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // import { useEffect, useState } from "react";
// // // import { useNavigate } from "react-router-dom";
// // // import AdminNavbar from "../../components/Navbar2.jsx";
// // // import AdminSidebar from "../../components/Sidebar2.jsx";

// // // const API_BASE =
// // //   (typeof import.meta !== "undefined" &&
// // //     import.meta.env &&
// // //     import.meta.env.VITE_API_BASE) ||
// // //   "http://127.0.0.1:8000";

// // // function getAdminToken() {
// // //   const dashboard = (localStorage.getItem("dashboard") || "").toLowerCase();
// // //   const isAdminDashboard =
// // //     dashboard === "admin" || dashboard === "administrator";

// // //   const decodeJwtHeaderAlg = (t) => {
// // //     try {
// // //       const [h] = String(t || "").split(".");
// // //       if (!h) return null;
// // //       const b64 = h.replace(/-/g, "+").replace(/_/g, "/");
// // //       const padded = b64 + "===".slice((b64.length + 3) % 4);
// // //       const json = JSON.parse(atob(padded));
// // //       return json?.alg || null;
// // //     } catch {
// // //       return null;
// // //     }
// // //   };

// // //   let token = (localStorage.getItem("admin_access_token") || "").trim();

// // //   if (!token) {
// // //     const candidate =
// // //       localStorage.getItem("idToken") || localStorage.getItem("token") || "";
// // //     const alg = decodeJwtHeaderAlg(candidate);
// // //     if (!isAdminDashboard || alg === "HS256") {
// // //       token = candidate;
// // //     }
// // //   }

// // //   const authRaw = localStorage.getItem("auth");
// // //   if (!token && authRaw) {
// // //     try {
// // //       const obj = JSON.parse(authRaw);
// // //       const candidate = obj?.token || obj?.idToken || obj?.access_token || "";
// // //       const alg = decodeJwtHeaderAlg(candidate);
// // //       if (!isAdminDashboard || alg === "HS256") token = candidate;
// // //     } catch {}
// // //   }

// // //   if (!token) {
// // //     const candidate = localStorage.getItem("adminToken") || "";
// // //     const alg = decodeJwtHeaderAlg(candidate);
// // //     if (!isAdminDashboard || alg === "HS256") token = candidate;
// // //   }

// // //   token = (token || "").trim();
// // //   if (token.toLowerCase().startsWith("bearer ")) token = token.slice(7).trim();
// // //   return token;
// // // }

// // // function formatFastApiError(data) {
// // //   if (!data) return "Request failed";
// // //   if (typeof data === "string") return data;
// // //   if (data.detail) {
// // //     if (typeof data.detail === "string") return data.detail;
// // //     if (Array.isArray(data.detail)) {
// // //       return data.detail
// // //         .map((e) => {
// // //           const loc = Array.isArray(e.loc) ? e.loc.join(".") : "";
// // //           return `${loc}: ${e.msg}`;
// // //         })
// // //         .join(" | ");
// // //     }
// // //   }
// // //   try {
// // //     return JSON.stringify(data);
// // //   } catch {
// // //     return "Request failed";
// // //   }
// // // }

// // // const globalStyles = `
// // // .admin-create-announcement {
// // //   padding: 2rem 2.5rem 3rem;
// // //   max-width: 900px;
// // //   margin: 0 auto;
// // //   width: 100%;
// // //   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// // // }

// // // .admin-create-announcement .page-header {
// // //   margin-bottom: 2rem;
// // // }

// // // .admin-create-announcement .header-content {
// // //   display: flex;
// // //   align-items: center;
// // //   gap: 1rem;
// // // }

// // // .admin-create-announcement .back-btn {
// // //   background: #f1f5f9;
// // //   border: 1px solid #e2e8f0;
// // //   padding: 0.65rem 1rem;
// // //   border-radius: 10px;
// // //   cursor: pointer;
// // //   font-weight: 700;
// // //   transition: all 0.2s ease;
// // // }

// // // .admin-create-announcement .back-btn:hover {
// // //   background: #e2e8f0;
// // //   transform: translateX(-2px);
// // // }

// // // .admin-create-announcement .page-title {
// // //   font-size: 2rem;
// // //   font-weight: 800;
// // //   color: #0f172a;
// // //   margin: 0;
// // // }

// // // .admin-create-announcement .gradient-text {
// // //   background: linear-gradient(135deg, #2563eb, #7c3aed);
// // //   -webkit-background-clip: text;
// // //   -webkit-text-fill-color: transparent;
// // //   background-clip: text;
// // // }

// // // .admin-create-announcement .notification {
// // //   border-radius: 12px;
// // //   padding: 1rem 1.1rem;
// // //   margin-bottom: 1.5rem;
// // //   font-weight: 600;
// // // }

// // // .admin-create-announcement .notification.error {
// // //   background: #fef2f2;
// // //   border: 1px solid #fecaca;
// // //   color: #991b1b;
// // // }

// // // .admin-create-announcement .notification.success {
// // //   background: #f0fdf4;
// // //   border: 1px solid #bbf7d0;
// // //   color: #166534;
// // // }

// // // .admin-create-announcement .form-container {
// // //   background: white;
// // //   border-radius: 16px;
// // //   padding: 2rem;
// // //   box-shadow: 0 4px 12px rgba(0,0,0,0.08);
// // //   border: 1px solid #e2e8f0;
// // // }

// // // .admin-create-announcement .form-group {
// // //   margin-bottom: 1.5rem;
// // // }

// // // .admin-create-announcement .form-group label {
// // //   display: block;
// // //   margin-bottom: 0.5rem;
// // //   font-weight: 700;
// // //   color: #0f172a;
// // //   font-size: 0.95rem;
// // // }

// // // .admin-create-announcement .input,
// // // .admin-create-announcement .textarea,
// // // .admin-create-announcement .select {
// // //   width: 100%;
// // //   padding: 0.85rem 0.95rem;
// // //   border-radius: 10px;
// // //   border: 1px solid #e2e8f0;
// // //   outline: none;
// // //   font-size: 1rem;
// // //   font-family: inherit;
// // //   transition: all 0.2s ease;
// // // }

// // // .admin-create-announcement .input:focus,
// // // .admin-create-announcement .textarea:focus,
// // // .admin-create-announcement .select:focus {
// // //   border-color: #93c5fd;
// // //   box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
// // // }

// // // .admin-create-announcement .textarea {
// // //   resize: vertical;
// // //   min-height: 150px;
// // // }

// // // /* ✅ make file input nice */
// // // .admin-create-announcement input[type="file"].input {
// // //   padding: 0.65rem 0.75rem;
// // // }

// // // .admin-create-announcement .checkbox-group {
// // //   display: flex;
// // //   gap: 1.25rem;
// // //   flex-wrap: wrap;
// // // }

// // // .admin-create-announcement .checkbox {
// // //   display: flex;
// // //   align-items: center;
// // //   gap: 0.5rem;
// // //   cursor: pointer;
// // //   font-weight: 600;
// // // }

// // // .admin-create-announcement .checkbox input[type="checkbox"] {
// // //   width: 18px;
// // //   height: 18px;
// // //   cursor: pointer;
// // // }

// // // .admin-create-announcement .form-actions {
// // //   display: flex;
// // //   gap: 0.75rem;
// // //   flex-wrap: wrap;
// // //   margin-top: 2rem;
// // // }

// // // .admin-create-announcement .btn-primary,
// // // .admin-create-announcement .btn-secondary {
// // //   border: none;
// // //   border-radius: 10px;
// // //   padding: 0.85rem 1.5rem;
// // //   font-weight: 800;
// // //   cursor: pointer;
// // //   transition: all 0.2s ease;
// // //   font-size: 1rem;
// // // }

// // // .admin-create-announcement .btn-primary {
// // //   background: linear-gradient(135deg, #3b82f6, #2563eb);
// // //   color: white;
// // //   box-shadow: 0 8px 22px rgba(59, 130, 246, 0.25);
// // //   flex: 1;
// // //   min-width: 180px;
// // // }

// // // .admin-create-announcement .btn-primary:hover:not(:disabled) {
// // //   transform: translateY(-2px);
// // //   box-shadow: 0 12px 28px rgba(59, 130, 246, 0.35);
// // // }

// // // .admin-create-announcement .btn-primary:disabled {
// // //   opacity: 0.55;
// // //   cursor: not-allowed;
// // //   box-shadow: none;
// // // }

// // // .admin-create-announcement .btn-secondary {
// // //   background: #f1f5f9;
// // //   color: #0f172a;
// // //   border: 1px solid #e2e8f0;
// // // }

// // // .admin-create-announcement .btn-secondary:hover:not(:disabled) {
// // //   background: #e2e8f0;
// // // }

// // // .admin-create-announcement .help-text {
// // //   font-size: 0.875rem;
// // //   color: #64748b;
// // //   margin-top: 0.5rem;
// // //   display: block;
// // // }

// // // /* ✅ selected files chips */
// // // .admin-create-announcement .attachments-row {
// // //   display: flex;
// // //   flex-wrap: wrap;
// // //   gap: 0.5rem;
// // //   margin-top: 0.75rem;
// // // }

// // // .admin-create-announcement .chip {
// // //   background: #eef2ff;
// // //   color: #3730a3;
// // //   border: 1px solid #c7d2fe;
// // //   padding: 0.35rem 0.6rem;
// // //   border-radius: 9999px;
// // //   font-size: 0.85rem;
// // //   display: inline-flex;
// // //   align-items: center;
// // //   gap: 0.5rem;
// // // }

// // // .admin-create-announcement .chip button {
// // //   border: none;
// // //   background: transparent;
// // //   cursor: pointer;
// // //   font-size: 0.95rem;
// // //   line-height: 1;
// // //   color: #3730a3;
// // // }

// // // @media (max-width: 768px) {
// // //   .admin-create-announcement { padding: 1.25rem; }
// // //   .admin-create-announcement .form-container { padding: 1.25rem; }
// // // }
// // // `;

// // // export default function AdminAnnouncementCreate() {
// // //   const navigate = useNavigate();
// // //   const [sidebarOpen, setSidebarOpen] = useState(false);

// // //   const [formData, setFormData] = useState({
// // //     title: "",
// // //     message: "",
// // //     visibleTo: ["student", "teacher", "parent"],
// // //     priority: "normal",
// // //   });

// // //   // ✅ NEW: file attachments
// // //   const [attachmentsFiles, setAttachmentsFiles] = useState([]);

// // //   const [loading, setLoading] = useState(false);
// // //   const [notification, setNotification] = useState(null);

// // //   const showNotification = (message, type = "success") => {
// // //     setNotification({ message, type });
// // //     setTimeout(() => setNotification(null), 5000);
// // //   };

// // //   useEffect(() => {
// // //     const styleElement = document.createElement("style");
// // //     styleElement.innerHTML = globalStyles;
// // //     document.head.appendChild(styleElement);
// // //     return () => document.head.removeChild(styleElement);
// // //   }, []);

// // //   const handleInputChange = (e) => {
// // //     const { name, value } = e.target;
// // //     setFormData((prev) => ({ ...prev, [name]: value }));
// // //   };

// // //   const toggleVisibility = (role) => {
// // //     setFormData((prev) => ({
// // //       ...prev,
// // //       visibleTo: prev.visibleTo.includes(role)
// // //         ? prev.visibleTo.filter((r) => r !== role)
// // //         : [...prev.visibleTo, role],
// // //     }));
// // //   };

// // //   const removeSelectedFile = (idx) => {
// // //     setAttachmentsFiles((prev) => prev.filter((_, i) => i !== idx));
// // //   };

// // //   // ✅ UPDATED: supports JSON + FormData
// // //   async function adminFetch(path, opts = {}) {
// // //     const token = getAdminToken();
// // //     if (!token) throw new Error("Admin token missing. Please log in as Admin.");

// // //     const isFormData = opts.body instanceof FormData;

// // //     const res = await fetch(`${API_BASE}${path}`, {
// // //       ...opts,
// // //       headers: {
// // //         ...(opts.headers || {}),
// // //         Authorization: `Bearer ${token}`,
// // //         ...(isFormData ? {} : { "Content-Type": "application/json" }),
// // //       },
// // //     });

// // //     const text = await res.text();
// // //     let data;
// // //     try {
// // //       data = text ? JSON.parse(text) : null;
// // //     } catch {
// // //       data = text || null;
// // //     }

// // //     if (res.status === 401) {
// // //       throw new Error(
// // //         formatFastApiError(data) || "Unauthorized - Please login as admin",
// // //       );
// // //     }
// // //     if (!res.ok) {
// // //       throw new Error(
// // //         formatFastApiError(data) || `Request failed (${res.status})`,
// // //       );
// // //     }
// // //     return data;
// // //   }

// // //   // ✅ UPDATED: upload attachments using FormData
// // //   async function onCreate(saveAsDraft = true) {
// // //     if (!formData.title.trim()) {
// // //       showNotification("❌ Please enter a title", "error");
// // //       return;
// // //     }
// // //     if (!formData.message.trim()) {
// // //       showNotification("❌ Please enter a message", "error");
// // //       return;
// // //     }

// // //     setLoading(true);
// // //     try {
// // //       // multipart form data
// // //       const fd = new FormData();
// // //       fd.append("title", formData.title.trim());
// // //       fd.append("message", formData.message.trim());
// // //       fd.append("targetType", "school");
// // //       fd.append("targetClass", ""); // optional
// // //       fd.append("priority", formData.priority);

// // //       // visibleTo as repeated values (FastAPI friendly)
// // //       (formData.visibleTo || []).forEach((v) => fd.append("visibleTo", v));

// // //       // files
// // //       attachmentsFiles.forEach((file) => fd.append("files", file));

// // //       const response = await adminFetch("/api/admin/announcements", {
// // //         method: "POST",
// // //         body: fd,
// // //       });

// // //       if (saveAsDraft) {
// // //         showNotification("✅ Announcement saved as draft!", "success");
// // //       } else {
// // //         const announcementId = response?.announcementId || response?._id;
// // //         if (announcementId) {
// // //           await adminFetch(
// // //             `/api/admin/announcements/${announcementId}/publish`,
// // //             {
// // //               method: "POST",
// // //             },
// // //           );
// // //         }
// // //         showNotification("✅ Announcement published successfully!", "success");
// // //       }

// // //       setTimeout(() => navigate("/admin/announcements"), 1500);
// // //     } catch (e) {
// // //       showNotification(
// // //         e?.message || "❌ Failed to create announcement",
// // //         "error",
// // //       );
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   }

// // //   return (
// // //     <div className="dashboard-container">
// // //       <AdminNavbar onMenu={() => setSidebarOpen(true)} />
// // //       <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

// // //       <div className="dashboard-main">
// // //         <div className="admin-create-announcement">
// // //           <header className="page-header">
// // //             <div className="header-content">
// // //               <button
// // //                 onClick={() => navigate("/admin/announcements")}
// // //                 className="back-btn"
// // //               >
// // //                 ← Back
// // //               </button>
// // //               <h1 className="page-title">
// // //                 <span className="gradient-text">Create</span> Announcement
// // //               </h1>
// // //             </div>
// // //           </header>

// // //           {notification && (
// // //             <div className={`notification ${notification.type}`}>
// // //               {notification.message}
// // //             </div>
// // //           )}

// // //           <div className="form-container">
// // //             <div className="form-group">
// // //               <label>Title *</label>
// // //               <input
// // //                 type="text"
// // //                 name="title"
// // //                 value={formData.title}
// // //                 onChange={handleInputChange}
// // //                 placeholder="Enter announcement title"
// // //                 maxLength={150}
// // //                 className="input"
// // //               />
// // //             </div>

// // //             <div className="form-group">
// // //               <label>Message *</label>
// // //               <textarea
// // //                 name="message"
// // //                 value={formData.message}
// // //                 onChange={handleInputChange}
// // //                 placeholder="Enter announcement message..."
// // //                 rows={6}
// // //                 className="textarea"
// // //               />
// // //             </div>

// // //             <div className="form-group">
// // //               <label>Visible To *</label>
// // //               <div className="checkbox-group">
// // //                 <label className="checkbox">
// // //                   <input
// // //                     type="checkbox"
// // //                     checked={formData.visibleTo.includes("student")}
// // //                     onChange={() => toggleVisibility("student")}
// // //                   />
// // //                   Students
// // //                 </label>
// // //                 <label className="checkbox">
// // //                   <input
// // //                     type="checkbox"
// // //                     checked={formData.visibleTo.includes("parent")}
// // //                     onChange={() => toggleVisibility("parent")}
// // //                   />
// // //                   Parents
// // //                 </label>
// // //                 <label className="checkbox">
// // //                   <input
// // //                     type="checkbox"
// // //                     checked={formData.visibleTo.includes("teacher")}
// // //                     onChange={() => toggleVisibility("teacher")}
// // //                   />
// // //                   Teachers
// // //                 </label>
// // //               </div>
// // //               <span className="help-text">
// // //                 Select who can view this school-wide announcement
// // //               </span>
// // //             </div>

// // //             <div className="form-group">
// // //               <label>Priority</label>
// // //               <select
// // //                 name="priority"
// // //                 value={formData.priority}
// // //                 onChange={handleInputChange}
// // //                 className="select"
// // //               >
// // //                 <option value="low">🟢 Low</option>
// // //                 <option value="normal">🟡 Normal</option>
// // //                 <option value="high">🔴 High</option>
// // //               </select>
// // //             </div>

// // //             {/* ✅ NEW: file upload */}
// // //             <div className="form-group">
// // //               <label>Attachments (optional)</label>
// // //               <input
// // //                 type="file"
// // //                 multiple
// // //                 className="input"
// // //                 onChange={(e) =>
// // //                   setAttachmentsFiles(Array.from(e.target.files || []))
// // //                 }
// // //               />
// // //               <span className="help-text">
// // //                 You can attach multiple files (PDF, images, docs). Files will
// // //                 upload on Save/Publish.
// // //               </span>

// // //               {attachmentsFiles.length > 0 && (
// // //                 <div className="attachments-row">
// // //                   {attachmentsFiles.map((f, idx) => (
// // //                     <span className="chip" key={`${f.name}-${idx}`}>
// // //                       📎 {f.name}
// // //                       <button
// // //                         type="button"
// // //                         onClick={() => removeSelectedFile(idx)}
// // //                         title="Remove"
// // //                       >
// // //                         ✕
// // //                       </button>
// // //                     </span>
// // //                   ))}
// // //                 </div>
// // //               )}
// // //             </div>

// // //             <div className="form-actions">
// // //               <button
// // //                 onClick={() => onCreate(true)}
// // //                 className="btn-secondary"
// // //                 disabled={loading}
// // //               >
// // //                 {loading ? "⏳ Saving..." : "📝 Save as Draft"}
// // //               </button>

// // //               <button
// // //                 onClick={() => onCreate(false)}
// // //                 className="btn-primary"
// // //                 disabled={loading}
// // //               >
// // //                 {loading ? "⏳ Publishing..." : "🚀 Publish Now"}
// // //               </button>
// // //             </div>
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // import { useEffect, useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import AdminNavbar from "../../components/Navbar2.jsx";
// // import AdminSidebar from "../../components/Sidebar2.jsx";

// // const API_BASE =
// //   (typeof import.meta !== "undefined" &&
// //     import.meta.env &&
// //     import.meta.env.VITE_API_BASE) ||
// //   "http://127.0.0.1:8000";

// // function formatFastApiError(data) {
// //   if (!data) return "Request failed";
// //   if (typeof data === "string") return data;
// //   if (data.detail) {
// //     if (typeof data.detail === "string") return data.detail;
// //     if (Array.isArray(data.detail)) {
// //       return data.detail
// //         .map((e) => {
// //           const loc = Array.isArray(e.loc) ? e.loc.join(".") : "";
// //           return `${loc}: ${e.msg}`;
// //         })
// //         .join(" | ");
// //     }
// //   }
// //   try {
// //     return JSON.stringify(data);
// //   } catch {
// //     return "Request failed";
// //   }
// // }

// // // ✅ Admin token ONLY (no idToken fallback)
// // function getAdminJwt() {
// //   const t =
// //     localStorage.getItem("admin_access_token") ||
// //     sessionStorage.getItem("admin_access_token") ||
// //     "";
// //   return t.trim().toLowerCase().startsWith("bearer ")
// //     ? t.trim().slice(7).trim()
// //     : t.trim();
// // }

// // // ✅ FormData request for admin upload/create (JWT only)
// // async function adminRequest(path, { method = "GET", body, headers } = {}) {
// //   const token = getAdminJwt();
// //   if (!token) throw new Error("Admin token missing. Please login again.");

// //   const isFormData = body instanceof FormData;

// //   const res = await fetch(`${API_BASE}${path}`, {
// //     method,
// //     headers: {
// //       ...(headers || {}),
// //       Authorization: `Bearer ${token}`,
// //       ...(isFormData ? {} : { "Content-Type": "application/json" }),
// //     },
// //     body:
// //       body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
// //   });

// //   const text = await res.text();
// //   let data;
// //   try {
// //     data = text ? JSON.parse(text) : null;
// //   } catch {
// //     data = text || null;
// //   }

// //   if (!res.ok) {
// //     throw new Error(
// //       formatFastApiError(data) || `Request failed (${res.status})`,
// //     );
// //   }

// //   return data;
// // }

// // const globalStyles = `
// // /* (YOUR SAME CSS - unchanged) */
// // .admin-create-announcement {
// //   padding: 2rem 2.5rem 3rem;
// //   max-width: 900px;
// //   margin: 0 auto;
// //   width: 100%;
// //   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// // }
// // .admin-create-announcement .page-header { margin-bottom: 2rem; }
// // .admin-create-announcement .header-content { display: flex; align-items: center; gap: 1rem; }
// // .admin-create-announcement .back-btn {
// //   background: #f1f5f9; border: 1px solid #e2e8f0;
// //   padding: 0.65rem 1rem; border-radius: 10px;
// //   cursor: pointer; font-weight: 700; transition: all 0.2s ease;
// // }
// // .admin-create-announcement .back-btn:hover { background: #e2e8f0; transform: translateX(-2px); }
// // .admin-create-announcement .page-title { font-size: 2rem; font-weight: 800; color: #0f172a; margin: 0; }
// // .admin-create-announcement .gradient-text {
// //   background: linear-gradient(135deg, #2563eb, #7c3aed);
// //   -webkit-background-clip: text; -webkit-text-fill-color: transparent;
// //   background-clip: text;
// // }
// // .admin-create-announcement .notification { border-radius: 12px; padding: 1rem 1.1rem; margin-bottom: 1.5rem; font-weight: 600; }
// // .admin-create-announcement .notification.error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
// // .admin-create-announcement .notification.success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; }
// // .admin-create-announcement .form-container {
// //   background: white; border-radius: 16px; padding: 2rem;
// //   box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;
// // }
// // .admin-create-announcement .form-group { margin-bottom: 1.5rem; }
// // .admin-create-announcement .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 700; color: #0f172a; font-size: 0.95rem; }
// // .admin-create-announcement .input,
// // .admin-create-announcement .textarea,
// // .admin-create-announcement .select {
// //   width: 100%; padding: 0.85rem 0.95rem; border-radius: 10px;
// //   border: 1px solid #e2e8f0; outline: none; font-size: 1rem;
// //   font-family: inherit; transition: all 0.2s ease;
// // }
// // .admin-create-announcement .input:focus,
// // .admin-create-announcement .textarea:focus,
// // .admin-create-announcement .select:focus { border-color: #93c5fd; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15); }
// // .admin-create-announcement .textarea { resize: vertical; min-height: 150px; }
// // .admin-create-announcement input[type="file"].input { padding: 0.65rem 0.75rem; }
// // .admin-create-announcement .checkbox-group { display: flex; gap: 1.25rem; flex-wrap: wrap; }
// // .admin-create-announcement .checkbox { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-weight: 600; }
// // .admin-create-announcement .checkbox input[type="checkbox"] { width: 18px; height: 18px; cursor: pointer; }
// // .admin-create-announcement .form-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 2rem; }
// // .admin-create-announcement .btn-primary,
// // .admin-create-announcement .btn-secondary {
// //   border: none; border-radius: 10px; padding: 0.85rem 1.5rem;
// //   font-weight: 800; cursor: pointer; transition: all 0.2s ease; font-size: 1rem;
// // }
// // .admin-create-announcement .btn-primary {
// //   background: linear-gradient(135deg, #3b82f6, #2563eb);
// //   color: white; box-shadow: 0 8px 22px rgba(59, 130, 246, 0.25);
// //   flex: 1; min-width: 180px;
// // }
// // .admin-create-announcement .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(59, 130, 246, 0.35); }
// // .admin-create-announcement .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
// // .admin-create-announcement .btn-secondary { background: #f1f5f9; color: #0f172a; border: 1px solid #e2e8f0; }
// // .admin-create-announcement .btn-secondary:hover:not(:disabled) { background: #e2e8f0; }
// // .admin-create-announcement .help-text { font-size: 0.875rem; color: #64748b; margin-top: 0.5rem; display: block; }
// // .admin-create-announcement .attachments-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
// // .admin-create-announcement .chip {
// //   background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe;
// //   padding: 0.35rem 0.6rem; border-radius: 9999px; font-size: 0.85rem;
// //   display: inline-flex; align-items: center; gap: 0.5rem;
// // }
// // .admin-create-announcement .chip button { border: none; background: transparent; cursor: pointer; font-size: 0.95rem; line-height: 1; color: #3730a3; }
// // @media (max-width: 768px) {
// //   .admin-create-announcement { padding: 1.25rem; }
// //   .admin-create-announcement .form-container { padding: 1.25rem; }
// // }
// // `;

// // export default function AdminAnnouncementCreate() {
// //   const navigate = useNavigate();
// //   const [sidebarOpen, setSidebarOpen] = useState(false);
// //   const API_BASE =
// //     (typeof import.meta !== "undefined" &&
// //       import.meta.env &&
// //       import.meta.env.VITE_API_BASE) ||
// //     "http://127.0.0.1:8000";

// //   // ✅ Admin token helper (MUST exist)
// //   function getAdminToken() {
// //     // Prefer admin JWT saved at login
// //     let token =
// //       localStorage.getItem("admin_access_token") ||
// //       sessionStorage.getItem("admin_access_token") ||
// //       localStorage.getItem("token") ||
// //       localStorage.getItem("idToken") ||
// //       sessionStorage.getItem("token") ||
// //       sessionStorage.getItem("idToken") ||
// //       "";

// //     token = String(token || "").trim();
// //     if (token.toLowerCase().startsWith("bearer "))
// //       token = token.slice(7).trim();
// //     return token || null;
// //   }

// //   // ✅ Error formatter
// //   function formatFastApiError(data) {
// //     if (!data) return "Request failed";
// //     if (typeof data === "string") return data;
// //     if (data.detail) {
// //       if (typeof data.detail === "string") return data.detail;
// //       if (Array.isArray(data.detail)) {
// //         return data.detail.map((e) => e?.msg || JSON.stringify(e)).join(" | ");
// //       }
// //       return JSON.stringify(data.detail);
// //     }
// //     if (data.message) return data.message;
// //     try {
// //       return JSON.stringify(data);
// //     } catch {
// //       return "Request failed";
// //     }
// //   }

// //   const [formData, setFormData] = useState({
// //     title: "",
// //     message: "",
// //     visibleTo: ["student", "teacher", "parent"],
// //     priority: "normal",
// //   });

// //   const [attachmentsFiles, setAttachmentsFiles] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [notification, setNotification] = useState(null);

// //   const showNotification = (message, type = "success") => {
// //     setNotification({ message, type });
// //     setTimeout(() => setNotification(null), 5000);
// //   };

// //   useEffect(() => {
// //     const styleElement = document.createElement("style");
// //     styleElement.innerHTML = globalStyles;
// //     document.head.appendChild(styleElement);
// //     return () => document.head.removeChild(styleElement);
// //   }, []);

// //   const handleInputChange = (e) => {
// //     const { name, value } = e.target;
// //     setFormData((prev) => ({ ...prev, [name]: value }));
// //   };

// //   const toggleVisibility = (role) => {
// //     setFormData((prev) => ({
// //       ...prev,
// //       visibleTo: prev.visibleTo.includes(role)
// //         ? prev.visibleTo.filter((r) => r !== role)
// //         : [...prev.visibleTo, role],
// //     }));
// //   };

// //   const removeSelectedFile = (idx) => {
// //     setAttachmentsFiles((prev) => prev.filter((_, i) => i !== idx));
// //   };
// //   async function adminFetch(path, opts = {}) {
// //     const token = getAdminToken();
// //     if (!token) throw new Error("Admin token missing. Please log in again.");

// //     const isFormData = opts.body instanceof FormData;

// //     const res = await fetch(`${API_BASE}${path}`, {
// //       ...opts,
// //       headers: {
// //         ...(opts.headers || {}),
// //         Authorization: `Bearer ${token}`,
// //         ...(isFormData ? {} : { "Content-Type": "application/json" }),
// //       },
// //     });

// //     const text = await res.text();
// //     let data;
// //     try {
// //       data = text ? JSON.parse(text) : null;
// //     } catch {
// //       data = text || null;
// //     }

// //     if (!res.ok) {
// //       const msg = formatFastApiError(data) || `Request failed (${res.status})`;
// //       throw new Error(msg);
// //     }

// //     return data;
// //   }

// //   async function onCreate(saveAsDraft = true) {
// //     if (!formData.title.trim())
// //       return showNotification("❌ Please enter a title", "error");
// //     if (!formData.message.trim())
// //       return showNotification("❌ Please enter a message", "error");

// //     setLoading(true);
// //     try {
// //       const payload = {
// //         title: formData.title.trim(),
// //         message: formData.message.trim(),
// //         targetType: "school",
// //         targetClass: null,
// //         priority: formData.priority,
// //         visibleTo: formData.visibleTo,
// //         attachments: [], // ✅ empty for now
// //       };

// //       const response = await adminFetch("/api/announcements", {
// //         method: "POST",
// //         body: JSON.stringify(payload),
// //         headers: { "Content-Type": "application/json" },
// //       });

// //       showNotification("✅ Announcement created!", "success");
// //       setTimeout(() => navigate("/admin/announcements"), 1200);
// //     } catch (e) {
// //       showNotification(e?.message || "❌ Failed", "error");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   return (
// //     <div className="dashboard-container">
// //       <AdminNavbar onMenu={() => setSidebarOpen(true)} />
// //       <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

// //       <div className="dashboard-main">
// //         <div className="admin-create-announcement">
// //           <header className="page-header">
// //             <div className="header-content">
// //               <button
// //                 onClick={() => navigate("/admin/announcements")}
// //                 className="back-btn"
// //               >
// //                 ← Back
// //               </button>
// //               <h1 className="page-title">
// //                 <span className="gradient-text">Create</span> Announcement
// //               </h1>
// //             </div>
// //           </header>

// //           {notification && (
// //             <div className={`notification ${notification.type}`}>
// //               {notification.message}
// //             </div>
// //           )}

// //           <div className="form-container">
// //             <div className="form-group">
// //               <label>Title *</label>
// //               <input
// //                 type="text"
// //                 name="title"
// //                 value={formData.title}
// //                 onChange={handleInputChange}
// //                 placeholder="Enter announcement title"
// //                 maxLength={150}
// //                 className="input"
// //               />
// //             </div>

// //             <div className="form-group">
// //               <label>Message *</label>
// //               <textarea
// //                 name="message"
// //                 value={formData.message}
// //                 onChange={handleInputChange}
// //                 placeholder="Enter announcement message..."
// //                 rows={6}
// //                 className="textarea"
// //               />
// //             </div>

// //             <div className="form-group">
// //               <label>Visible To *</label>
// //               <div className="checkbox-group">
// //                 <label className="checkbox">
// //                   <input
// //                     type="checkbox"
// //                     checked={formData.visibleTo.includes("student")}
// //                     onChange={() => toggleVisibility("student")}
// //                   />
// //                   Students
// //                 </label>
// //                 <label className="checkbox">
// //                   <input
// //                     type="checkbox"
// //                     checked={formData.visibleTo.includes("parent")}
// //                     onChange={() => toggleVisibility("parent")}
// //                   />
// //                   Parents
// //                 </label>
// //                 <label className="checkbox">
// //                   <input
// //                     type="checkbox"
// //                     checked={formData.visibleTo.includes("teacher")}
// //                     onChange={() => toggleVisibility("teacher")}
// //                   />
// //                   Teachers
// //                 </label>
// //               </div>
// //               <span className="help-text">
// //                 Select who can view this school-wide announcement
// //               </span>
// //             </div>

// //             <div className="form-group">
// //               <label>Priority</label>
// //               <select
// //                 name="priority"
// //                 value={formData.priority}
// //                 onChange={handleInputChange}
// //                 className="select"
// //               >
// //                 <option value="low">🟢 Low</option>
// //                 <option value="normal">🟡 Normal</option>
// //                 <option value="high">🔴 High</option>
// //               </select>
// //             </div>

// //             <div className="form-group">
// //               <label>Attachments (optional)</label>
// //               <input
// //                 type="file"
// //                 multiple
// //                 className="input"
// //                 onChange={(e) =>
// //                   setAttachmentsFiles(Array.from(e.target.files || []))
// //                 }
// //               />
// //               <span className="help-text">
// //                 You can attach multiple files (PDF, images, docs). Files will
// //                 upload on Save/Publish.
// //               </span>

// //               {attachmentsFiles.length > 0 && (
// //                 <div className="attachments-row">
// //                   {attachmentsFiles.map((f, idx) => (
// //                     <span className="chip" key={`${f.name}-${idx}`}>
// //                       📎 {f.name}
// //                       <button
// //                         type="button"
// //                         onClick={() => removeSelectedFile(idx)}
// //                         title="Remove"
// //                       >
// //                         ✕
// //                       </button>
// //                     </span>
// //                   ))}
// //                 </div>
// //               )}
// //             </div>

// //             <div className="form-actions">
// //               <button
// //                 onClick={() => onCreate(true)}
// //                 className="btn-secondary"
// //                 disabled={loading}
// //               >
// //                 {loading ? "⏳ Saving..." : "📝 Save as Draft"}
// //               </button>

// //               <button
// //                 onClick={() => onCreate(false)}
// //                 className="btn-primary"
// //                 disabled={loading}
// //               >
// //                 {loading ? "⏳ Publishing..." : "🚀 Publish Now"}
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import AdminNavbar from "../../components/Navbar2.jsx";
// import AdminSidebar from "../../components/Sidebar2.jsx";

// const API_BASE =
//   (typeof import.meta !== "undefined" &&
//     import.meta.env &&
//     import.meta.env.VITE_API_BASE) ||
//   "http://127.0.0.1:8000";

// function formatFastApiError(data) {
//   if (!data) return "Request failed";
//   if (typeof data === "string") return data;

//   if (data.detail) {
//     if (typeof data.detail === "string") return data.detail;
//     if (Array.isArray(data.detail)) {
//       return data.detail
//         .map((e) => {
//           const loc = Array.isArray(e.loc) ? e.loc.join(".") : "";
//           return `${loc}: ${e.msg}`;
//         })
//         .join(" | ");
//     }
//     try {
//       return JSON.stringify(data.detail);
//     } catch {
//       return "Request failed";
//     }
//   }

//   if (data.message) return data.message;

//   try {
//     return JSON.stringify(data);
//   } catch {
//     return "Request failed";
//   }
// }

// // ✅ Admin token helper (single source of truth)
// function getAdminToken() {
//   let token =
//     localStorage.getItem("admin_access_token") ||
//     sessionStorage.getItem("admin_access_token") ||
//     "";

//   token = String(token || "").trim();
//   if (token.toLowerCase().startsWith("bearer ")) token = token.slice(7).trim();
//   return token || null;
// }

// // ✅ Admin fetch helper (supports JSON + FormData)
// async function adminFetch(path, { method = "GET", body, headers } = {}) {
//   const token = getAdminToken();
//   if (!token) throw new Error("Admin token missing. Please login again.");

//   const isFormData = body instanceof FormData;

//   const res = await fetch(`${API_BASE}${path}`, {
//     method,
//     headers: {
//       ...(headers || {}),
//       Authorization: `Bearer ${token}`,
//       ...(isFormData
//         ? {}
//         : body !== undefined
//           ? { "Content-Type": "application/json" }
//           : {}),
//     },
//     body:
//       body === undefined
//         ? undefined
//         : isFormData
//           ? body
//           : typeof body === "string"
//             ? body
//             : JSON.stringify(body),
//   });

//   const text = await res.text();
//   let data;
//   try {
//     data = text ? JSON.parse(text) : null;
//   } catch {
//     data = text || null;
//   }

//   if (!res.ok) {
//     throw new Error(
//       formatFastApiError(data) || `Request failed (${res.status})`,
//     );
//   }

//   return data;
// }
// async function adminFetchMultipart(path, formData) {
//   const token = getAdminToken();
//   if (!token) throw new Error("Admin token missing. Please login again.");

//   const res = await fetch(`${API_BASE}${path}`, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${token}`,
//       // ✅ DO NOT set Content-Type when using FormData
//     },
//     body: formData,
//   });

//   const text = await res.text();
//   let data;
//   try {
//     data = text ? JSON.parse(text) : null;
//   } catch {
//     data = text || null;
//   }

//   if (!res.ok)
//     throw new Error(
//       formatFastApiError(data) || `Request failed (${res.status})`,
//     );
//   return data;
// }

// const globalStyles = `
// /* ✅ KEEP YOUR SAME CSS HERE (unchanged) */
// .admin-create-announcement {
//   padding: 2rem 2.5rem 3rem;
//   max-width: 900px;
//   margin: 0 auto;
//   width: 100%;
//   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// }
// .admin-create-announcement .page-header { margin-bottom: 2rem; }
// .admin-create-announcement .header-content { display: flex; align-items: center; gap: 1rem; }
// .admin-create-announcement .back-btn {
//   background: #f1f5f9;
//   border: 1px solid #e2e8f0;
//   padding: 0.65rem 1rem;
//   border-radius: 10px;
//   cursor: pointer;
//   font-weight: 700;
//   transition: all 0.2s ease;
// }
// .admin-create-announcement .back-btn:hover { background: #e2e8f0; transform: translateX(-2px); }
// .admin-create-announcement .page-title { font-size: 2rem; font-weight: 800; color: #0f172a; margin: 0; }
// .admin-create-announcement .gradient-text {
//   background: linear-gradient(135deg, #2563eb, #7c3aed);
//   -webkit-background-clip: text;
//   -webkit-text-fill-color: transparent;
//   background-clip: text;
// }
// .admin-create-announcement .notification {
//   border-radius: 12px;
//   padding: 1rem 1.1rem;
//   margin-bottom: 1.5rem;
//   font-weight: 600;
// }
// .admin-create-announcement .notification.error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
// .admin-create-announcement .notification.success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; }

// .admin-create-announcement .form-container {
//   background: white;
//   border-radius: 16px;
//   padding: 2rem;
//   box-shadow: 0 4px 12px rgba(0,0,0,0.08);
//   border: 1px solid #e2e8f0;
// }
// .admin-create-announcement .form-group { margin-bottom: 1.5rem; }
// .admin-create-announcement .form-group label {
//   display: block;
//   margin-bottom: 0.5rem;
//   font-weight: 700;
//   color: #0f172a;
//   font-size: 0.95rem;
// }
// .admin-create-announcement .input,
// .admin-create-announcement .textarea,
// .admin-create-announcement .select {
//   width: 100%;
//   padding: 0.85rem 0.95rem;
//   border-radius: 10px;
//   border: 1px solid #e2e8f0;
//   outline: none;
//   font-size: 1rem;
//   font-family: inherit;
//   transition: all 0.2s ease;
// }
// .admin-create-announcement .input:focus,
// .admin-create-announcement .textarea:focus,
// .admin-create-announcement .select:focus {
//   border-color: #93c5fd;
//   box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
// }
// .admin-create-announcement .textarea { resize: vertical; min-height: 150px; }
// .admin-create-announcement input[type="file"].input { padding: 0.65rem 0.75rem; }

// .admin-create-announcement .checkbox-group { display: flex; gap: 1.25rem; flex-wrap: wrap; }
// .admin-create-announcement .checkbox { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-weight: 600; }
// .admin-create-announcement .checkbox input[type="checkbox"] { width: 18px; height: 18px; cursor: pointer; }

// .admin-create-announcement .form-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 2rem; }
// .admin-create-announcement .btn-primary,
// .admin-create-announcement .btn-secondary {
//   border: none;
//   border-radius: 10px;
//   padding: 0.85rem 1.5rem;
//   font-weight: 800;
//   cursor: pointer;
//   transition: all 0.2s ease;
//   font-size: 1rem;
// }
// .admin-create-announcement .btn-primary {
//   background: linear-gradient(135deg, #3b82f6, #2563eb);
//   color: white;
//   box-shadow: 0 8px 22px rgba(59, 130, 246, 0.25);
//   flex: 1;
//   min-width: 180px;
// }
// .admin-create-announcement .btn-primary:hover:not(:disabled) {
//   transform: translateY(-2px);
//   box-shadow: 0 12px 28px rgba(59, 130, 246, 0.35);
// }
// .admin-create-announcement .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
// .admin-create-announcement .btn-secondary { background: #f1f5f9; color: #0f172a; border: 1px solid #e2e8f0; }
// .admin-create-announcement .btn-secondary:hover:not(:disabled) { background: #e2e8f0; }

// .admin-create-announcement .help-text { font-size: 0.875rem; color: #64748b; margin-top: 0.5rem; display: block; }
// .admin-create-announcement .attachments-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
// .admin-create-announcement .chip {
//   background: #eef2ff;
//   color: #3730a3;
//   border: 1px solid #c7d2fe;
//   padding: 0.35rem 0.6rem;
//   border-radius: 9999px;
//   font-size: 0.85rem;
//   display: inline-flex;
//   align-items: center;
//   gap: 0.5rem;
// }
// .admin-create-announcement .chip button {
//   border: none;
//   background: transparent;
//   cursor: pointer;
//   font-size: 0.95rem;
//   line-height: 1;
//   color: #3730a3;
// }

// @media (max-width: 768px) {
//   .admin-create-announcement { padding: 1.25rem; }
//   .admin-create-announcement .form-container { padding: 1.25rem; }
// }
// `;

// export default function AdminAnnouncementCreate() {
//   const navigate = useNavigate();
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const [formData, setFormData] = useState({
//     title: "",
//     message: "",
//     visibleTo: ["student", "teacher", "parent"],
//     priority: "normal",
//   });

//   const [attachmentsFiles, setAttachmentsFiles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [notification, setNotification] = useState(null);

//   const showNotification = (message, type = "success") => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 5000);
//   };

//   useEffect(() => {
//     const styleElement = document.createElement("style");
//     styleElement.innerHTML = globalStyles;
//     document.head.appendChild(styleElement);
//     return () => document.head.removeChild(styleElement);
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const toggleVisibility = (role) => {
//     setFormData((prev) => ({
//       ...prev,
//       visibleTo: prev.visibleTo.includes(role)
//         ? prev.visibleTo.filter((r) => r !== role)
//         : [...prev.visibleTo, role],
//     }));
//   };

//   const removeSelectedFile = (idx) => {
//     setAttachmentsFiles((prev) => prev.filter((_, i) => i !== idx));
//   };

//   // async function onCreate(saveAsDraft = true) {
//   //   if (!formData.title.trim())
//   //     return showNotification("❌ Please enter a title", "error");
//   //   if (!formData.message.trim())
//   //     return showNotification("❌ Please enter a message", "error");

//   //   setLoading(true);
//   //   try {
//   //     // ✅ If your backend upload endpoint is NOT ready, don't attempt upload.
//   //     // if (attachmentsFiles.length > 0) {
//   //     //   showNotification(
//   //     //     "❌ File upload endpoint not enabled on backend yet. Remove files or add upload API first.",
//   //     //     "error",
//   //     //   );
//   //     //   setLoading(false);
//   //     //   return;
//   //     // }

//   //     const payload = {
//   //       title: formData.title.trim(),
//   //       message: formData.message.trim(),
//   //       targetType: "school",
//   //       targetClass: null,
//   //       priority: formData.priority,
//   //       visibleTo: formData.visibleTo,
//   //       attachments: [],
//   //       // ✅ IMPORTANT: If backend expects createdBy from token, don't send it.
//   //     };

//   //     const response = await adminFetch("/api/announcements", {
//   //       method: "POST",
//   //       body: payload,
//   //     });

//   //     // ✅ Publish flow (optional)
//   //     if (!saveAsDraft) {
//   //       const announcementId = response?.announcementId || response?._id;
//   //       if (announcementId) {
//   //         await adminFetch(`/api/announcements/${announcementId}/publish`, {
//   //           method: "POST",
//   //         });
//   //       }
//   //     }

//   //     showNotification("✅ Announcement created!", "success");
//   //     setTimeout(() => navigate("/admin/announcements"), 1200);
//   //   } catch (e) {
//   //     showNotification(e?.message || "❌ Failed to create", "error");
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // }
//   async function onCreate(saveAsDraft = true) {
//     if (!formData.title.trim())
//       return showNotification("❌ Please enter a title", "error");
//     if (!formData.message.trim())
//       return showNotification("❌ Please enter a message", "error");

//     setLoading(true);
//     try {
//       const fd = new FormData();

//       // Form fields (must match FastAPI Form(...) names)
//       fd.append("title", formData.title.trim());
//       fd.append("message", formData.message.trim());
//       fd.append("targetType", "school");
//       fd.append("priority", formData.priority);

//       // FastAPI List[str] = Form([]) => repeat the same key
//       (formData.visibleTo || []).forEach((role) =>
//         fd.append("visibleTo", role),
//       );

//       // FastAPI files: List[UploadFile] = File([])
//       (attachmentsFiles || []).forEach((file) => fd.append("files", file));

//       // ✅ IMPORTANT: use your backend router path
//       const response = await adminFetchMultipart(
//         "/api/admin/announcements",
//         fd,
//       );

//       // Publish flow
//       if (!saveAsDraft) {
//         const announcementId = response?.announcementId || response?._id;
//         if (announcementId) {
//           await adminFetch(
//             `/api/admin/announcements/${announcementId}/publish`,
//             {
//               method: "POST",
//             },
//           );
//         }
//       }

//       showNotification("✅ Announcement created!", "success");
//       setTimeout(() => navigate("/admin/announcements"), 1200);
//     } catch (e) {
//       showNotification(e?.message || "❌ Failed to create", "error");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="dashboard-container">
//       <AdminNavbar onMenu={() => setSidebarOpen(true)} />
//       <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

//       <div className="dashboard-main">
//         <div className="admin-create-announcement">
//           <header className="page-header">
//             <div className="header-content">
//               <button
//                 onClick={() => navigate("/admin/announcements")}
//                 className="back-btn"
//               >
//                 ← Back
//               </button>
//               <h1 className="page-title">
//                 <span className="gradient-text">Create</span> Announcement
//               </h1>
//             </div>
//           </header>

//           {notification && (
//             <div className={`notification ${notification.type}`}>
//               {notification.message}
//             </div>
//           )}

//           <div className="form-container">
//             <div className="form-group">
//               <label>Title *</label>
//               <input
//                 type="text"
//                 name="title"
//                 value={formData.title}
//                 onChange={handleInputChange}
//                 placeholder="Enter announcement title"
//                 maxLength={150}
//                 className="input"
//               />
//             </div>

//             <div className="form-group">
//               <label>Message *</label>
//               <textarea
//                 name="message"
//                 value={formData.message}
//                 onChange={handleInputChange}
//                 placeholder="Enter announcement message..."
//                 rows={6}
//                 className="textarea"
//               />
//             </div>

//             <div className="form-group">
//               <label>Visible To *</label>
//               <div className="checkbox-group">
//                 <label className="checkbox">
//                   <input
//                     type="checkbox"
//                     checked={formData.visibleTo.includes("student")}
//                     onChange={() => toggleVisibility("student")}
//                   />
//                   Students
//                 </label>
//                 <label className="checkbox">
//                   <input
//                     type="checkbox"
//                     checked={formData.visibleTo.includes("parent")}
//                     onChange={() => toggleVisibility("parent")}
//                   />
//                   Parents
//                 </label>
//                 <label className="checkbox">
//                   <input
//                     type="checkbox"
//                     checked={formData.visibleTo.includes("teacher")}
//                     onChange={() => toggleVisibility("teacher")}
//                   />
//                   Teachers
//                 </label>
//               </div>
//               <span className="help-text">
//                 Select who can view this school-wide announcement
//               </span>
//             </div>

//             <div className="form-group">
//               <label>Priority</label>
//               <select
//                 name="priority"
//                 value={formData.priority}
//                 onChange={handleInputChange}
//                 className="select"
//               >
//                 <option value="low">🟢 Low</option>
//                 <option value="normal">🟡 Normal</option>
//                 <option value="high">🔴 High</option>
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Attachments (optional)</label>
//               <input
//                 type="file"
//                 multiple
//                 className="input"
//                 onChange={(e) =>
//                   setAttachmentsFiles(Array.from(e.target.files || []))
//                 }
//               />
//               <span className="help-text">
//                 Upload will work only after backend upload API is added.
//               </span>

//               {attachmentsFiles.length > 0 && (
//                 <div className="attachments-row">
//                   {attachmentsFiles.map((f, idx) => (
//                     <span className="chip" key={`${f.name}-${idx}`}>
//                       📎 {f.name}
//                       <button
//                         type="button"
//                         onClick={() => removeSelectedFile(idx)}
//                         title="Remove"
//                       >
//                         ✕
//                       </button>
//                     </span>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <div className="form-actions">
//               <button
//                 onClick={() => onCreate(true)}
//                 className="btn-secondary"
//                 disabled={loading}
//               >
//                 {loading ? "⏳ Saving..." : "📝 Save as Draft"}
//               </button>

//               <button
//                 onClick={() => onCreate(false)}
//                 className="btn-primary"
//                 disabled={loading}
//               >
//                 {loading ? "⏳ Publishing..." : "🚀 Publish Now"}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../../components/Navbar2.jsx";
import AdminSidebar from "../../components/Sidebar2.jsx";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

function formatFastApiError(data) {
  if (!data) return "Request failed";
  if (typeof data === "string") return data;

  if (data.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((e) => {
          const loc = Array.isArray(e.loc) ? e.loc.join(".") : "";
          const msg = e?.msg || e?.message || JSON.stringify(e);
          return loc ? `${loc}: ${msg}` : msg;
        })
        .join(" | ");
    }
    try {
      return JSON.stringify(data.detail);
    } catch {
      return "Request failed";
    }
  }

  if (data.message) return data.message;

  try {
    return JSON.stringify(data);
  } catch {
    return "Request failed";
  }
}

// ✅ Admin JWT ONLY (no idToken fallback)
function getAdminJwt() {
  const t =
    localStorage.getItem("admin_access_token") ||
    sessionStorage.getItem("admin_access_token") ||
    "";
  const token = String(t || "").trim();
  return token.toLowerCase().startsWith("bearer ")
    ? token.slice(7).trim()
    : token;
}

// ✅ JSON request for admin endpoints (JWT only)
async function adminRequest(path, { method = "GET", body } = {}) {
  const token = getAdminJwt();
  if (!token) throw new Error("Admin token missing. Please login again.");

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text || null;
  }

  if (!res.ok) {
    throw new Error(
      formatFastApiError(data) || `Request failed (${res.status})`,
    );
  }
  return data;
}
async function adminMultipart(path, formData) {
  const token = getAdminJwt();
  if (!token) throw new Error("Admin token missing. Please login again.");

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      // DO NOT set Content-Type here
    },
    body: formData,
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text || null;
  }

  if (!res.ok)
    throw new Error(
      formatFastApiError(data) || `Request failed (${res.status})`,
    );
  return data;
}

const globalStyles = `
/* (YOUR SAME CSS - unchanged) */
.admin-create-announcement {
  padding: 2rem 2.5rem 3rem;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
.admin-create-announcement .page-header { margin-bottom: 2rem; }
.admin-create-announcement .header-content { display: flex; align-items: center; gap: 1rem; }
.admin-create-announcement .back-btn {
  background: #f1f5f9; border: 1px solid #e2e8f0;
  padding: 0.65rem 1rem; border-radius: 10px;
  cursor: pointer; font-weight: 700; transition: all 0.2s ease;
}
.admin-create-announcement .back-btn:hover { background: #e2e8f0; transform: translateX(-2px); }
.admin-create-announcement .page-title { font-size: 2rem; font-weight: 800; color: #0f172a; margin: 0; }
.admin-create-announcement .gradient-text {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}
.admin-create-announcement .notification { border-radius: 12px; padding: 1rem 1.1rem; margin-bottom: 1.5rem; font-weight: 600; }
.admin-create-announcement .notification.error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
.admin-create-announcement .notification.success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; }
.admin-create-announcement .form-container {
  background: white; border-radius: 16px; padding: 2rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;
}
.admin-create-announcement .form-group { margin-bottom: 1.5rem; }
.admin-create-announcement .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 700; color: #0f172a; font-size: 0.95rem; }
.admin-create-announcement .input,
.admin-create-announcement .textarea,
.admin-create-announcement .select {
  width: 100%; padding: 0.85rem 0.95rem; border-radius: 10px;
  border: 1px solid #e2e8f0; outline: none; font-size: 1rem;
  font-family: inherit; transition: all 0.2s ease;
}
.admin-create-announcement .input:focus,
.admin-create-announcement .textarea:focus,
.admin-create-announcement .select:focus { border-color: #93c5fd; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15); }
.admin-create-announcement .textarea { resize: vertical; min-height: 150px; }
.admin-create-announcement input[type="file"].input { padding: 0.65rem 0.75rem; }
.admin-create-announcement .checkbox-group { display: flex; gap: 1.25rem; flex-wrap: wrap; }
.admin-create-announcement .checkbox { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-weight: 600; }
.admin-create-announcement .checkbox input[type="checkbox"] { width: 18px; height: 18px; cursor: pointer; }
.admin-create-announcement .form-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 2rem; }
.admin-create-announcement .btn-primary,
.admin-create-announcement .btn-secondary {
  border: none; border-radius: 10px; padding: 0.85rem 1.5rem;
  font-weight: 800; cursor: pointer; transition: all 0.2s ease; font-size: 1rem;
}
.admin-create-announcement .btn-primary {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white; box-shadow: 0 8px 22px rgba(59, 130, 246, 0.25);
  flex: 1; min-width: 180px;
}
.admin-create-announcement .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(59, 130, 246, 0.35); }
.admin-create-announcement .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
.admin-create-announcement .btn-secondary { background: #f1f5f9; color: #0f172a; border: 1px solid #e2e8f0; }
.admin-create-announcement .btn-secondary:hover:not(:disabled) { background: #e2e8f0; }
.admin-create-announcement .help-text { font-size: 0.875rem; color: #64748b; margin-top: 0.5rem; display: block; }
.admin-create-announcement .attachments-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
.admin-create-announcement .chip {
  background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe;
  padding: 0.35rem 0.6rem; border-radius: 9999px; font-size: 0.85rem;
  display: inline-flex; align-items: center; gap: 0.5rem;
}
.admin-create-announcement .chip button { border: none; background: transparent; cursor: pointer; font-size: 0.95rem; line-height: 1; color: #3730a3; }
@media (max-width: 768px) {
  .admin-create-announcement { padding: 1.25rem; }
  .admin-create-announcement .form-container { padding: 1.25rem; }
}
`;

export default function AdminAnnouncementCreate() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    // visibleTo: ["student", "teacher", "parent"],
    visibleTo: ["student", "parent"],

    priority: "normal",
  });

  // kept for UI only (upload backend not enabled)
  const [attachmentsFiles, setAttachmentsFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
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

  const removeSelectedFile = (idx) => {
    setAttachmentsFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  // ✅ Save = draft, Publish = create + publish
  //
  async function onCreate(saveAsDraft = true) {
    if (!formData.title.trim())
      return showNotification("❌ Please enter a title", "error");
    if (!formData.message.trim())
      return showNotification("❌ Please enter a message", "error");
    const allowedVisibleTo = new Set(["student", "parent"]);
    const visibleTo = (formData.visibleTo || []).filter((r) =>
      allowedVisibleTo.has(r),
    );
    if (!visibleTo.length) visibleTo.push("student", "parent");

    setLoading(true);
    try {
      const payload = {
        title: formData.title.trim(),
        message: formData.message.trim(),
        targetType: "school",
        targetClass: null,
        priority: formData.priority,
        visibleTo, // ✅ use filtered list
      };

      // ✅ 1) create draft (JSON) -> gets correct admin userId from JWT
      const created = await adminRequest("/api/announcements", {
        method: "POST",
        body: payload,
      });

      const announcementId = created?.announcementId || created?._id;
      if (!announcementId) {
        throw new Error("Created announcement but announcementId missing.");
      }

      // ✅ 2) upload files (multipart)
      if (attachmentsFiles.length > 0) {
        const fd2 = new FormData();
        attachmentsFiles.forEach((file) => fd2.append("files", file));

        await adminMultipart(
          `/api/announcements/${announcementId}/attachments`,
          fd2,
        );
      }

      // ✅ 3) publish if needed
      if (!saveAsDraft) {
        await adminRequest(`/api/announcements/${announcementId}/publish`, {
          method: "POST",
        });
        showNotification("✅ Announcement published successfully!", "success");
      } else {
        showNotification("✅ Announcement saved as draft!", "success");
      }

      setTimeout(() => navigate("/admin/announcements"), 1200);
    } catch (e) {
      showNotification(e?.message || "❌ Failed", "error");
    } finally {
      setLoading(false);
    }
  }

  // async function onCreate(saveAsDraft = true) {
  //   if (!formData.title.trim())
  //     return showNotification("❌ Please enter a title", "error");
  //   if (!formData.message.trim())
  //     return showNotification("❌ Please enter a message", "error");

  //   setLoading(true);
  //   try {
  //     // ✅ Build multipart form data (required for files)
  //     const fd = new FormData();
  //     fd.append("title", formData.title.trim());
  //     fd.append("message", formData.message.trim());
  //     fd.append("targetType", "school");
  //     fd.append("priority", formData.priority);

  //     // FastAPI List[str] Form => repeat the same key
  //     (formData.visibleTo || []).forEach((role) =>
  //       fd.append("visibleTo", role),
  //     );

  //     // FastAPI files: List[UploadFile] = File([])
  //     (attachmentsFiles || []).forEach((file) => fd.append("files", file));

  //     // ✅ correct endpoint from your /docs screenshot
  //     const created = await adminMultipart("/api/admin/announcements", fd);

  //     const announcementId = created?.announcementId || created?._id;
  //     if (!announcementId) {
  //       throw new Error(
  //         "Created announcement but announcementId missing in response.",
  //       );
  //     }

  //     // ✅ publish endpoint also must match /docs
  //     if (!saveAsDraft) {
  //       await adminRequest(
  //         `/api/admin/announcements/${announcementId}/publish`,
  //         {
  //           method: "POST",
  //         },
  //       );
  //       showNotification("✅ Announcement published successfully!", "success");
  //     } else {
  //       showNotification("✅ Announcement saved as draft!", "success");
  //     }

  //     setTimeout(() => navigate("/admin/announcements"), 1200);
  //   } catch (e) {
  //     showNotification(e?.message || "❌ Failed", "error");
  //   } finally {
  //     setLoading(false);
  //   }
  // }

  return (
    <div className="dashboard-container">
      <AdminNavbar onMenu={() => setSidebarOpen(true)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div
          className="admin-create-announcement"
          style={{ marginTop: "100px" }}
        >
          <header className="page-header">
            <div className="header-content">
              <button
                onClick={() => navigate("/admin/announcements")}
                className="back-btn"
              >
                Back
              </button>
              <h1 className="page-title">
                <span className="gradient-text">Create</span> Announcement
              </h1>
            </div>
          </header>

          {notification && (
            <div className={`notification ${notification.type}`}>
              {notification.message}
            </div>
          )}

          <div className="form-container">
            <div className="form-group">
              <label>Title *</label>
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
                {/* <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={formData.visibleTo.includes("teacher")}
                    onChange={() => toggleVisibility("teacher")}
                  />
                  Teachers
                </label> */}
              </div>
              <span className="help-text">
                Select who can view this school-wide announcement
              </span>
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

            <div className="form-group">
              <label>Attachments (optional)</label>
              <input
                type="file"
                multiple
                className="input"
                onChange={(e) =>
                  setAttachmentsFiles(Array.from(e.target.files || []))
                }
              />
              <span className="help-text">
                You can attach multiple files (PDF, images, docs). Files will
                upload on Save/Publish.
              </span>

              {attachmentsFiles.length > 0 && (
                <div className="attachments-row">
                  {attachmentsFiles.map((f, idx) => (
                    <span className="chip" key={`${f.name}-${idx}`}>
                      📎 {f.name}
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
                        title="Remove"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="form-actions">
              {/* ✅ Draft */}
              <button
                onClick={() => onCreate(true)}
                className="btn-secondary"
                disabled={loading}
              >
                {loading ? "⏳ Saving..." : "📝 Save as Draft"}
              </button>

              {/* ✅ Publish */}
              <button
                onClick={() => onCreate(false)}
                className="btn-primary"
                disabled={loading}
              >
                {loading ? "⏳ Publishing..." : "🚀 Publish Now"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
