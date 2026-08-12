// // import { useCallback, useEffect, useState } from 'react';

// // // Base URL for backend. Backend routers are mounted under `/api`.
// // // For local development the backend runs at http://localhost:8000
// // const API_BASE = 'http://localhost:8000/api';

// // // DEV_NO_AUTH: when true, frontend will omit real auth and use a mock token
// // // (useful for quick local testing if backend auth is relaxed). Set to false
// // // in normal usage and provide a valid Bearer token via your auth flow.
// // const DEV_NO_AUTH = false;

// // function AnnouncementsManagementSystem() {
// //   // User state
// //   const [currentUser, setCurrentUser] = useState({
// //     role: 'admin',
// //     uid: 'admin-001',
// //     userId: 'admin-001',
// //     name: 'Admin User',
// //     assignedClasses: []
// //   });

// //   // Main navigation
// //   const [activeModule, setActiveModule] = useState('announcements'); // announcements | reads
// //   const [activeTab, setActiveTab] = useState('list'); // create | list | view

// //   // Announcements state
// //   const [announcements, setAnnouncements] = useState([]);
// //   const [announcementForm, setAnnouncementForm] = useState({
// //     title: '',
// //     message: '',
// //     targetType: 'school',
// //     targetClass: '',
// //     visibleTo: ['student', 'parent'],
// //     priority: 'normal',
// //     attachments: []
// //   });

// //   // Reads state
// //   const [reads, setReads] = useState([]);
// //   const [readStats, setReadStats] = useState(null);

// //   // UI state
// //   const [loading, setLoading] = useState(false);
// //   const [notification, setNotification] = useState(null);

// //   // Mock users for testing
// //   const mockUsers = [
// //     { role: 'admin', uid: 'admin-001', userId: 'admin-001', name: 'Admin User', assignedClasses: [] },
// //     { role: 'teacher', uid: 'teacher-001', userId: 'teacher-001', name: 'Teacher One', assignedClasses: ['class-a', 'class-b'] },
// //     { role: 'teacher', uid: 'teacher-002', userId: 'teacher-002', name: 'Teacher Two', assignedClasses: ['class-c'] },
// //     { role: 'student', uid: 'student-001', userId: 'student-001', name: 'Student One', class: 'class-a' },
// //     { role: 'parent', uid: 'parent-001', userId: 'parent-001', name: 'Parent One', class: 'class-a' },
// //   ];

// //   const showNotification = (message, type = 'success') => {
// //     setNotification({ message, type });
// //     setTimeout(() => setNotification(null), 5000);
// //   };

// //   // ============================================================================
// //   // ANNOUNCEMENTS API CALLS
// //   // ============================================================================

// //   const fetchAnnouncements = useCallback(async () => {
// //     setLoading(true);
// //     try {
// //       const response = await fetch(`${API_BASE}/announcements?limit=100`, {
// //         headers: { 'Authorization': `Bearer mock-token-${currentUser.userId}` }
// //       });

// //       if (!response.ok) throw new Error('Failed to fetch announcements');
// //       const data = await response.json();
// //       setAnnouncements(data);
// //     } catch (error) {
// //       showNotification(`❌ ${error.message}`, 'error');
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [currentUser]);

// //   const createAnnouncement = async () => {
// //     setLoading(true);
// //     try {
// //       const response = await fetch(`${API_BASE}/announcements`, {
// //         method: 'POST',
// //         headers: {
// //           'Content-Type': 'application/json',
// //           'Authorization': `Bearer mock-token-${currentUser.userId}`
// //         },
// //         body: JSON.stringify(announcementForm)
// //       });

// //       if (!response.ok) {
// //         const error = await response.json();
// //         throw new Error(error.detail || 'Failed to create');
// //       }

// //       showNotification('✅ Announcement created as DRAFT', 'success');

// //       // Reset form
// //       setAnnouncementForm({
// //         title: '',
// //         message: '',
// //         targetType: 'school',
// //         targetClass: '',
// //         visibleTo: ['student', 'parent'],
// //         priority: 'normal',
// //         attachments: []
// //       });

// //       setActiveTab('list');
// //       fetchAnnouncements();
// //     } catch (error) {
// //       showNotification(`❌ ${error.message}`, 'error');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const publishAnnouncement = async (announcementId) => {
// //     try {
// //       const response = await fetch(`${API_BASE}/announcements/${announcementId}/publish`, {
// //         method: 'POST',
// //         headers: { 'Authorization': `Bearer mock-token-${currentUser.userId}` }
// //       });

// //       if (!response.ok) {
// //         const error = await response.json();
// //         throw new Error(error.detail || 'Failed to publish');
// //       }

// //       showNotification('✅ Published successfully', 'success');
// //       fetchAnnouncements();
// //     } catch (error) {
// //       showNotification(`❌ ${error.message}`, 'error');
// //     }
// //   };

// //   const deleteAnnouncement = async (announcementId) => {
// //     if (!window.confirm('Delete this announcement?')) return;

// //     try {
// //       const response = await fetch(`${API_BASE}/announcements/${announcementId}`, {
// //         method: 'DELETE',
// //         headers: { 'Authorization': `Bearer mock-token-${currentUser.userId}` }
// //       });

// //       if (!response.ok) throw new Error('Failed to delete');

// //       showNotification('✅ Deleted successfully', 'success');
// //       fetchAnnouncements();
// //     } catch (error) {
// //       showNotification(`❌ ${error.message}`, 'error');
// //     }
// //   };

// //   // ============================================================================
// //   // ANNOUNCEMENT READS API CALLS
// //   // ============================================================================

// //   const markAsRead = async (announcementId) => {
// //     try {
// //       const response = await fetch(`${API_BASE}/announcement-reads/${announcementId}/read`, {
// //         method: 'POST',
// //         headers: {
// //           'Content-Type': 'application/json',
// //           'Authorization': `Bearer mock-token-${currentUser.userId}`
// //         },
// //         body: JSON.stringify({
// //           deviceInfo: { platform: 'web', appVersion: '1.0.0' }
// //         })
// //       });

// //       if (!response.ok) {
// //         const error = await response.json();
// //         throw new Error(error.detail || 'Failed to mark as read');
// //       }

// //       showNotification('✅ Marked as read (idempotent)', 'success');
// //     } catch (error) {
// //       showNotification(`❌ ${error.message}`, 'error');
// //     }
// //   };

// //   const fetchReads = async (announcementId) => {
// //     setLoading(true);
// //     try {
// //       const response = await fetch(`${API_BASE}/announcement-reads?announcementId=${announcementId}&limit=200`, {
// //         headers: { 'Authorization': `Bearer mock-token-${currentUser.userId}` }
// //       });

// //       if (!response.ok) throw new Error('Failed to fetch reads');

// //       const data = await response.json();
// //       setReads(data);
// //       // note: we no longer track selectedAnnouncement in component state

// //       // Calculate stats
// //       const stats = {
// //         total: data.length,
// //         byRole: data.reduce((acc, read) => {
// //           acc[read.role] = (acc[read.role] || 0) + 1;
// //           return acc;
// //         }, {}),
// //         recent: data.slice(0, 5)
// //               fetchMyReads();
// //             } else {
// //               setActiveTab('list');
// //             }
// //           }}
// //         >
// //           Read Receipts
// //         </button>
// //       </nav>

// //       {/* Content Area */}
// //       <main className="main-content">
// //         {/* ============================================================ */}
// //         {/* ANNOUNCEMENTS MODULE */}
// //         {/* ============================================================ */}
// //         {activeModule === 'announcements' && (
// //           <div className="module-container">
// //             {/* Sub Tabs */}
// //             <div className="sub-tabs">
// //               {(currentUser.role === 'admin' || currentUser.role === 'teacher') && (
// //                 <button
// //                   className={`sub-tab ${activeTab === 'create' ? 'active' : ''}`}
// //                   onClick={() => setActiveTab('create')}
// //                 >
// //                   ✏️ Create
// //                 </button>
// //               )}
// //               <button
// //                 className={`sub-tab ${activeTab === 'list' ? 'active' : ''}`}
// //                 onClick={() => setActiveTab('list')}
// //               >
// //                 📋 List All
// //               </button>
// //             </div>

// //             {/* Create Announcement */}
// //             {activeTab === 'create' && (
// //               <div className="content-section">
// //                 <h2 className="section-title">Create New Announcement</h2>

// //                 <div className="form">
// //                   <div className="form-group">
// //                     <label>Title * <span className="char-count">{announcementForm.title.length}/150</span></label>
// //                     <input
// //                       type="text"
// //                       name="title"
// //                       value={announcementForm.title}
// //                       onChange={handleFormChange}
// //                       placeholder="Enter announcement title"
// //                       maxLength={150}
// //                       className="input"
// //                     />
// //                   </div>

// //                   <div className="form-group">
// //                     <label>Message *</label>
// //                     <textarea
// //                       name="message"
// //                       value={announcementForm.message}
// //                       onChange={handleFormChange}
// //                       placeholder="Enter announcement message..."
// //                       rows={6}
// //                       className="textarea"
// //                     />
// //                   </div>

// //                   <div className="form-row">
// //                     <div className="form-group">
// //                       <label>Target Type *</label>
// //                       <select
// //                         name="targetType"
// //                         value={announcementForm.targetType}
// //                         onChange={handleFormChange}
// //                         className="select"
// //                       >
// //                         <option value="school">🏫 School-wide</option>
// //                         <option value="class">🎓 Specific Class</option>
// //                       </select>
// //                       {currentUser.role === 'teacher' && announcementForm.targetType === 'school' && (
// //                         <span className="error-text">⚠️ Teachers can only create class announcements</span>
// //                       )}
// //                     </div>

// //                     {announcementForm.targetType === 'class' && (
// //                       <div className="form-group">
// //                         <label>Target Class *</label>
// //                         <select
// //                           name="targetClass"
// //                           value={announcementForm.targetClass}
// //                           onChange={handleFormChange}
// //                           className="select"
// //                         >
// //                           <option value="">Select class...</option>
// //                           <option value="class-a">Class A</option>
// //                           <option value="class-b">Class B</option>
// //                           <option value="class-c">Class C</option>
// //                         </select>
// //                         {currentUser.role === 'teacher' &&
// //                          announcementForm.targetClass &&
// //                          !currentUser.assignedClasses.includes(announcementForm.targetClass) && (
// //                           <span className="error-text">⚠️ Not assigned to this class</span>
// //                         )}
// //                       </div>
// //                     )}
// //                   </div>

// //                   <div className="form-group">
// //                     <label>Visible To *</label>
// //                     <div className="checkbox-group">
// //                       <label className="checkbox">
// //                         <input
// //                           type="checkbox"
// //                           checked={announcementForm.visibleTo.includes('student')}
// //                           onChange={() => toggleVisibility('student')}
// //                         />
// //                         Students
// //                       </label>
// //                       <label className="checkbox">
// //                         <input
// //                           type="checkbox"
// //                           checked={announcementForm.visibleTo.includes('parent')}
// //                           onChange={() => toggleVisibility('parent')}
// //                         />
// //                         Parents
// //                       </label>
// //                     </div>
// //                   </div>

// //                   <div className="form-group">
// //                     <label>Priority</label>
// //                     <select
// //                       name="priority"
// //                       value={announcementForm.priority}
// //                       onChange={handleFormChange}
// //                       className="select"
// //                     >
// //                       <option value="low">🟢 Low</option>
// //                       <option value="normal">🟡 Normal</option>
// //                       <option value="high">🔴 High</option>
// //                     </select>
// //                   </div>

// //                   <div className="form-group">
// //                     <label>Attachments</label>
// //                     <button type="button" onClick={addAttachment} className="btn-secondary">
// //                       + Add Attachment
// //                     </button>
// //                     {announcementForm.attachments.length > 0 && (
// //                       <div className="attachments-list">
// //                         {announcementForm.attachments.map((att, idx) => (
// //                           <div key={idx} className="attachment-item">
// //                             <span>📎 {att.name}</span>
// //                             <button onClick={() => removeAttachment(idx)} className="btn-remove">×</button>
// //                           </div>
// //                         ))}
// //                       </div>
// //                     )}
// //                   </div>

// //                   <button
// //                     onClick={createAnnouncement}
// //                     disabled={loading || !announcementForm.title || !announcementForm.message}
// //                     className="btn-primary"
// //                   >
// //                     {loading ? '⏳ Creating...' : '📝 Create Announcement (Draft)'}
// //                   </button>

// //                   <p className="info-text">
// //                     ℹ️ All announcements are created as DRAFTS. Use "Publish" to make visible.
// //                   </p>
// //                 </div>
// //               </div>
// //             )}

// //             {/* List Announcements */}
// //             {activeTab === 'list' && (
// //               <div className="content-section">
// //                 <div className="section-header">
// //                   <h2 className="section-title">All Announcements</h2>
// //                   <button onClick={fetchAnnouncements} className="btn-secondary">
// //                     🔄 Refresh
// //                   </button>
// //                 </div>

// //                 {loading ? (
// //                   <div className="loading-state">⏳ Loading...</div>
// //                 ) : announcements.length === 0 ? (
// //                   <div className="empty-state">
// //                     <p>📭 No announcements found</p>
// //                   </div>
// //                 ) : (
// //                   <div className="announcements-grid">
// //                     {announcements.map((ann) => (
// //                       <div key={ann.announcementId} className="announcement-card">
// //                         <div className="card-top">
// //                           <h3 className="card-title">{ann.title}</h3>
// //                           <div className="badges">
// //                             <span className={`badge ${ann.targetType}`}>
// //                               {ann.targetType === 'school' ? '🏫 School' : `🎓 ${ann.targetClass}`}
// //                             </span>
// //                             <span className={`badge priority-${ann.priority}`}>
// //                               {ann.priority === 'high' ? '🔴' : ann.priority === 'normal' ? '🟡' : '🟢'}
// //                             </span>
// //                             <span className={`badge ${ann.isPublished ? 'published' : 'draft'}`}>
// //                               {ann.isPublished ? '✅ Published' : '📝 Draft'}
// //                             </span>
// //                           </div>
// //                         </div>

// //                         <p className="card-message">{ann.message}</p>

// //                         <div className="card-meta">
// //                           <small>👤 By: {ann.createdByRole}</small>
// //                           <small>👁️ Visible: {ann.visibleTo.join(', ')}</small>
// //                           {ann.publishedAt && (
// //                             <small>📅 Published: {new Date(ann.publishedAt).toLocaleDateString()}</small>
// //                           )}
// //                         </div>

// //                         {ann.attachments?.length > 0 && (
// //                           <div className="card-attachments">
// //                             {ann.attachments.map((att, idx) => (
// //                               <a key={idx} href={att.url} target="_blank" rel="noreferrer noopener" className="attachment-link">
// //                                 📎 {att.name}
// //                               </a>
// //                             ))}
// //                           </div>
// //                         )}

// //                         <div className="card-actions">
// //                           {!ann.isPublished && (currentUser.role === 'admin' || currentUser.role === 'teacher') && (
// //                             <button onClick={() => publishAnnouncement(ann.announcementId)} className="action-btn publish">
// //                               ✓ Publish
// //                             </button>
// //                           )}

// //                           {ann.isPublished && (currentUser.role === 'student' || currentUser.role === 'parent') && (
// //                             <button onClick={() => markAsRead(ann.announcementId)} className="action-btn read">
// //                               👁️ Mark Read
// //                             </button>
// //                           )}

// //                           {(currentUser.role === 'admin' || currentUser.role === 'teacher') && (
// //                             <button onClick={() => fetchReads(ann.announcementId)} className="action-btn stats">
// //                               📊 View Reads
// //                             </button>
// //                           )}

// //                           {(currentUser.role === 'admin' || currentUser.role === 'teacher') && (
// //                             <button onClick={() => deleteAnnouncement(ann.announcementId)} className="action-btn delete">
// //                               🗑️ Delete
// //                             </button>
// //                           )}
// //                         </div>
// //                       </div>
// //                     ))}
// //                   </div>
// //                 )}
// //               </div>
// //             )}
// //           </div>
// //         )}

// //         {/* ============================================================ */}
// //         {/* READS MODULE */}
// //         {/* ============================================================ */}
// //         {activeModule === 'reads' && (
// //           <div className="module-container">
// //             {activeTab === 'view' && readStats && (
// //               <div className="content-section">
// //                 <div className="section-header">
// //                   <h2 className="section-title">Read Receipts - Statistics</h2>
// //                   <button onClick={() => {
// //                     setActiveModule('announcements');
// //                     setActiveTab('list');
// //                   }} className="btn-secondary">
// //                     ← Back to Announcements
// //                   </button>
// //                 </div>

// //                 {/* Stats Cards */}
// //                 <div className="stats-grid">
// //                   <div className="stat-card">
// //                     <div className="stat-value">{readStats.total}</div>
// //                     <div className="stat-label">Total Reads</div>
// //                   </div>
// //                   {Object.entries(readStats.byRole).map(([role, count]) => (
// //                     <div key={role} className="stat-card">
// //                       <div className="stat-value">{count}</div>
// //                       <div className="stat-label">{role}s</div>
// //                     </div>
// //                   ))}
// //                 </div>

// //                 {/* Reads Table */}
// //                 <div className="table-container">
// //                   <h3>All Read Receipts</h3>
// //                   <table className="reads-table">
// //                     <thead>
// //                       <tr>
// //                         <th>User ID</th>
// //                         <th>Role</th>
// //                         <th>Read At</th>
// //                         <th>Device</th>
// //                         <th>App Version</th>
// //                       </tr>
// //                     </thead>
// //                     <tbody>
// //                       {reads.map((read) => (
// //                         <tr key={read.readId}>
// //                           <td>{read.userId}</td>
// //                           <td><span className={`badge ${read.role}`}>{read.role}</span></td>
// //                           <td>{new Date(read.readAt).toLocaleString()}</td>
// //                           <td>{read.deviceInfo?.platform || 'N/A'}</td>
// //                           <td>{read.deviceInfo?.appVersion || 'N/A'}</td>
// //                         </tr>
// //                       ))}
// //                     </tbody>
// //                   </table>
// //                 </div>
// //               </div>
// //             )}

// //             {activeTab === 'list' && (
// //               <div className="content-section">
// //                 <h2 className="section-title">
// //                   {currentUser.role === 'student' || currentUser.role === 'parent'
// //                     ? 'My Read Receipts'
// //                     : 'Read Receipts (Select announcement to view)'}
// //                 </h2>

// //                 {reads.length === 0 ? (
// //                   <div className="empty-state">
// //                     <p>📭 No read receipts found</p>
// //                     {(currentUser.role === 'admin' || currentUser.role === 'teacher') && (
// //                       <p className="info-text">Click "View Reads" on any announcement to see its read receipts</p>
// //                     )}
// //                   </div>
// //                 ) : (
// //                   <div className="table-container">
// //                     <table className="reads-table">
// //                       <thead>
// //                         <tr>
// //                           <th>Announcement ID</th>
// //                           <th>Read At</th>
// //                           <th>Device</th>
// //                         </tr>
// //                       </thead>
// //                       <tbody>
// //                         {reads.map((read) => (
// //                           <tr key={read.readId}>
// //                             <td>{read.announcementId}</td>
// //                             <td>{new Date(read.readAt).toLocaleString()}</td>
// //                             <td>{read.deviceInfo?.platform || 'N/A'}</td>
// //                           </tr>
// //                         ))}
// //                       </tbody>
// //                     </table>
// //                   </div>
// //                 )}
// //               </div>
// //             )}
// //           </div>
// //         )}
// //       </main>

// //       <style jsx>{`
// //         * { margin: 0; padding: 0; box-sizing: border-box; }

// //         .app-container {
// //           min-height: 100vh;
// //           background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
// //           font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// //         }

// //         .app-header {
// //           background: linear-gradient(135deg, #2563eb, #7c3aed);
// //           color: white;
// //           padding: 1.5rem 2rem;
// //           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
// //         }

// //         .header-content {
// //           max-width: 1400px;
// //           margin: 0 auto;
// //           display: flex;
// //           justify-content: space-between;
// //           align-items: center;
// //           flex-wrap: wrap;
// //           gap: 1rem;
// //         }

// //         .app-title {
// //           font-size: 1.75rem;
// //           font-weight: 700;
// //         }

// //         .gradient-text {
// //           background: linear-gradient(135deg, #fff, #dbeafe);
// //           background-clip: text;
// //           -webkit-background-clip: text;
// //           -webkit-text-fill-color: transparent;
// //         }

// //         .header-controls {
// //           display: flex;
// //           gap: 1rem;
// //           align-items: center;
// //         }

// //         .user-select {
// //           padding: 0.5rem 1rem;
// //           border-radius: 0.5rem;
// //           border: none;
// //           font-size: 0.875rem;
// //           cursor: pointer;
// //         }

// //         .role-badge {
// //           padding: 0.5rem 1rem;
// //           background: rgba(255, 255, 255, 0.2);
// //           border-radius: 9999px;
// //           font-size: 0.875rem;
// //           font-weight: 600;
// //           text-transform: uppercase;
// //         }

// //         .notification {
// //           max-width: 1400px;
// //           margin: 1rem auto;
// //           padding: 1rem 2rem;
// //           border-radius: 0.75rem;
// //           font-weight: 500;
// //           animation: slideIn 0.3s ease;
// //         }

// //         .notification.success {
// //           background: #dcfce7;
// //           color: #166534;
// //           border: 2px solid #86efac;
// //         }

// //         .notification.error {
// //           background: #fee2e2;
// //           color: #991b1b;
// //           border: 2px solid #fca5a5;
// //         }

// //         @keyframes slideIn {
// //           from { transform: translateY(-1rem); opacity: 0; }
// //           to { transform: translateY(0); opacity: 1; }
// //         }

// //         .main-nav {
// //           max-width: 1400px;
// //           margin: 0 auto;
// //           display: flex;
// //           gap: 0.5rem;
// //           padding: 1rem 2rem 0;
// //         }

// //         .nav-btn {
// //           padding: 1rem 2rem;
// //           background: white;
// //           border: none;
// //           border-radius: 0.75rem 0.75rem 0 0;
// //           font-size: 1rem;
// //           font-weight: 600;
// //           cursor: pointer;
// //           transition: all 0.2s;
// //           color: #64748b;
// //         }

// //         .nav-btn:hover {
// //           background: #f1f5f9;
// //         }

// //         .nav-btn.active {
// //           background: linear-gradient(135deg, #2563eb, #7c3aed);
// //           color: white;
// //           box-shadow: 0 -4px 12px rgba(37, 99, 235, 0.3);
// //         }

// //         .main-content {
// //           max-width: 1400px;
// //           margin: 0 auto;
// //           padding: 0 2rem 2rem;
// //         }

// //         .module-container {
// //           background: white;
// //           border-radius: 0 0.75rem 0.75rem 0.75rem;
// //           min-height: 600px;
// //           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
// //         }

// //         .sub-tabs {
// //           display: flex;
// //           gap: 0.25rem;
// //           padding: 1rem 1rem 0;
// //           border-bottom: 2px solid #e2e8f0;
// //         }

// //         .sub-tab {
// //           padding: 0.75rem 1.5rem;
// //           background: transparent;
// //           border: none;
// //           cursor: pointer;
// //           font-weight: 500;
// //           color: #64748b;
// //           border-radius: 0.5rem 0.5rem 0 0;
// //           transition: all 0.2s;
// //         }

// //         .sub-tab:hover {
// //           background: #f8fafc;
// //         }

// //         .sub-tab.active {
// //           background: #2563eb;
// //           color: white;
// //         }

// //         .content-section {
// //           padding: 2rem;
// //         }

// //         .section-header {
// //           display: flex;
// //           justify-content: space-between;
// //           align-items: center;
// //           margin-bottom: 2rem;
// //         }

// //         .section-title {
// //           font-size: 1.75rem;
// //           font-weight: 700;
// //           color: #1e293b;
// //         }

// //         .form {
// //           max-width: 800px;
// //         }

// //         .form-group {
// //           margin-bottom: 1.5rem;
// //         }

// //         .form-row {
// //           display: grid;
// //           grid-template-columns: 1fr 1fr;
// //           gap: 1rem;
// //         }

// //         label {
// //           display: block;
// //           font-weight: 600;
// //           color: #334155;
// //           margin-bottom: 0.5rem;
// //         }

// //         .char-count {
// //           float: right;
// //           font-size: 0.75rem;
// //           color: #94a3b8;
// //           font-weight: 400;
// //         }

// //         .input, .textarea, .select {
// //           width: 100%;
// //           padding: 0.75rem;
// //           border: 2px solid #e2e8f0;
// //           border-radius: 0.5rem;
// //           font-size: 1rem;
// //           font-family: inherit;
// //           transition: all 0.2s;
// //         }

// //         .input:focus, .textarea:focus, .select:focus {
// //           outline: none;
// //           border-color: #2563eb;
// //           box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
// //         }

// //         .textarea {
// //           resize: vertical;
// //         }

// //         .checkbox-group {
// //           display: flex;
// //           gap: 1.5rem;
// //         }

// //         .checkbox {
// //           display: flex;
// //           align-items: center;
// //           gap: 0.5rem;
// //           cursor: pointer;
// //           font-weight: 500;
// //         }

// //         .checkbox input {
// //           width: 1.25rem;
// //           height: 1.25rem;
// //           cursor: pointer;
// //         }

// //         .error-text {
// //           display: block;
// //           margin-top: 0.5rem;
// //           color: #dc2626;
// //           font-size: 0.875rem;
// //         }

// //         .info-text {
// //           margin-top: 1rem;
// //           padding: 1rem;
// //           background: #dbeafe;
// //           color: #1e40af;
// //           border-radius: 0.5rem;
// //           font-size: 0.875rem;
// //         }

// //         .attachments-list {
// //           margin-top: 1rem;
// //           display: flex;
// //           flex-direction: column;
// //           gap: 0.5rem;
// //         }

// //         .attachment-item {
// //           display: flex;
// //           justify-content: space-between;
// //           align-items: center;
// //           padding: 0.75rem;
// //           background: #f8fafc;
// //           border: 1px solid #e2e8f0;
// //           border-radius: 0.5rem;
// //         }

// //         .btn-remove {
// //           background: #ef4444;
// //           color: white;
// //           border: none;
// //           border-radius: 50%;
// //           width: 1.5rem;
// //           height: 1.5rem;
// //           cursor: pointer;
// //           font-size: 1.25rem;
// //           display: flex;
// //           align-items: center;
// //           justify-content: center;
// //         }

// //         .btn-primary {
// //           width: 100%;
// //           background: linear-gradient(135deg, #2563eb, #7c3aed);
// //           color: white;
// //           padding: 1rem 2rem;
// //           border: none;
// //           border-radius: 0.75rem;
// //           font-weight: 600;
// //           font-size: 1.125rem;
// //           cursor: pointer;
// //           transition: all 0.3s;
// //           box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
// //         }

// //         .btn-primary:hover:not(:disabled) {
// //           transform: translateY(-2px);
// //           box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
// //         }

// //         .btn-primary:disabled {
// //           opacity: 0.5;
// //           cursor: not-allowed;
// //         }

// //         .btn-secondary {
// //           background: white;
// //           color: #2563eb;
// //           padding: 0.5rem 1rem;
// //           border: 2px solid #2563eb;
// //           border-radius: 0.5rem;
// //           font-weight: 500;
// //           cursor: pointer;
// //           transition: all 0.2s;
// //         }

// //         .btn-secondary:hover {
// //           background: #2563eb;
// //           color: white;
// //         }

// //         .loading-state, .empty-state {
// //           text-align: center;
// //           padding: 4rem 2rem;
// //           color: #64748b;
// //           font-size: 1.125rem;
// //         }

// //         .announcements-grid {
// //           display: grid;
// //           gap: 1.5rem;
// //         }

// //         .announcement-card {
// //           background: linear-gradient(135deg, #f8fafc, white);
// //           border: 2px solid #e2e8f0;
// //           border-radius: 1rem;
// //           padding: 1.5rem;
// //           transition: all 0.3s;
// //         }

// //         .announcement-card:hover {
// //           box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
// //           transform: translateY(-2px);
// //           border-color: #2563eb;
// //         }

// //         .card-top {
// //           margin-bottom: 1rem;
// //         }

// //         .card-title {
// //           font-size: 1.5rem;
// //           font-weight: 700;
// //           color: #1e293b;
// //           margin-bottom: 0.75rem;
// //         }

// //         .badges {
// //           display: flex;
// //           gap: 0.5rem;
// //           flex-wrap: wrap;
// //         }

// //         .badge {
// //           padding: 0.25rem 0.75rem;
// //           border-radius: 9999px;
// //           font-size: 0.75rem;
// //           font-weight: 600;
// //           text-transform: uppercase;
// //         }

// //         .badge.school {
// //           background: #dbeafe;
// //           color: #1e40af;
// //         }

// //         .badge.class {
// //           background: #dcfce7;
// //           color: #166534;
// //         }

// //         .badge.priority-high {
// //           background: #fee2e2;
// //           color: #991b1b;
// //         }

// //         .badge.priority-normal {
// //           background: #fef3c7;
// //           color: #92400e;
// //         }

// //         .badge.priority-low {
// //           background: #e0e7ff;
// //           color: #3730a3;
// //         }

// //         .badge.published {
// //           background: #dcfce7;
// //           color: #166534;
// //         }

// //         .badge.draft {
// //           background: #f1f5f9;
// //           color: #475569;
// //         }

// //         .badge.student {
// //           background: #dbeafe;
// //           color: #1e40af;
// //         }

// //         .badge.parent {
// //           background: #fce7f3;
// //           color: #9f1239;
// //         }

// //         .badge.teacher {
// //           background: #dcfce7;
// //           color: #166534;
// //         }

// //         .badge.admin {
// //           background: #fef3c7;
// //           color: #92400e;
// //         }

// //         .card-message {
// //           color: #475569;
// //           line-height: 1.6;
// //           margin-bottom: 1rem;
// //         }

// //         .card-meta {
// //           display: flex;
// //           flex-wrap: wrap;
// //           gap: 1rem;
// //           padding: 1rem 0;
// //           border-top: 1px solid #e2e8f0;
// //           border-bottom: 1px solid #e2e8f0;
// //           margin-bottom: 1rem;
// //           font-size: 0.875rem;
// //           color: #64748b;
// //         }

// //         .card-attachments {
// //           display: flex;
// //           gap: 0.5rem;
// //           flex-wrap: wrap;
// //           margin-bottom: 1rem;
// //         }

// //         .attachment-link {
// //           display: inline-flex;
// //           align-items: center;
// //           padding: 0.5rem 1rem;
// //           background: #f8fafc;
// //           border: 1px solid #e2e8f0;
// //           border-radius: 0.5rem;
// //           color: #2563eb;
// //           text-decoration: none;
// //           font-size: 0.875rem;
// //           transition: all 0.2s;
// //         }

// //         .attachment-link:hover {
// //           background: #2563eb;
// //           color: white;
// //         }

// //         .card-actions {
// //           display: flex;
// //           gap: 0.5rem;
// //           flex-wrap: wrap;
// //         }

// //         .action-btn {
// //           padding: 0.5rem 1rem;
// //           border: none;
// //           border-radius: 0.5rem;
// //           font-weight: 500;
// //           cursor: pointer;
// //           transition: all 0.2s;
// //           font-size: 0.875rem;
// //         }

// //         .action-btn.publish {
// //           background: #dcfce7;
// //           color: #166534;
// //         }

// //         .action-btn.publish:hover {
// //           background: #16a34a;
// //           color: white;
// //         }

// //         .action-btn.read {
// //           background: #dbeafe;
// //           color: #1e40af;
// //         }

// //         .action-btn.read:hover {
// //           background: #2563eb;
// //           color: white;
// //         }

// //         .action-btn.stats {
// //           background: #fef3c7;
// //           color: #92400e;
// //         }

// //         .action-btn.stats:hover {
// //           background: #f59e0b;
// //           color: white;
// //         }

// //         .action-btn.delete {
// //           background: #fee2e2;
// //           color: #991b1b;
// //         }

// //         .action-btn.delete:hover {
// //           background: #dc2626;
// //           color: white;
// //         }

// //         .stats-grid {
// //           display: grid;
// //           grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
// //           gap: 1rem;
// //           margin-bottom: 2rem;
// //         }

// //         .stat-card {
// //           background: linear-gradient(135deg, #2563eb, #7c3aed);
// //           color: white;
// //           padding: 1.5rem;
// //           border-radius: 1rem;
// //           text-align: center;
// //         }

// //         .stat-value {
// //           font-size: 3rem;
// //           font-weight: 700;
// //           margin-bottom: 0.5rem;
// //         }

// //         .stat-label {
// //           font-size: 1rem;
// //           text-transform: uppercase;
// //           opacity: 0.9;
// //         }

// //         .table-container {
// //           background: white;
// //           border-radius: 0.75rem;
// //           border: 2px solid #e2e8f0;
// //           overflow: hidden;
// //         }

// //         .table-container h3 {
// //           padding: 1rem 1.5rem;
// //           background: #f8fafc;
// //           font-size: 1.25rem;
// //           font-weight: 600;
// //           color: #1e293b;
// //           border-bottom: 2px solid #e2e8f0;
// //         }

// //         .reads-table {
// //           width: 100%;
// //           border-collapse: collapse;
// //         }

// //         .reads-table thead {
// //           background: #f8fafc;
// //         }

// //         .reads-table th {
// //           padding: 1rem;
// //           text-align: left;
// //           font-weight: 600;
// //           color: #1e293b;
// //           border-bottom: 2px solid #e2e8f0;
// //         }

// //         .reads-table td {
// //           padding: 1rem;
// //           border-bottom: 1px solid #e2e8f0;
// //           color: #475569;
// //         }

// //         .reads-table tbody tr:hover {
// //           background: #f8fafc;
// //         }

// //         @media (max-width: 768px) {
// //           .header-content {
// //             flex-direction: column;
// //             align-items: flex-start;
// //           }

// //           .form-row {
// //             grid-template-columns: 1fr;
// //           }

// //           .main-nav {
// //             overflow-x: auto;
// //           }

// //           .card-actions {
// //             width: 100%;
// //           }

// //           .action-btn {
// //             flex: 1;
// //           }

// //           .stats-grid {
// //             grid-template-columns: 1fr;
// //           }
// //         }
// //       `}</style>
// //     </div>
// //   );
// // }

// // export default AnnouncementsManagementSystem;

// import { useState, useEffect, useCallback } from 'react';
// import { onAuthStateChanged } from 'firebase/auth';
// import { auth } from '../firebase/firebase';

// const API_BASE = 'http://localhost:8000/api';

// function AnnouncementsManagementSystem() {
//   // ============================================================================
//   // AUTH STATE
//   // ============================================================================
//   const [currentUser, setCurrentUser] = useState(null);
//   const [token, setToken] = useState(null);
//   const [userRole, setUserRole] = useState(null);

//   // ============================================================================
//   // UI STATE
//   // ============================================================================
//   const [activeModule, setActiveModule] = useState('announcements');
//   const [activeTab, setActiveTab] = useState('list');
//   const [loading, setLoading] = useState(false);
//   const [notification, setNotification] = useState(null);

//   // ============================================================================
//   // DATA STATE
//   // ============================================================================
//   const [announcements, setAnnouncements] = useState([]);
//   const [reads, setReads] = useState([]);
//   const [readStats, setReadStats] = useState(null);

//   const [announcementForm, setAnnouncementForm] = useState({
//     title: '',
//     message: '',
//     targetType: 'school',
//     targetClass: '',
//     visibleTo: ['student', 'parent'],
//     priority: 'normal',
//     attachments: []
//   });

//   // ============================================================================
//   // AUTH HANDLER
//   // ============================================================================
//   useEffect(() => {
//     const unsub = onAuthStateChanged(auth, async (user) => {
//       if (!user) {
//         setCurrentUser(null);
//         setToken(null);
//         setUserRole(null);
//         return;
//       }

//       try {
//         const jwt = await user.getIdToken();
//         setToken(jwt);
//         setCurrentUser({
//           uid: user.uid,
//           email: user.email
//         });

//         // Fetch user role from backend
//         const response = await fetch(`${API_BASE}/users/me`, {
//           headers: { 'Authorization': `Bearer ${jwt}` }
//         });

//         if (response.ok) {
//           const userData = await response.json();
//           setUserRole(userData.role || 'student');
//         }
//       } catch (error) {
//         console.error('Auth error:', error);
//       }
//     });

//     return () => unsub();
//   }, []);

//   // ============================================================================
//   // NOTIFICATION
//   // ============================================================================
//   const showNotification = (message, type = 'success') => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 5000);
//   };

//   // ============================================================================
//   // API HELPER
//   // ============================================================================

//   }, [token, apiFetch]);

//   const createAnnouncement = async () => {
//     setLoading(true);
//     try {
//       await apiFetch(`${API_BASE}/announcements`, {
//         method: 'POST',
//         body: JSON.stringify(announcementForm)
//       });

//       showNotification('✅ Announcement created as DRAFT', 'success');

//       // Reset form
//       setAnnouncementForm({
//         title: '',
//         message: '',
//         targetType: 'school',
//         targetClass: '',
//         visibleTo: ['student', 'parent'],
//         priority: 'normal',
//         attachments: []
//       });

//       setActiveTab('list');
//       fetchAnnouncements();
//     } catch (error) {
//       showNotification(`❌ ${error.message}`, 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const publishAnnouncement = async (announcementId) => {
//     try {
//       await apiFetch(`${API_BASE}/announcements/${announcementId}/publish`, {
//         method: 'POST'
//       });

//       showNotification('✅ Published successfully', 'success');
//       fetchAnnouncements();
//     } catch (error) {
//       showNotification(`❌ ${error.message}`, 'error');
//     }
//   };

//   const deleteAnnouncement = async (announcementId) => {
//     if (!window.confirm('Delete this announcement?')) return;

//     try {
//       await apiFetch(`${API_BASE}/announcements/${announcementId}`, {
//         method: 'DELETE'
//       });

//       showNotification('✅ Deleted successfully', 'success');
//       fetchAnnouncements();
//     } catch (error) {
//       showNotification(`❌ ${error.message}`, 'error');
//     }
//   };

//   // ============================================================================
//   // READ RECEIPTS API
//   // ============================================================================
//   const markAsRead = async (announcementId) => {
//     try {
//       await apiFetch(`${API_BASE}/announcement-reads/${announcementId}/read`, {
//         method: 'POST',
//         body: JSON.stringify({
//           deviceInfo: {
//             platform: 'web',
//             appVersion: '1.0.0'
//           }
//         })
//       });

//       showNotification('✅ Marked as read (idempotent)', 'success');
//     } catch (error) {
//       showNotification(`❌ ${error.message}`, 'error');
//     }
//   };

//   const fetchReads = async (announcementId) => {
//     setLoading(true);
//     try {
//       const data = await apiFetch(
//         `${API_BASE}/announcement-reads?announcementId=${announcementId}&limit=200`
//       );

//       setReads(data);

//       // Calculate stats
//       const stats = {
//         total: data.length,
//         byRole: data.reduce((acc, read) => {
//           acc[read.role] = (acc[read.role] || 0) + 1;
//           return acc;
//         }, {}),
//         recent: data.slice(0, 5)
//       };
//       setReadStats(stats);

//       setActiveModule('reads');
//       setActiveTab('view');
//     } catch (error) {
//       showNotification(`❌ ${error.message}`, 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchMyReads = async () => {
//     setLoading(true);
//     try {
//       const data = await apiFetch(`${API_BASE}/announcement-reads?limit=100`);
//       setReads(data);
//       setActiveModule('reads');
//       setActiveTab('list');
//     } catch (error) {
//       showNotification(`❌ ${error.message}`, 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ============================================================================
//   // FORM HANDLERS
//   // ============================================================================
//   const handleFormChange = (e) => {
//     const { name, value } = e.target;
//     setAnnouncementForm(prev => ({ ...prev, [name]: value }));
//   };

//   const toggleVisibility = (role) => {
//     setAnnouncementForm(prev => ({
//       ...prev,
//       visibleTo: prev.visibleTo.includes(role)
//         ? prev.visibleTo.filter(r => r !== role)
//         : [...prev.visibleTo, role]
//     }));
//   };

//   const addAttachment = () => {
//     const name = prompt('Attachment name (e.g., notice.pdf):');
//     const url = prompt('Attachment URL (https://):');

//     if (name && url) {
//       if (!url.startsWith('https://') && !url.startsWith('http://')) {
//         showNotification('❌ Invalid URL scheme', 'error');
//         return;
//       }

//       setAnnouncementForm(prev => ({
//         ...prev,
//         attachments: [...prev.attachments, {
//           name,
//           url,
//           mimeType: 'application/pdf',
//           size: 0
//         }]
//       }));
//     }
//   };

//   const removeAttachment = (index) => {
//     setAnnouncementForm(prev => ({
//       ...prev,
//       attachments: prev.attachments.filter((_, i) => i !== index)
//     }));
//   };

//   // ============================================================================
//   // EFFECTS
//   // ============================================================================
//   useEffect(() => {
//     if (activeModule === 'announcements' && activeTab === 'list') {
//       fetchAnnouncements();
//     }
//   }, [activeModule, activeTab, fetchAnnouncements]);

//   // ============================================================================
//   // LOADING / AUTH CHECK
//   // ============================================================================
//   if (!currentUser || !token) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-xl text-gray-700">Please login to continue...</p>
//         </div>
//       </div>
//     );
//   }

//   // ============================================================================
//   // RENDER
//   // ============================================================================
//   return (
//     <div className="app-container">
//       {/* Header */}
//       <header className="app-header">
//         <div className="header-content">
//           <h1 className="app-title">
//             <span className="gradient-text">SUCA</span> Announcements System
//           </h1>
//           <div className="header-controls">
//             <div className="user-info">
//               <span className="user-email">{currentUser.email}</span>
//               {userRole && <div className="role-badge">{userRole}</div>}
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Notification */}
//       {notification && (
//         <div className={`notification ${notification.type}`}>
//           {notification.message}
//         </div>
//       )}

//       {/* Main Navigation */}
//       <nav className="main-nav">
//         <button
//           className={`nav-btn ${activeModule === 'announcements' ? 'active' : ''}`}
//           onClick={() => {
//             setActiveModule('announcements');
//             setActiveTab('list');
//           }}
//         >
//           📢 Announcements
//         </button>
//         <button
//           className={`nav-btn ${activeModule === 'reads' ? 'active' : ''}`}
//           onClick={() => {
//             setActiveModule('reads');
//             if (userRole === 'student' || userRole === 'parent') {
//               fetchMyReads();
//             } else {
//               setActiveTab('list');
//             }
//           }}
//         >
//           👁️ Read Receipts
//         </button>
//       </nav>

//       {/* Content Area */}
//       <main className="main-content">
//         {/* ANNOUNCEMENTS MODULE */}
//         {activeModule === 'announcements' && (
//           <div className="module-container">
//             {/* Sub Tabs */}
//             <div className="sub-tabs">
//               {(userRole === 'admin' || userRole === 'teacher') && (
//                 <button
//                   className={`sub-tab ${activeTab === 'create' ? 'active' : ''}`}
//                   onClick={() => setActiveTab('create')}
//                 >
//                   ✏️ Create
//                 </button>
//               )}
//               <button
//                 className={`sub-tab ${activeTab === 'list' ? 'active' : ''}`}
//                 onClick={() => setActiveTab('list')}
//               >
//                 📋 List All
//               </button>
//             </div>

//             {/* Create Form */}
//             {activeTab === 'create' && (
//               <div className="content-section">
//                 <h2 className="section-title">Create New Announcement</h2>

//                 <div className="form">
//                   <div className="form-group">
//                     <label>
//                       Title *
//                       <span className="char-count">{announcementForm.title.length}/150</span>
//                     </label>
//                     <input
//                       type="text"
//                       name="title"
//                       value={announcementForm.title}
//                       onChange={handleFormChange}
//                       placeholder="Enter announcement title"
//                       maxLength={150}
//                       className="input"
//                     />
//                   </div>

//                   <div className="form-group">
//                     <label>Message *</label>
//                     <textarea
//                       name="message"
//                       value={announcementForm.message}
//                       onChange={handleFormChange}
//                       placeholder="Enter announcement message..."
//                       rows={6}
//                       className="textarea"
//                     />
//                   </div>

//                   <div className="form-row">
//                     <div className="form-group">
//                       <label>Target Type *</label>
//                       <select
//                         name="targetType"
//                         value={announcementForm.targetType}
//                         onChange={handleFormChange}
//                         className="select"
//                       >
//                         <option value="school">🏫 School-wide</option>
//                         <option value="class">🎓 Specific Class</option>
//                       </select>
//                       {userRole === 'teacher' && announcementForm.targetType === 'school' && (
//                         <span className="error-text">
//                           ⚠️ Teachers can only create class announcements
//                         </span>
//                       )}
//                     </div>

//                     {announcementForm.targetType === 'class' && (
//                       <div className="form-group">
//                         <label>Target Class *</label>
//                         <select
//                           name="targetClass"
//                           value={announcementForm.targetClass}
//                           onChange={handleFormChange}
//                           className="select"
//                         >
//                           <option value="">Select class...</option>
//                           <option value="class-a">Class A</option>
//                           <option value="class-b">Class B</option>
//                           <option value="class-c">Class C</option>
//                         </select>
//                       </div>
//                     )}
//                   </div>

//                   <div className="form-group">
//                     <label>Visible To *</label>
//                     <div className="checkbox-group">
//                       <label className="checkbox">
//                         <input
//                           type="checkbox"
//                           checked={announcementForm.visibleTo.includes('student')}
//                           onChange={() => toggleVisibility('student')}
//                         />
//                         Students
//                       </label>
//                       <label className="checkbox">
//                         <input
//                           type="checkbox"
//                           checked={announcementForm.visibleTo.includes('parent')}
//                           onChange={() => toggleVisibility('parent')}
//                         />
//                         Parents
//                       </label>
//                     </div>
//                   </div>

//                   <div className="form-group">
//                     <label>Priority</label>
//                     <select
//                       name="priority"
//                       value={announcementForm.priority}
//                       onChange={handleFormChange}
//                       className="select"
//                     >
//                       <option value="low">🟢 Low</option>
//                       <option value="normal">🟡 Normal</option>
//                       <option value="high">🔴 High</option>
//                     </select>
//                   </div>

//                   <div className="form-group">
//                     <label>Attachments</label>
//                     <button
//                       type="button"
//                       onClick={addAttachment}
//                       className="btn-secondary"
//                     >
//                       + Add Attachment
//                     </button>
//                     {announcementForm.attachments.length > 0 && (
//                       <div className="attachments-list">
//                         {announcementForm.attachments.map((att, idx) => (
//                           <div key={idx} className="attachment-item">
//                             <span>📎 {att.name}</span>
//                             <button
//                               onClick={() => removeAttachment(idx)}
//                               className="btn-remove"
//                             >
//                               ×
//                             </button>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>

//                   <button
//                     onClick={createAnnouncement}
//                     disabled={loading || !announcementForm.title || !announcementForm.message}
//                     className="btn-primary"
//                   >
//                     {loading ? '⏳ Creating...' : '📝 Create Announcement (Draft)'}
//                   </button>

//                   <p className="info-text">
//                     ℹ️ All announcements are created as DRAFTS. Use "Publish" to make visible.
//                   </p>
//                 </div>
//               </div>
//             )}

//             {/* List Announcements */}
//             {activeTab === 'list' && (
//               <div className="content-section">
//                 <div className="section-header">
//                   <h2 className="section-title">All Announcements</h2>
//                   <button onClick={fetchAnnouncements} className="btn-secondary">
//                     🔄 Refresh
//                   </button>
//                 </div>

//                 {loading ? (
//                   <div className="loading-state">⏳ Loading...</div>
//                 ) : announcements.length === 0 ? (
//                   <div className="empty-state">
//                     <p>📭 No announcements found</p>
//                   </div>
//                 ) : (
//                   <div className="announcements-grid">
//                     {announcements.map((ann) => (
//                       <div key={ann.announcementId} className="announcement-card">
//                         <div className="card-top">
//                           <h3 className="card-title">{ann.title}</h3>
//                           <div className="badges">
//                             <span className={`badge ${ann.targetType}`}>
//                               {ann.targetType === 'school' ? '🏫 School' : `🎓 ${ann.targetClass}`}
//                             </span>
//                             <span className={`badge priority-${ann.priority}`}>
//                               {ann.priority === 'high' ? '🔴' : ann.priority === 'normal' ? '🟡' : '🟢'}
//                             </span>
//                             <span className={`badge ${ann.isPublished ? 'published' : 'draft'}`}>
//                               {ann.isPublished ? '✅ Published' : '📝 Draft'}
//                             </span>
//                           </div>
//                         </div>

//                         <p className="card-message">{ann.message}</p>

//                         <div className="card-meta">
//                           <small>👤 By: {ann.createdByRole}</small>
//                           <small>👁️ Visible: {ann.visibleTo.join(', ')}</small>
//                           {ann.publishedAt && (
//                             <small>
//                               📅 Published: {new Date(ann.publishedAt).toLocaleDateString()}
//                             </small>
//                           )}
//                         </div>

//                         {ann.attachments?.length > 0 && (
//                           <div className="card-attachments">
//                             {ann.attachments.map((att, idx) => (
//                               <a
//                                 key={idx}
//                                 href={att.url}
//                                 target="_blank"
//                                 rel="noopener noreferrer"
//                                 className="attachment-link"
//                               >
//                                 📎 {att.name}
//                               </a>
//                             ))}
//                           </div>
//                         )}

//                         <div className="card-actions">
//                           {!ann.isPublished && (userRole === 'admin' || userRole === 'teacher') && (
//                             <button
//                               onClick={() => publishAnnouncement(ann.announcementId)}
//                               className="action-btn publish"
//                             >
//                               ✓ Publish
//                             </button>
//                           )}

//                           {ann.isPublished && (userRole === 'student' || userRole === 'parent') && (
//                             <button
//                               onClick={() => markAsRead(ann.announcementId)}
//                               className="action-btn read"
//                             >
//                               👁️ Mark Read
//                             </button>
//                           )}

//                           {(userRole === 'admin' || userRole === 'teacher') && (
//                             <button
//                               onClick={() => fetchReads(ann.announcementId)}
//                               className="action-btn stats"
//                             >
//                               📊 View Reads
//                             </button>
//                           )}

//                           {(userRole === 'admin' || userRole === 'teacher') && (
//                             <button
//                               onClick={() => deleteAnnouncement(ann.announcementId)}
//                               className="action-btn delete"
//                             >
//                               🗑️ Delete
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         )}

//         {/* READS MODULE */}
//         {activeModule === 'reads' && (
//           <div className="module-container">
//             {activeTab === 'view' && readStats && (
//               <div className="content-section">
//                 <div className="section-header">
//                   <h2 className="section-title">Read Receipts - Statistics</h2>
//                   <button
//                     onClick={() => {
//                       setActiveModule('announcements');
//                       setActiveTab('list');
//                     }}
//                     className="btn-secondary"
//                   >
//                     ← Back to Announcements
//                   </button>
//                 </div>

//                 {/* Stats Cards */}
//                 <div className="stats-grid">
//                   <div className="stat-card">
//                     <div className="stat-value">{readStats.total}</div>
//                     <div className="stat-label">Total Reads</div>
//                   </div>
//                   {Object.entries(readStats.byRole).map(([role, count]) => (
//                     <div key={role} className="stat-card">
//                       <div className="stat-value">{count}</div>
//                       <div className="stat-label">{role}s</div>
//                     </div>
//                   ))}
//                 </div>

//                 {/* Reads Table */}
//                 <div className="table-container">
//                   <h3>All Read Receipts</h3>
//                   <table className="reads-table">
//                     <thead>
//                       <tr>
//                         <th>User ID</th>
//                         <th>Role</th>
//                         <th>Read At</th>
//                         <th>Device</th>
//                         <th>App Version</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {reads.map((read) => (
//                         <tr key={read.readId}>
//                           <td>{read.userId}</td>
//                           <td>
//                             <span className={`badge ${read.role}`}>{read.role}</span>
//                           </td>
//                           <td>{new Date(read.readAt).toLocaleString()}</td>
//                           <td>{read.deviceInfo?.platform || 'N/A'}</td>
//                           <td>{read.deviceInfo?.appVersion || 'N/A'}</td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}

//             {activeTab === 'list' && (
//               <div className="content-section">
//                 <h2 className="section-title">
//                   {userRole === 'student' || userRole === 'parent'
//                     ? 'My Read Receipts'
//                     : 'Read Receipts (Select announcement to view)'}
//                 </h2>

//                 {reads.length === 0 ? (
//                   <div className="empty-state">
//                     <p>📭 No read receipts found</p>
//                     {(userRole === 'admin' || userRole === 'teacher') && (
//                       <p className="info-text">
//                         Click "View Reads" on any announcement to see its read receipts
//                       </p>
//                     )}
//                   </div>
//                 ) : (
//                   <div className="table-container">
//                     <table className="reads-table">
//                       <thead>
//                         <tr>
//                           <th>Announcement ID</th>
//                           <th>Read At</th>
//                           <th>Device</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {reads.map((read) => (
//                           <tr key={read.readId}>
//                             <td>{read.announcementId}</td>
//                             <td>{new Date(read.readAt).toLocaleString()}</td>
//                             <td>{read.deviceInfo?.platform || 'N/A'}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         )}
//       </main>

//       <style jsx>{`
//         * { margin: 0; padding: 0; box-sizing: border-box; }

//         .app-container {
//           min-height: 100vh;
//           background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
//           font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//         }

//         .app-header {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           padding: 1.5rem 2rem;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
//         }

//         .header-content {
//           max-width: 1400px;
//           margin: 0 auto;
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 1rem;
//         }

//         .app-title {
//           font-size: 1.75rem;
//           font-weight: 700;
//         }

//         .gradient-text {
//           background: linear-gradient(135deg, #fff, #dbeafe);
//           background-clip: text;
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//         }

//         .header-controls {
//           display: flex;
//           gap: 1rem;
//           align-items: center;
//         }

//         .user-info {
//           display: flex;
//           align-items: center;
//           gap: 1rem;
//         }

//         .user-email {
//           font-size: 0.875rem;
//         }

//         .role-badge {
//           padding: 0.5rem 1rem;
//           background: rgba(255, 255, 255, 0.2);
//           border-radius: 9999px;
//           font-size: 0.875rem;
//           font-weight: 600;
//           text-transform: uppercase;
//         }

//         .notification {
//           max-width: 1400px;
//           margin: 1rem auto;
//           padding: 1rem 2rem;
//           border-radius: 0.75rem;
//           font-weight: 500;
//           animation: slideIn 0.3s ease;
//         }

//         .notification.success {
//           background: #dcfce7;
//           color: #166534;
//           border: 2px solid #86efac;
//         }

//         .notification.error {
//           background: #fee2e2;
//           color: #991b1b;
//           border: 2px solid #fca5a5;
//         }

//         @keyframes slideIn {
//           from { transform: translateY(-1rem); opacity: 0; }
//           to { transform: translateY(0); opacity: 1; }
//         }

//         .main-nav {
//           max-width: 1400px;
//           margin: 0 auto;
//           display: flex;
//           gap: 0.5rem;
//           padding: 1rem 2rem 0;
//         }

//         .nav-btn {
//           padding: 1rem 2rem;
//           background: white;
//           border: none;
//           border-radius: 0.75rem 0.75rem 0 0;
//           font-size: 1rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.2s;
//           color: #64748b;
//         }

//         .nav-btn:hover {
//           background: #f1f5f9;
//         }

//         .nav-btn.active {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           box-shadow: 0 -4px 12px rgba(37, 99, 235, 0.3);
//         }

//         .main-content {
//           max-width: 1400px;
//           margin: 0 auto;
//           padding: 0 2rem 2rem;
//         }

//         .module-container {
//           background: white;
//           border-radius: 0 0.75rem 0.75rem 0.75rem;
//           min-height: 600px;
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//         }

//         .sub-tabs {
//           display: flex;
//           gap: 0.25rem;
//           padding: 1rem 1rem 0;
//           border-bottom: 2px solid #e2e8f0;
//         }

//         .sub-tab {
//           padding: 0.75rem 1.5rem;
//           background: transparent;
//           border: none;
//           cursor: pointer;
//           font-weight: 500;
//           color: #64748b;
//           border-radius: 0.5rem 0.5rem 0 0;
//           transition: all 0.2s;
//         }

//         .sub-tab:hover {
//           background: #f8fafc;
//         }

//         .sub-tab.active {
//           background: #2563eb;
//           color: white;
//         }

//         .content-section {
//           padding: 2rem;
//         }

//         .section-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 2rem;
//         }

//         .section-title {
//           font-size: 1.75rem;
//           font-weight: 700;
//           color: #1e293b;
//         }

//         .form {
//           max-width: 800px;
//         }

//         .form-group {
//           margin-bottom: 1.5rem;
//         }

//         .form-row {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 1rem;
//         }

//         label {
//           display: block;
//           font-weight: 600;
//           color: #334155;
//           margin-bottom: 0.5rem;
//         }

//         .char-count {
//           float: right;
//           font-size: 0.75rem;
//           color: #94a3b8;
//           font-weight: 400;
//         }

//         .input, .textarea, .select {
//           width: 100%;
//           padding: 0.75rem;
//           border: 2px solid #e2e8f0;
//           border-radius: 0.5rem;
//           font-size: 1rem;
//           font-family: inherit;
//           transition: all 0.2s;
//         }

//         .input:focus, .textarea:focus, .select:focus {
//           outline: none;
//           border-color: #2563eb;
//           box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//         }

//         .textarea {
//           resize: vertical;
//         }

//         .checkbox-group {
//           display: flex;
//           gap: 1.5rem;
//         }

//         .checkbox {
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//           cursor: pointer;
//           font-weight: 500;
//         }

//         .checkbox input {
//           width: 1.25rem;
//           height: 1.25rem;
//           cursor: pointer;
//         }

//         .error-text {
//           display: block;
//           margin-top: 0.5rem;
//           color: #dc2626;
//           font-size: 0.875rem;
//         }

//         .info-text {
//           margin-top: 1rem;
//           padding: 1rem;
//           background: #dbeafe;
//           color: #1e40af;
//           border-radius: 0.5rem;
//           font-size: 0.875rem;
//         }

//         .attachments-list {
//           margin-top: 1rem;
//           display: flex;
//           flex-direction: column;
//           gap: 0.5rem;
//         }

//         .attachment-item {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 0.75rem;
//           background: #f8fafc;
//           border: 1px solid #e2e8f0;
//           border-radius: 0.5rem;
//         }

//         .btn-remove {
//           background: #ef4444;
//           color: white;
//           border: none;
//           border-radius: 50%;
//           width: 1.5rem;
//           height: 1.5rem;
//           cursor: pointer;
//           font-size: 1.25rem;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//         }

//         .btn-primary {
//           width: 100%;
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           padding: 1rem 2rem;
//           border: none;
//           border-radius: 0.75rem;
//           font-weight: 600;
//           font-size: 1.125rem;
//           cursor: pointer;
//           transition: all 0.3s;
//           box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
//         }

//         .btn-primary:hover:not(:disabled) {
//           transform: translateY(-2px);
//           box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
//         }

//         .btn-primary:disabled {
//           opacity: 0.5;
//           cursor: not-allowed;
//         }

//         .btn-secondary {
//           background: white;
//           color: #2563eb;
//           padding: 0.5rem 1rem;
//           border: 2px solid #2563eb;
//           border-radius: 0.5rem;
//           font-weight: 500;
//           cursor: pointer;
//           transition: all 0.2s;
//         }

//         .btn-secondary:hover {
//           background: #2563eb;
//           color: white;
//         }

//         .loading-state, .empty-state {
//           text-align: center;
//           padding: 4rem 2rem;
//           color: #64748b;
//           font-size: 1.125rem;
//         }

//         .announcements-grid {
//           display: grid;
//           gap: 1.5rem;
//         }

//         .announcement-card {
//           background: linear-gradient(135deg, #f8fafc, white);
//           border: 2px solid #e2e8f0;
//           border-radius: 1rem;
//           padding: 1.5rem;
//           transition: all 0.3s;
//         }

//         .announcement-card:hover {
//           box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
//           transform: translateY(-2px);
//           border-color: #2563eb;
//         }

//         .card-top {
//           margin-bottom: 1rem;
//         }

//         .card-title {
//           font-size: 1.5rem;
//           font-weight: 700;
//           color: #1e293b;
//           margin-bottom: 0.75rem;
//         }

//         .badges {
//           display: flex;
//           gap: 0.5rem;
//           flex-wrap: wrap;
//         }

//         .badge {
//           padding: 0.25rem 0.75rem;
//           border-radius: 9999px;
//           font-size: 0.75rem;
//           font-weight: 600;
//           text-transform: uppercase;
//         }

//         .badge.school {
//           background: #dbeafe;
//           color: #1e40af;
//         }

//         .badge.class {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .badge.priority-high {
//           background: #fee2e2;
//           color: #991b1b;
//         }

//         .badge.priority-normal {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .badge.priority-low {
//           background: #e0e7ff;
//           color: #3730a3;
//         }

//         .badge.published {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .badge.draft {
//           background: #f1f5f9;
//           color: #475569;
//         }

//         .badge.student {
//           background: #dbeafe;
//           color: #1e40af;
//         }

//         .badge.parent {
//           background: #fce7f3;
//           color: #9f1239;
//         }

//         .badge.teacher {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .badge.admin {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .card-message {
//           color: #475569;
//           line-height: 1.6;
//           margin-bottom: 1rem;
//         }

//         .card-meta {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 1rem;
//           padding: 1rem 0;
//           border-top: 1px solid #e2e8f0;
//           border-bottom: 1px solid #e2e8f0;
//           margin-bottom: 1rem;
//           font-size: 0.875rem;
//           color: #64748b;
//         }

//         .card-attachments {
//           display: flex;
//           gap: 0.5rem;
//           flex-wrap: wrap;
//           margin-bottom: 1rem;
//         }

//         .attachment-link {
//           display: inline-flex;
//           align-items: center;
//           padding: 0.5rem 1rem;
//           background: #f8fafc;
//           border: 1px solid #e2e8f0;
//           border-radius: 0.5rem;
//           color: #2563eb;
//           text-decoration: none;
//           font-size: 0.875rem;
//           transition: all 0.2s;
//         }

//         .attachment-link:hover {
//           background: #2563eb;
//           color: white;
//         }

//         .card-actions {
//           display: flex;
//           gap: 0.5rem;
//           flex-wrap: wrap;
//         }

//         .action-btn {
//           padding: 0.5rem 1rem;
//           border: none;
//           border-radius: 0.5rem;
//           font-weight: 500;
//           cursor: pointer;
//           transition: all 0.2s;
//           font-size: 0.875rem;
//         }

//         .action-btn.publish {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .action-btn.publish:hover {
//           background: #16a34a;
//           color: white;
//         }

//         .action-btn.read {
//           background: #dbeafe;
//           color: #1e40af;
//         }

//         .action-btn.read:hover {
//           background: #2563eb;
//           color: white;
//         }

//         .action-btn.stats {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .action-btn.stats:hover {
//           background: #f59e0b;
//           color: white;
//         }

//         .action-btn.delete {
//           background: #fee2e2;
//           color: #991b1b;
//         }

//         .action-btn.delete:hover {
//           background: #dc2626;
//           color: white;
//         }

//         .stats-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
//           gap: 1rem;
//           margin-bottom: 2rem;
//         }

//         .stat-card {
//           background: linear-gradient(135deg, #2563eb, #7c3aed);
//           color: white;
//           padding: 1.5rem;
//           border-radius: 1rem;
//           text-align: center;
//         }

//         .stat-value {
//           font-size: 3rem;
//           font-weight: 700;
//           margin-bottom: 0.5rem;
//         }

//         .stat-label {
//           font-size: 1rem;
//           text-transform: uppercase;
//           opacity: 0.9;
//         }

//         .table-container {
//           background: white;
//           border-radius: 0.75rem;
//           border: 2px solid #e2e8f0;
//           overflow: hidden;
//         }

//         .table-container h3 {
//           padding: 1rem 1.5rem;
//           background: #f8fafc;
//           font-size: 1.25rem;
//           font-weight: 600;
//           color: #1e293b;
//           border-bottom: 2px solid #e2e8f0;
//         }

//         .reads-table {
//           width: 100%;
//           border-collapse: collapse;
//         }

//         .reads-table thead {
//           background: #f8fafc;
//         }

//         .reads-table th {
//           padding: 1rem;
//           text-align: left;
//           font-weight: 600;
//           color: #1e293b;
//           border-bottom: 2px solid #e2e8f0;
//         }

//         .reads-table td {
//           padding: 1rem;
//           border-bottom: 1px solid #e2e8f0;
//           color: #475569;
//         }

//         .reads-table tbody tr:hover {
//           background: #f8fafc;
//         }

//         @media (max-width: 768px) {
//           .header-content {
//             flex-direction: column;
//             align-items: flex-start;
//           }

//           .form-row {
//             grid-template-columns: 1fr;
//           }

//           .main-nav {
//             overflow-x: auto;
//           }

//           .card-actions {
//             width: 100%;
//           }

//           .action-btn {
//             flex: 1;
//           }

//           .stats-grid {
//             grid-template-columns: 1fr;
//           }

//           .reads-table {
//             font-size: 0.875rem;
//           }

//           .reads-table th,
//           .reads-table td {
//             padding: 0.5rem;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// export default AnnouncementsManagementSystem;

import { onAuthStateChanged } from "firebase/auth";
import { useCallback, useEffect, useState } from "react";
import { auth } from "../firebase/firebase";

const API_BASE = "http://localhost:8000/api";

function AnnouncementsManagementSystem() {
  // ============================================================================
  // AUTH STATE
  // ============================================================================
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [assignedClasses, setAssignedClasses] = useState([]);

  // ============================================================================
  // UI STATE
  // ============================================================================
  const [activeModule, setActiveModule] = useState("announcements");
  const [activeTab, setActiveTab] = useState("list");
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // ============================================================================
  // DATA STATE
  // ============================================================================
  const [announcements, setAnnouncements] = useState([]);
  const [reads, setReads] = useState([]);
  const [readStats, setReadStats] = useState(null);

  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    message: "",
    targetType: "school",
    targetClass: "",
    visibleTo: ["student", "parent"],
    priority: "normal",
    attachments: [],
  });

  // ============================================================================
  // AUTH HANDLER
  // ============================================================================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCurrentUser(null);
        setToken(null);
        setUserRole(null);
        return;
      }

      try {
        const jwt = await user.getIdToken();
        setToken(jwt);
        setCurrentUser({
          uid: user.uid,
          email: user.email,
        });

        // Derive role from login-localStorage first (set at login from Firestore)
        const storedRole = (
          localStorage.getItem("userRole") || ""
        ).toLowerCase();
        if (storedRole) {
          setUserRole(storedRole);
        } else {
          // Try to read a cached full user document if present
          try {
            const sucaUser = JSON.parse(
              localStorage.getItem("suca:user") || "{}",
            );
            const roleFromCache = (
              sucaUser.role ||
              sucaUser.userRole ||
              ""
            ).toLowerCase();
            if (roleFromCache) setUserRole(roleFromCache);
            const acls =
              sucaUser.assigned_classes || sucaUser.assignedClasses || [];
            if (Array.isArray(acls) && acls.length > 0)
              setAssignedClasses(acls);
          } catch (e) {
            // no cached user — leave role null until backend or other flow populates it
          }
        }
        // Attempt to fetch authoritative user profile from backend
        try {
          const resp = await fetch(`${API_BASE}/users/me`, {
            headers: { Authorization: `Bearer ${jwt}` },
          });
          if (resp.ok) {
            const userData = await resp.json();
            const roleStr = (userData.role || userData.userRole || "")
              .toString()
              .toLowerCase();
            if (roleStr) {
              setUserRole(roleStr);
              localStorage.setItem("userRole", roleStr);
            }
            const acls =
              userData.assigned_classes || userData.assignedClasses || [];
            if (Array.isArray(acls) && acls.length > 0) {
              setAssignedClasses(acls);
            }
            // cache full user document for faster subsequent loads
            try {
              localStorage.setItem("suca:user", JSON.stringify(userData));
            } catch (e) {
              /* ignore */
            }
          } else {
            // If backend doesn't return, keep previously-set role (if any)
            if (!userRole && storedRole) setUserRole(storedRole);
          }
        } catch (err) {
          // network/other error — keep cached role if available
          console.warn("Could not fetch /api/users/me", err);
          if (!userRole && storedRole) setUserRole(storedRole);
        }
      } catch (error) {
        console.error("Auth error:", error);
      }
    });

    return () => unsub();
  }, []);

  // ============================================================================
  // NOTIFICATION
  // ============================================================================
  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  // ============================================================================
  // API HELPER
  // ============================================================================
  const apiFetch = useCallback(
    async (url, options = {}) => {
      if (!token) throw new Error("Not authenticated");

      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });

      if (!response.ok) {
        let err = null;
        try {
          err = await response.json();
        } catch (e) {
          /* ignore */
        }
        throw new Error(
          (err && (err.detail || err.message)) ||
            response.statusText ||
            "Request failed",
        );
      }

      return response.json();
    },
    [token],
  );

  // ============================================================================
  // ANNOUNCEMENTS API
  // ============================================================================
  const fetchAnnouncements = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await apiFetch(`${API_BASE}/announcements?limit=100`);
      setAnnouncements(data);
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  }, [token, apiFetch]);

  const createAnnouncement = async () => {
    setLoading(true);
    try {
      // client-side validation for teacher scoping
      if (userRole === "teacher") {
        if (announcementForm.targetType === "school") {
          throw new Error("Teachers can only create class announcements");
        }
        if (
          !announcementForm.targetClass ||
          !assignedClasses.includes(announcementForm.targetClass)
        ) {
          throw new Error("You must select a class assigned to you");
        }
      }
      await apiFetch(`${API_BASE}/announcements`, {
        method: "POST",
        body: JSON.stringify(announcementForm),
      });

      showNotification("✅ Announcement created as DRAFT", "success");

      // Reset form
      setAnnouncementForm({
        title: "",
        message: "",
        targetType: "school",
        targetClass: "",
        visibleTo: ["student", "parent"],
        priority: "normal",
        attachments: [],
      });

      setActiveTab("list");
      fetchAnnouncements();
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const publishAnnouncement = async (announcementId) => {
    try {
      // frontend guard: teachers can publish only for their assigned classes
      if (userRole === "teacher") {
        const ann = announcements.find(
          (a) => a.announcementId === announcementId,
        );
        if (ann) {
          if (
            ann.targetType !== "class" ||
            !assignedClasses.includes(ann.targetClass)
          ) {
            throw new Error("You are not allowed to publish this announcement");
          }
        }
      }
      await apiFetch(`${API_BASE}/announcements/${announcementId}/publish`, {
        method: "POST",
      });

      showNotification("✅ Published successfully", "success");
      fetchAnnouncements();
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    }
  };

  const deleteAnnouncement = async (announcementId) => {
    if (!window.confirm("Delete this announcement?")) return;

    try {
      // frontend guard: teachers can delete only for their assigned classes
      if (userRole === "teacher") {
        const ann = announcements.find(
          (a) => a.announcementId === announcementId,
        );
        if (ann) {
          if (
            ann.targetType !== "class" ||
            !assignedClasses.includes(ann.targetClass)
          ) {
            throw new Error("You are not allowed to delete this announcement");
          }
        }
      }

      await apiFetch(`${API_BASE}/announcements/${announcementId}`, {
        method: "DELETE",
      });

      showNotification("✅ Deleted successfully", "success");
      fetchAnnouncements();
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    }
  };

  // ============================================================================
  // READ RECEIPTS API
  // ============================================================================
  const markAsRead = async (announcementId) => {
    try {
      await apiFetch(`${API_BASE}/announcement-reads/${announcementId}/read`, {
        method: "POST",
        body: JSON.stringify({
          deviceInfo: {
            platform: "web",
            appVersion: "1.0.0",
          },
        }),
      });

      showNotification("✅ Marked as read (idempotent)", "success");
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    }
  };

  const fetchReads = async (announcementId) => {
    setLoading(true);
    try {
      const data = await apiFetch(
        `${API_BASE}/announcement-reads?announcementId=${announcementId}&limit=200`,
      );

      setReads(data);

      // Calculate stats
      const stats = {
        total: data.length,
        byRole: data.reduce((acc, read) => {
          acc[read.role] = (acc[read.role] || 0) + 1;
          return acc;
        }, {}),
        recent: data.slice(0, 5),
      };
      setReadStats(stats);

      setActiveModule("reads");
      setActiveTab("view");
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyReads = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`${API_BASE}/announcement-reads?limit=100`);
      setReads(data);
      setActiveModule("reads");
      setActiveTab("list");
    } catch (error) {
      showNotification(`❌ ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // FORM HANDLERS
  // ============================================================================
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setAnnouncementForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleVisibility = (role) => {
    setAnnouncementForm((prev) => ({
      ...prev,
      visibleTo: prev.visibleTo.includes(role)
        ? prev.visibleTo.filter((r) => r !== role)
        : [...prev.visibleTo, role],
    }));
  };

  const addAttachment = () => {
    const name = prompt("Attachment name (e.g., notice.pdf):");
    const url = prompt("Attachment URL (https://):");

    if (name && url) {
      if (!url.startsWith("https://") && !url.startsWith("http://")) {
        showNotification("❌ Invalid URL scheme", "error");
        return;
      }

      setAnnouncementForm((prev) => ({
        ...prev,
        attachments: [
          ...prev.attachments,
          {
            name,
            url,
            mimeType: "application/pdf",
            size: 0,
          },
        ],
      }));
    }
  };

  const removeAttachment = (index) => {
    setAnnouncementForm((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  // ============================================================================
  // EFFECTS
  // ============================================================================
  useEffect(() => {
    if (activeModule === "announcements" && activeTab === "list") {
      fetchAnnouncements();
    }
  }, [activeModule, activeTab, fetchAnnouncements]);

  // ============================================================================
  // LOADING / AUTH CHECK
  // ============================================================================
  if (!currentUser || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700">Please login to continue...</p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="gradient-text">SUCA</span> Announcements System
          </h1>
          <div className="header-controls">
            <div className="user-info">
              <span className="user-email">{currentUser.email}</span>
              <div className="role-badge">
                {userRole ? userRole.toUpperCase() : "LOADING..."}
              </div>
              {/* role is shown from authenticated account; no selector */}
            </div>
          </div>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Main Navigation */}
      <nav className="main-nav">
        <button
          className={`nav-btn ${activeModule === "announcements" ? "active" : ""}`}
          onClick={() => {
            setActiveModule("announcements");
            setActiveTab("list");
          }}
        >
          📢 Announcements
        </button>
        <button
          className={`nav-btn ${activeModule === "reads" ? "active" : ""}`}
          onClick={() => {
            setActiveModule("reads");
            if (userRole === "student" || userRole === "parent") {
              fetchMyReads();
            } else {
              setActiveTab("list");
            }
          }}
        >
          👁️ Read Receipts
        </button>
      </nav>

      {/* Content Area */}
      <main className="main-content">
        {/* ANNOUNCEMENTS MODULE */}
        {activeModule === "announcements" && (
          <div className="module-container">
            {/* Sub Tabs */}
            <div className="sub-tabs">
              {(userRole === "admin" || userRole === "teacher") && (
                <button
                  className={`sub-tab ${activeTab === "create" ? "active" : ""}`}
                  onClick={() => setActiveTab("create")}
                >
                  ✏️ Create
                </button>
              )}
              <button
                className={`sub-tab ${activeTab === "list" ? "active" : ""}`}
                onClick={() => setActiveTab("list")}
              >
                📋 List All
              </button>
            </div>

            {/* Create Form */}
            {activeTab === "create" && (
              <div className="content-section">
                <h2 className="section-title">Create New Announcement</h2>

                <div className="form">
                  <div className="form-group">
                    <label>
                      Title *
                      <span className="char-count">
                        {announcementForm.title.length}/150
                      </span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={announcementForm.title}
                      onChange={handleFormChange}
                      placeholder="Enter announcement title"
                      maxLength={150}
                      className="input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Message *</label>
                    <textarea
                      name="message"
                      value={announcementForm.message}
                      onChange={handleFormChange}
                      placeholder="Enter announcement message..."
                      rows={6}
                      className="textarea"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Target Type *</label>
                      <select
                        name="targetType"
                        value={announcementForm.targetType}
                        onChange={handleFormChange}
                        className="select"
                      >
                        {userRole === "teacher" ? (
                          <option value="class">🎓 Specific Class</option>
                        ) : (
                          <>
                            <option value="school">🏫 School-wide</option>
                            <option value="class">🎓 Specific Class</option>
                          </>
                        )}
                      </select>
                    </div>

                    {announcementForm.targetType === "class" && (
                      <div className="form-group">
                        <label>Target Class *</label>
                        <select
                          name="targetClass"
                          value={announcementForm.targetClass}
                          onChange={handleFormChange}
                          className="select"
                        >
                          <option value="">Select class...</option>
                          {assignedClasses && assignedClasses.length > 0 ? (
                            assignedClasses.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))
                          ) : (
                            <>
                              <option value="class-a">Class A</option>
                              <option value="class-b">Class B</option>
                              <option value="class-c">Class C</option>
                            </>
                          )}
                        </select>
                        {userRole === "teacher" &&
                          announcementForm.targetClass &&
                          !assignedClasses.includes(
                            announcementForm.targetClass,
                          ) && (
                            <span className="error-text">
                              ⚠️ Not assigned to this class
                            </span>
                          )}
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Visible To *</label>
                    <div className="checkbox-group">
                      <label className="checkbox">
                        <input
                          type="checkbox"
                          checked={announcementForm.visibleTo.includes(
                            "student",
                          )}
                          onChange={() => toggleVisibility("student")}
                        />
                        Students
                      </label>
                      <label className="checkbox">
                        <input
                          type="checkbox"
                          checked={announcementForm.visibleTo.includes(
                            "parent",
                          )}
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
                      value={announcementForm.priority}
                      onChange={handleFormChange}
                      className="select"
                    >
                      <option value="low">🟢 Low</option>
                      <option value="normal">🟡 Normal</option>
                      <option value="high">🔴 High</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Attachments</label>
                    <button
                      type="button"
                      onClick={addAttachment}
                      className="btn-secondary"
                    >
                      + Add Attachment
                    </button>
                    {announcementForm.attachments.length > 0 && (
                      <div className="attachments-list">
                        {announcementForm.attachments.map((att, idx) => (
                          <div key={idx} className="attachment-item">
                            <span>📎 {att.name}</span>
                            <button
                              onClick={() => removeAttachment(idx)}
                              className="btn-remove"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={createAnnouncement}
                    disabled={
                      loading ||
                      !announcementForm.title ||
                      !announcementForm.message ||
                      (userRole === "teacher" &&
                        (announcementForm.targetType !== "class" ||
                          !assignedClasses.includes(
                            announcementForm.targetClass,
                          )))
                    }
                    className="btn-primary"
                  >
                    {loading
                      ? "⏳ Creating..."
                      : "📝 Create Announcement (Draft)"}
                  </button>

                  <p className="info-text">
                    ℹ️ All announcements are created as DRAFTS. Use "Publish" to
                    make visible.
                  </p>
                </div>
              </div>
            )}

            {/* List Announcements */}
            {activeTab === "list" && (
              <div className="content-section">
                <div className="section-header">
                  <h2 className="section-title">All Announcements</h2>
                  <button
                    onClick={fetchAnnouncements}
                    className="btn-secondary"
                  >
                    🔄 Refresh
                  </button>
                </div>

                {loading ? (
                  <div className="loading-state">⏳ Loading...</div>
                ) : announcements.length === 0 ? (
                  <div className="empty-state">
                    <p>📭 No announcements found</p>
                  </div>
                ) : (
                  <div className="announcements-grid">
                    {announcements.map((ann) => (
                      <div
                        key={ann.announcementId}
                        className="announcement-card"
                      >
                        <div className="card-top">
                          <h3 className="card-title">{ann.title}</h3>
                          <div className="badges">
                            <span className={`badge ${ann.targetType}`}>
                              {ann.targetType === "school"
                                ? "🏫 School"
                                : `🎓 ${ann.targetClass}`}
                            </span>
                            <span className={`badge priority-${ann.priority}`}>
                              {ann.priority === "high"
                                ? "🔴"
                                : ann.priority === "normal"
                                  ? "🟡"
                                  : "🟢"}
                            </span>
                            <span
                              className={`badge ${ann.isPublished ? "published" : "draft"}`}
                            >
                              {ann.isPublished ? "✅ Published" : "📝 Draft"}
                            </span>
                          </div>
                        </div>

                        <p className="card-message">{ann.message}</p>

                        <div className="card-meta">
                          <small>👤 By: {ann.createdByRole}</small>
                          <small>👁️ Visible: {ann.visibleTo.join(", ")}</small>
                          {ann.publishedAt && (
                            <small>
                              📅 Published:{" "}
                              {new Date(ann.publishedAt).toLocaleDateString()}
                            </small>
                          )}
                        </div>

                        {ann.attachments?.length > 0 && (
                          <div className="card-attachments">
                            {ann.attachments.map((att, idx) => (
                              <a
                                key={idx}
                                href={att.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="attachment-link"
                              >
                                📎 {att.name}
                              </a>
                            ))}
                          </div>
                        )}

                        <div className="card-actions">
                          {!ann.isPublished &&
                            (userRole === "admin" ||
                              userRole === "teacher") && (
                              <button
                                onClick={() =>
                                  publishAnnouncement(ann.announcementId)
                                }
                                className="action-btn publish"
                              >
                                ✓ Publish
                              </button>
                            )}

                          {ann.isPublished &&
                            (userRole === "student" ||
                              userRole === "parent") && (
                              <button
                                onClick={() => markAsRead(ann.announcementId)}
                                className="action-btn read"
                              >
                                👁️ Mark Read
                              </button>
                            )}

                          {(userRole === "admin" || userRole === "teacher") && (
                            <button
                              onClick={() => fetchReads(ann.announcementId)}
                              className="action-btn stats"
                            >
                              📊 View Reads
                            </button>
                          )}

                          {(userRole === "admin" || userRole === "teacher") && (
                            <button
                              onClick={() =>
                                deleteAnnouncement(ann.announcementId)
                              }
                              className="action-btn delete"
                            >
                              🗑️ Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* READS MODULE */}
        {activeModule === "reads" && (
          <div className="module-container">
            {activeTab === "view" && readStats && (
              <div className="content-section">
                <div className="section-header">
                  <h2 className="section-title">Read Receipts - Statistics</h2>
                  <button
                    onClick={() => {
                      setActiveModule("announcements");
                      setActiveTab("list");
                    }}
                    className="btn-secondary"
                  >
                    Back to Announcements
                  </button>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-value">{readStats.total}</div>
                    <div className="stat-label">Total Reads</div>
                  </div>
                  {Object.entries(readStats.byRole).map(([role, count]) => (
                    <div key={role} className="stat-card">
                      <div className="stat-value">{count}</div>
                      <div className="stat-label">{role}s</div>
                    </div>
                  ))}
                </div>

                {/* Reads Table */}
                <div className="table-container">
                  <h3>All Read Receipts</h3>
                  <table className="reads-table">
                    <thead>
                      <tr>
                        <th>User ID</th>
                        <th>Role</th>
                        <th>Read At</th>
                        <th>Device</th>
                        <th>App Version</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reads.map((read) => (
                        <tr key={read.readId}>
                          <td>{read.userId}</td>
                          <td>
                            <span className={`badge ${read.role}`}>
                              {read.role}
                            </span>
                          </td>
                          <td>{new Date(read.readAt).toLocaleString()}</td>
                          <td>{read.deviceInfo?.platform || "N/A"}</td>
                          <td>{read.deviceInfo?.appVersion || "N/A"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "list" && (
              <div className="content-section">
                <h2 className="section-title">
                  {userRole === "student" || userRole === "parent"
                    ? "My Read Receipts"
                    : "Read Receipts (Select announcement to view)"}
                </h2>

                {reads.length === 0 ? (
                  <div className="empty-state">
                    <p>📭 No read receipts found</p>
                    {(userRole === "admin" || userRole === "teacher") && (
                      <p className="info-text">
                        Click "View Reads" on any announcement to see its read
                        receipts
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="reads-table">
                      <thead>
                        <tr>
                          <th>Announcement ID</th>
                          <th>Read At</th>
                          <th>Device</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reads.map((read) => (
                          <tr key={read.readId}>
                            <td>{read.announcementId}</td>
                            <td>{new Date(read.readAt).toLocaleString()}</td>
                            <td>{read.deviceInfo?.platform || "N/A"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }

        .app-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .app-header {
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

        .app-title {
          font-size: 1.75rem;
          font-weight: 700;
        }

        .gradient-text {
          background: linear-gradient(135deg, #fff, #dbeafe);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .header-controls {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-email {
          font-size: 0.875rem;
        }

        .role-badge {
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .notification {
          max-width: 1400px;
          margin: 1rem auto;
          padding: 1rem 2rem;
          border-radius: 0.75rem;
          font-weight: 500;
          animation: slideIn 0.3s ease;
        }

        .notification.success {
          background: #dcfce7;
          color: #166534;
          border: 2px solid #86efac;
        }

        .notification.error {
          background: #fee2e2;
          color: #991b1b;
          border: 2px solid #fca5a5;
        }

        @keyframes slideIn {
          from { transform: translateY(-1rem); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .main-nav {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          gap: 0.5rem;
          padding: 1rem 2rem 0;
        }

        .nav-btn {
          padding: 1rem 2rem;
          background: white;
          border: none;
          border-radius: 0.75rem 0.75rem 0 0;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          color: #64748b;
        }

        .nav-btn:hover {
          background: #f1f5f9;
        }

        .nav-btn.active {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          box-shadow: 0 -4px 12px rgba(37, 99, 235, 0.3);
        }

        .main-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem 2rem;
        }

        .module-container {
          background: white;
          border-radius: 0 0.75rem 0.75rem 0.75rem;
          min-height: 600px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .sub-tabs {
          display: flex;
          gap: 0.25rem;
          padding: 1rem 1rem 0;
          border-bottom: 2px solid #e2e8f0;
        }

        .sub-tab {
          padding: 0.75rem 1.5rem;
          background: transparent;
          border: none;
          cursor: pointer;
          font-weight: 500;
          color: #64748b;
          border-radius: 0.5rem 0.5rem 0 0;
          transition: all 0.2s;
        }

        .sub-tab:hover {
          background: #f8fafc;
        }

        .sub-tab.active {
          background: #2563eb;
          color: white;
        }

        .content-section {
          padding: 2rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .section-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
        }

        .form {
          max-width: 800px;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        label {
          display: block;
          font-weight: 600;
          color: #334155;
          margin-bottom: 0.5rem;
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
          border-radius: 0.5rem;
          font-size: 1rem;
          font-family: inherit;
          transition: all 0.2s;
        }

        .input:focus, .textarea:focus, .select:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        .textarea {
          resize: vertical;
        }

        .checkbox-group {
          display: flex;
          gap: 1.5rem;
        }

        .checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          font-weight: 500;
        }

        .checkbox input {
          width: 1.25rem;
          height: 1.25rem;
          cursor: pointer;
        }

        .error-text {
          display: block;
          margin-top: 0.5rem;
          color: #dc2626;
          font-size: 0.875rem;
        }

        .info-text {
          margin-top: 1rem;
          padding: 1rem;
          background: #dbeafe;
          color: #1e40af;
          border-radius: 0.5rem;
          font-size: 0.875rem;
        }

        .attachments-list {
          margin-top: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .attachment-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
        }

        .btn-remove {
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 50%;
          width: 1.5rem;
          height: 1.5rem;
          cursor: pointer;
          font-size: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-primary {
          width: 100%;
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 1rem 2rem;
          border: none;
          border-radius: 0.75rem;
          font-weight: 600;
          font-size: 1.125rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: white;
          color: #2563eb;
          padding: 0.5rem 1rem;
          border: 2px solid #2563eb;
          border-radius: 0.5rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          background: #2563eb;
          color: white;
        }

        .loading-state, .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #64748b;
          font-size: 1.125rem;
        }

        .announcements-grid {
          display: grid;
          gap: 1.5rem;
        }

        .announcement-card {
          background: linear-gradient(135deg, #f8fafc, white);
          border: 2px solid #e2e8f0;
          border-radius: 1rem;
          padding: 1.5rem;
          transition: all 0.3s;
        }

        .announcement-card:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
          border-color: #2563eb;
        }

        .card-top {
          margin-bottom: 1rem;
        }

        .card-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.75rem;
        }

        .badges {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .badge {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .badge.school {
          background: #dbeafe;
          color: #1e40af;
        }

        .badge.class {
          background: #dcfce7;
          color: #166534;
        }

        .badge.priority-high {
          background: #fee2e2;
          color: #991b1b;
        }

        .badge.priority-normal {
          background: #fef3c7;
          color: #92400e;
        }

        .badge.priority-low {
          background: #e0e7ff;
          color: #3730a3;
        }

        .badge.published {
          background: #dcfce7;
          color: #166534;
        }

        .badge.draft {
          background: #f1f5f9;
          color: #475569;
        }

        .badge.student {
          background: #dbeafe;
          color: #1e40af;
        }

        .badge.parent {
          background: #fce7f3;
          color: #9f1239;
        }

        .badge.teacher {
          background: #dcfce7;
          color: #166534;
        }

        .badge.admin {
          background: #fef3c7;
          color: #92400e;
        }

        .card-message {
          color: #475569;
          line-height: 1.6;
          margin-bottom: 1rem;
        }

        .card-meta {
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

        .card-attachments {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-bottom: 1rem;
        }

        .attachment-link {
          display: inline-flex;
          align-items: center;
          padding: 0.5rem 1rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          color: #2563eb;
          text-decoration: none;
          font-size: 0.875rem;
          transition: all 0.2s;
        }

        .attachment-link:hover {
          background: #2563eb;
          color: white;
        }

        .card-actions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .action-btn {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 0.5rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.875rem;
        }

        .action-btn.publish {
          background: #dcfce7;
          color: #166534;
        }

        .action-btn.publish:hover {
          background: #16a34a;
          color: white;
        }

        .action-btn.read {
          background: #dbeafe;
          color: #1e40af;
        }

        .action-btn.read:hover {
          background: #2563eb;
          color: white;
        }

        .action-btn.stats {
          background: #fef3c7;
          color: #92400e;
        }

        .action-btn.stats:hover {
          background: #f59e0b;
          color: white;
        }

        .action-btn.delete {
          background: #fee2e2;
          color: #991b1b;
        }

        .action-btn.delete:hover {
          background: #dc2626;
          color: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 1.5rem;
          border-radius: 1rem;
          text-align: center;
        }

        .stat-value {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 1rem;
          text-transform: uppercase;
          opacity: 0.9;
        }

        .table-container {
          background: white;
          border-radius: 0.75rem;
          border: 2px solid #e2e8f0;
          overflow: hidden;
        }

        .table-container h3 {
          padding: 1rem 1.5rem;
          background: #f8fafc;
          font-size: 1.25rem;
          font-weight: 600;
          color: #1e293b;
          border-bottom: 2px solid #e2e8f0;
        }

        .reads-table {
          width: 100%;
          border-collapse: collapse;
        }

        .reads-table thead {
          background: #f8fafc;
        }

        .reads-table th {
          padding: 1rem;
          text-align: left;
          font-weight: 600;
          color: #1e293b;
          border-bottom: 2px solid #e2e8f0;
        }

        .reads-table td {
          padding: 1rem;
          border-bottom: 1px solid #e2e8f0;
          color: #475569;
        }

        .reads-table tbody tr:hover {
          background: #f8fafc;
        }

        @media (max-width: 768px) {
          .header-content {
            flex-direction: column;
            align-items: flex-start;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .main-nav {
            overflow-x: auto;
          }

          .card-actions {
            width: 100%;
          }

          .action-btn {
            flex: 1;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .reads-table {
            font-size: 0.875rem;
          }

          .reads-table th,
          .reads-table td {
            padding: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}

export default AnnouncementsManagementSystem;
