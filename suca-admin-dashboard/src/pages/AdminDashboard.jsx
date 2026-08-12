// // import { useEffect, useState, useMemo } from "react";
// // import { Link } from "react-router-dom";
// // import {
// //   FaUsers,
// //   FaChartLine,
// //   FaServer,
// //   FaArrowUp,
// //   FaUpload,
// //   FaFileAlt,
// //   FaUserPlus,
// // } from "react-icons/fa";
// // import { db } from "../firebase/firebase";
// // import { collection, onSnapshot } from "firebase/firestore";
// // import Navbar from "../student/components/Navbar";

// // const globalStyles = `
// // /* Base Layout */
// // * { box-sizing: border-box; }
// // html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

// // .admin-section {
// //   padding: 2rem 2.5rem 3rem;
// //   max-width: 1400px;
// //   margin: 0 auto;
// //   width: 100%;
// //   background: white;
// //   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// //   min-height: calc(100vh - 80px);
// // }

// // /* Welcome Section */
// // .welcome-section {
// //   margin-top: 4rem;
// //   margin-bottom: 2.5rem;
// //   animation: fadeInUp 0.6s ease-out;
// //   text-align: center;
// // }
// // @keyframes fadeInUp {
// //   from {opacity:0; transform:translateY(20px);}
// //   to {opacity:1; transform:translateY(0);}
// // }
// // .welcome-title {
// //   margin: 0 0 8px;
// //   font-size: 2.25rem;
// //   font-weight: 700;
// //   letter-spacing: -0.025em;
// //   color: #102a43;
// //   background: linear-gradient(135deg, #102a43, #3b82f6);
// //   background-clip: text;
// //   -webkit-background-clip: text;
// //   -webkit-text-fill-color: transparent;
// // }
// // .welcome-subtitle {
// //   margin: 0;
// //   color: #627d98;
// //   font-size: 1rem;
// //   font-weight: 400;
// //   line-height: 1.6;
// // }

// // /* Card Container with Spacing */
// // .cards-container {
// //   display: flex;
// //   flex-direction: column;
// //   gap: 1.5rem;
// //   margin-bottom: 2rem;
// // }

// // /* Card */
// // .card {
// //   background: white;
// //   border-radius: 12px;
// //   padding: 1.5rem;
// //   box-shadow: 0 2px 8px rgba(0,0,0,0.08);
// //   border: 1px solid #e1e8f7;
// //   transition: all 0.3s ease;
// //   position: relative;
// //   overflow: hidden;
// // }
// // .card:hover {
// //   transform: translateY(-3px);
// //   box-shadow: 0 6px 16px rgba(0,0,0,0.12);
// //   border-color: #3b82f6;
// // }
// // .card::before {
// //   content: '';
// //   position: absolute;
// //   top: 0;
// //   left: 0;
// //   right: 0;
// //   height: 5px;
// //   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
// //   background-size: 200% 100%;
// //   transform: scaleX(0);
// //   transform-origin: left;
// //   transition: transform 0.3s ease;
// //   animation: gradient 3s ease infinite;
// // }
// // .card:hover::before {
// //   transform: scaleX(1);
// // }
// // @keyframes gradient {
// //   0%{background-position:0% 50%}
// //   50%{background-position:100% 50%}
// //   100%{background-position:0% 50%}
// // }
// // @keyframes fadeInCard {
// //   from {
// //     opacity: 0;
// //     transform: translateY(30px);
// //   }
// //   to {
// //     opacity: 1;
// //     transform: translateY(0);
// //   }
// // }

// // /* Section Title */
// // .section-title {
// //   margin: 0 0 1.5rem;
// //   font-size: 1.5rem;
// //   font-weight: 700;
// //   color: #343a40;
// //   border-bottom: 2px solid #e9ecef;
// //   padding-bottom: 0.75rem;
// //   position: relative;
// //   display: flex;
// //   align-items: center;
// //   gap: 0.5rem;
// // }
// // .section-title::after {
// //   content: '';
// //   position: absolute;
// //   bottom: -2px;
// //   left: 0;
// //   width: 60px;
// //   height: 2px;
// //   background: linear-gradient(90deg, #4263eb, #3b5bdb);
// // }

// // /* Overview Grid */
// // .overview-grid {
// //   display: grid;
// //   grid-template-columns: repeat(4, 1fr);
// //   gap: 24px;
// //   margin-bottom: 24px;
// // }

// // .overview-card {
// //   background: white;
// //   border-radius: 12px;
// //   padding: 1.5rem;
// //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
// //   border: 1px solid #e1e8f7;
// //   transition: all 0.3s ease;
// //   position: relative;
// //   overflow: hidden;
// //   display: flex;
// //   align-items: center;
// //   gap: 1rem;
// // }

// // .overview-card:hover {
// //   transform: translateY(-3px);
// //   box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
// //   border-color: #3b82f6;
// // }

// // .overview-card::before {
// //   content: '';
// //   position: absolute;
// //   top: 0;
// //   left: 0;
// //   right: 0;
// //   height: 5px;
// //   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
// //   background-size: 200% 100%;
// //   transform: scaleX(0);
// //   transform-origin: left;
// //   transition: transform 0.3s ease;
// //   animation: gradient 3s ease infinite;
// // }

// // .overview-card:hover::before {
// //   transform: scaleX(1);
// // }

// // .overview-icon {
// //   width: 48px;
// //   height: 48px;
// //   border-radius: 50%;
// //   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
// //   display: flex;
// //   align-items: center;
// //   justify-content: center;
// //   color: white;
// //   flex-shrink: 0;
// // }

// // .overview-content {
// //   flex: 1;
// // }

// // .overview-label {
// //   font-size: 0.95rem;
// //   color: #475569;
// //   font-weight: 500;
// //   margin-bottom: 0.25rem;
// // }

// // .overview-value {
// //   font-size: 1.5rem;
// //   font-weight: 700;
// //   color: #1e293b;
// // }

// // /* Quick Actions Grid */
// // .quick-actions-grid {
// //   display: grid;
// //   grid-template-columns: repeat(3, 1fr);
// //   gap: 24px;
// //   margin-bottom: 24px;
// // }

// // .quick-action-card {
// //   background: white;
// //   border-radius: 12px;
// //   padding: 1.5rem;
// //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
// //   border: 1px solid #e1e8f7;
// //   transition: all 0.3s ease;
// //   position: relative;
// //   overflow: hidden;
// //   text-decoration: none;
// //   color: inherit;
// //   display: flex;
// //   align-items: center;
// //   gap: 1rem;
// //   cursor: pointer;
// // }

// // .quick-action-card:hover {
// //   transform: translateY(-3px);
// //   box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
// //   border-color: #3b82f6;
// //   text-decoration: none;
// //   color: inherit;
// // }

// // .quick-action-card::before {
// //   content: '';
// //   position: absolute;
// //   top: 0;
// //   left: 0;
// //   right: 0;
// //   height: 5px;
// //   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
// //   background-size: 200% 100%;
// //   transform: scaleX(0);
// //   transform-origin: left;
// //   transition: transform 0.3s ease;
// //   animation: gradient 3s ease infinite;
// // }

// // .quick-action-card:hover::before {
// //   transform: scaleX(1);
// // }

// // .quick-action-icon {
// //   width: 40px;
// //   height: 40px;
// //   border-radius: 50%;
// //   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
// //   display: flex;
// //   align-items: center;
// //   justify-content: center;
// //   color: white;
// //   flex-shrink: 0;
// // }

// // .quick-action-title {
// //   font-size: 1rem;
// //   font-weight: 600;
// //   color: #1e293b;
// // }

// // /* Search and Controls */
// // .search-controls {
// //   display: flex;
// //   align-items: center;
// //   justify-content: space-between;
// //   gap: 1rem;
// //   margin-bottom: 1.5rem;
// // }

// // .search-input {
// //   padding: 12px 16px;
// //   border: 1px solid #e1e8f7;
// //   border-radius: 8px;
// //   font-size: 1rem;
// //   width: 100%;
// //   max-width: 300px;
// //   transition: all 0.3s ease;
// //   background: white;
// //   color: #475569;
// // }

// // .search-input:focus {
// //   outline: none;
// //   border-color: #3b82f6;
// //   box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
// // }

// // /* Table */
// // .admin-table {
// //   background: white;
// //   border-radius: 12px;
// //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
// //   border: 1px solid #e1e8f7;
// //   overflow: hidden;
// // }

// // .admin-table table {
// //   width: 100%;
// //   border-collapse: collapse;
// // }

// // .admin-table th,
// // .admin-table td {
// //   padding: 1rem;
// //   text-align: left;
// //   font-size: 0.95rem;
// //   color: #475569;
// // }

// // .admin-table th {
// //   background: #f8fafc;
// //   font-weight: 600;
// //   text-transform: uppercase;
// //   font-size: 0.8rem;
// //   color: #6c757d;
// //   letter-spacing: 0.5px;
// //   cursor: pointer;
// //   transition: all 0.3s ease;
// // }

// // .admin-table th:hover {
// //   background: #e2e8f0;
// // }

// // .admin-table td {
// //   border-bottom: 1px solid #e9ecef;
// // }

// // .admin-table tr:last-child td {
// //   border-bottom: none;
// // }

// // .admin-table tr {
// //   transition: all 0.3s ease;
// // }

// // .admin-table tr:hover {
// //   background: #f8fafc;
// // }

// // /* Table Wrapper for Horizontal Scroll */
// // .table-wrapper {
// //   overflow-x: auto;
// //   -webkit-overflow-scrolling: touch;
// //   border-radius: 12px;
// // }

// // /* Pagination */
// // .pagination {
// //   display: flex;
// //   justify-content: center;
// //   align-items: center;
// //   gap: 0.5rem;
// //   margin-top: 1.5rem;
// //   flex-wrap: wrap;
// // }

// // .pagination-btn {
// //   padding: 8px 12px;
// //   border: 1px solid #e1e8f7;
// //   border-radius: 6px;
// //   background: white;
// //   color: #475569;
// //   cursor: pointer;
// //   transition: all 0.3s ease;
// //   font-weight: 500;
// // }

// // .pagination-btn:hover {
// //   background: #f1f5f9;
// //   border-color: #3b82f6;
// // }

// // .pagination-btn.active {
// //   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
// //   color: white;
// //   border-color: #3b82f6;
// // }

// // /* Health Status Grid */
// // .health-grid {
// //   display: grid;
// //   grid-template-columns: repeat(2, 1fr);
// //   gap: 16px;
// // }

// // .health-item {
// //   display: flex;
// //   justify-content: space-between;
// //   align-items: center;
// //   padding: 1rem;
// //   background: #f8fafc;
// //   border-radius: 8px;
// //   border: 1px solid #e1e8f7;
// //   transition: all 0.3s ease;
// // }

// // .health-item:hover {
// //   transform: translateY(-2px);
// //   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
// // }

// // .health-name {
// //   font-weight: 500;
// //   color: #334155;
// // }

// // .health-status {
// //   font-weight: 600;
// //   font-size: 0.9rem;
// // }

// // .status-online { color: #059669; }
// // .status-stable { color: #3b82f6; }
// // .status-running { color: #8b5cf6; }
// // .status-down { color: #dc2626; }

// // /* Card Entrance Animations */
// // .card {
// //   animation: fadeInCard 0.6s ease-out backwards;
// // }

// // .card:nth-child(1) { animation-delay: 0.1s; }
// // .card:nth-child(2) { animation-delay: 0.2s; }
// // .card:nth-child(3) { animation-delay: 0.3s; }

// // /* Focus Styles for Accessibility */
// // .search-input:focus-visible {
// //   outline: 3px solid #3b82f6;
// //   outline-offset: 3px;
// // }

// // /* Responsive Design */
// // @media (max-width: 1200px) {
// //   .overview-grid {
// //     grid-template-columns: repeat(2, 1fr);
// //   }
// //   .quick-actions-grid {
// //     grid-template-columns: repeat(2, 1fr);
// //   }
// // }

// // @media (max-width: 768px) {
// //   .admin-section {
// //     padding: 1.5rem;
// //   }

// //   .welcome-section {
// //     margin-top: 4rem;
// //   }

// //   .welcome-title {
// //     font-size: 1.875rem;
// //   }

// //   .welcome-subtitle {
// //     font-size: 0.95rem;
// //   }

// //   .cards-container {
// //     gap: 1rem;
// //   }

// //   .card {
// //     padding: 1rem;
// //   }

// //   .overview-grid {
// //     grid-template-columns: 1fr;
// //   }

// //   .quick-actions-grid {
// //     grid-template-columns: 1fr;
// //   }

// //   .search-controls {
// //     flex-direction: column;
// //     align-items: stretch;
// //   }

// //   .search-input {
// //     max-width: 100%;
// //   }

// //   .admin-table th,
// //   .admin-table td {
// //     padding: 0.75rem;
// //     font-size: 0.9rem;
// //   }

// //   .health-grid {
// //     grid-template-columns: 1fr;
// //   }
// // }

// // @media (max-width: 480px) {
// //   .admin-section {
// //     padding: 1rem;
// //   }

// //   .welcome-section {
// //     margin-top: 4rem;
// //   }

// //   .welcome-title {
// //     font-size: 1.625rem;
// //   }

// //   .welcome-subtitle {
// //     font-size: 0.9rem;
// //   }

// //   .cards-container {
// //     gap: 0.75rem;
// //   }

// //   .section-title {
// //     font-size: 1.1rem;
// //   }

// //   .admin-table th,
// //   .admin-table td {
// //     font-size: 0.85rem;
// //   }
// // }

// // /* Scrollbar Styling */
// // .admin-section::-webkit-scrollbar {
// //   width: 10px;
// // }

// // .admin-section::-webkit-scrollbar-track {
// //   background: #f1f5f9;
// //   border-radius: 10px;
// // }

// // .admin-section::-webkit-scrollbar-thumb {
// //   background: linear-gradient(135deg, #3b82f6, #2563eb);
// //   border-radius: 10px;
// //   transition: background 0.3s ease;
// // }

// // .admin-section::-webkit-scrollbar-thumb:hover {
// //   background: linear-gradient(135deg, #2563eb, #1e40af);
// // }
// // `;

// // function AdminDashboard() {
// //   const [users, setUsers] = useState([]);
// //   const [currentPage, setCurrentPage] = useState(1);
// //   const [searchTerm, setSearchTerm] = useState("");
// //   const usersPerPage = 5;
// //   const [sortConfig, setSortConfig] = useState({
// //     key: null,
// //     direction: "ascending",
// //   });

// //   useEffect(() => {
// //     const styleElement = document.createElement("style");
// //     styleElement.innerHTML = globalStyles;
// //     document.head.appendChild(styleElement);

// //     return () => {
// //       document.head.removeChild(styleElement);
// //     };
// //   }, []);

// //   useEffect(() => {
// //     const unsubscribe = onSnapshot(
// //       collection(db, "users"),
// //       (snapshot) => {
// //         const fetchedUsers = snapshot.docs.map((doc) => ({
// //           id: doc.id,
// //           ...doc.data(),
// //           lastActive: doc.data().lastActive || new Date().toISOString(),
// //         }));
// //         setUsers(fetchedUsers);
// //       },
// //       (error) => {
// //         console.error("Error fetching users:", error);
// //       },
// //     );

// //     return () => unsubscribe();
// //   }, []);

// //   const sortedUsers = useMemo(() => {
// //     let sortableUsers = [...users];
// //     if (sortConfig.key) {
// //       sortableUsers.sort((a, b) => {
// //         if (a[sortConfig.key] < b[sortConfig.key]) {
// //           return sortConfig.direction === "ascending" ? -1 : 1;
// //         }
// //         if (a[sortConfig.key] > b[sortConfig.key]) {
// //           return sortConfig.direction === "ascending" ? 1 : -1;
// //         }
// //         return 0;
// //       });
// //     }
// //     return sortableUsers;
// //   }, [users, sortConfig]);

// //   const filteredUsers = useMemo(() => {
// //     return sortedUsers.filter(
// //       (user) =>
// //         user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //         user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //         user.role?.toLowerCase().includes(searchTerm.toLowerCase()),
// //     );
// //   }, [sortedUsers, searchTerm]);

// //   const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
// //   const paginatedUsers = filteredUsers.slice(
// //     (currentPage - 1) * usersPerPage,
// //     currentPage * usersPerPage,
// //   );

// //   const requestSort = (key) => {
// //     setSortConfig((prev) => ({
// //       key,
// //       direction:
// //         prev.key === key && prev.direction === "ascending"
// //           ? "descending"
// //           : "ascending",
// //     }));
// //   };

// //   const getSortIcon = (key) => {
// //     if (sortConfig.key !== key) return null;
// //     return sortConfig.direction === "ascending" ? " ↑" : " ↓";
// //   };

// //   return (
// //     <>
// //       <Navbar />
// //       <div className="admin-section">
// //         <div className="welcome-section">
// //           <h1 className="welcome-title">SUCA Admin Center</h1>
// //           <p className="welcome-subtitle">
// //             Manage users, monitor system performance, and take quick actions.
// //           </p>
// //         </div>

// //         <div className="cards-container">
// //           {/* Overview Cards */}
// //           <div className="card">
// //             <h4 className="section-title">
// //               <FaChartLine className="empty-icon" />
// //               System Overview
// //             </h4>
// //             <div className="overview-grid">
// //               <div className="overview-card">
// //                 <div className="overview-icon">
// //                   <FaUsers />
// //                 </div>
// //                 <div className="overview-content">
// //                   <div className="overview-label">Total Users</div>
// //                   <div className="overview-value">{users.length}</div>
// //                 </div>
// //               </div>
// //               <div className="overview-card">
// //                 <div className="overview-icon">
// //                   <FaChartLine />
// //                 </div>
// //                 <div className="overview-content">
// //                   <div className="overview-label">Active Sessions</div>
// //                   <div className="overview-value">37</div>
// //                 </div>
// //               </div>
// //               <div className="overview-card">
// //                 <div className="overview-icon">
// //                   <FaServer />
// //                 </div>
// //                 <div className="overview-content">
// //                   <div className="overview-label">API Uptime</div>
// //                   <div className="overview-value">99.98%</div>
// //                 </div>
// //               </div>
// //               <div className="overview-card">
// //                 <div className="overview-icon">
// //                   <FaArrowUp />
// //                 </div>
// //                 <div className="overview-content">
// //                   <div className="overview-label">Growth</div>
// //                   <div className="overview-value">+12.5%</div>
// //                 </div>
// //               </div>
// //             </div>
// //           </div>

// //           {/* Quick Actions */}
// //           <div className="card">
// //             <h4 className="section-title">
// //               <FaServer className="empty-icon" />
// //               Quick Actions
// //             </h4>
// //             <div className="quick-actions-grid">
// //               <Link to="/signup" className="quick-action-card">
// //                 <div className="quick-action-icon">
// //                   <FaUserPlus />
// //                 </div>
// //                 <div className="quick-action-title">Add Student</div>
// //               </Link>
// //               <Link to="/view-logs" className="quick-action-card">
// //                 <div className="quick-action-icon">
// //                   <FaFileAlt />
// //                 </div>
// //                 <div className="quick-action-title">View Logs</div>
// //               </Link>
// //               {/* <Link to="/upload-data" className="quick-action-card">
// //                 <div className="quick-action-icon">
// //                   <FaUpload />
// //                 </div>
// //                 <div className="quick-action-title">Upload Data</div>
// //               </Link> */}
// //             </div>
// //           </div>

// //           {/* User Management */}
// //           <div className="card">
// //             <div className="search-controls">
// //               <h4 className="section-title" style={{ margin: 0 }}>
// //                 <FaUsers className="empty-icon" />
// //                 User Management
// //               </h4>
// //               <input
// //                 type="text"
// //                 placeholder="Search users..."
// //                 value={searchTerm}
// //                 onChange={(e) => setSearchTerm(e.target.value)}
// //                 className="search-input"
// //               />
// //             </div>

// //             <div className="table-wrapper">
// //               <div className="admin-table">
// //                 <table>
// //                   <thead>
// //                     <tr>
// //                       <th onClick={() => requestSort("name")}>
// //                         Name {getSortIcon("name")}
// //                       </th>
// //                       <th onClick={() => requestSort("email")}>
// //                         Email {getSortIcon("email")}
// //                       </th>
// //                       <th onClick={() => requestSort("role")}>
// //                         Role {getSortIcon("role")}
// //                       </th>
// //                       <th onClick={() => requestSort("lastActive")}>
// //                         Last Active {getSortIcon("lastActive")}
// //                       </th>
// //                     </tr>
// //                   </thead>
// //                   <tbody>
// //                     {paginatedUsers.length === 0 ? (
// //                       <tr>
// //                         <td
// //                           colSpan="4"
// //                           className="text-center text-gray-500 p-4"
// //                         >
// //                           No users found.
// //                         </td>
// //                       </tr>
// //                     ) : (
// //                       paginatedUsers.map((user) => (
// //                         <tr key={user.id}>
// //                           <td>{user.name || "N/A"}</td>
// //                           <td>{user.email || "N/A"}</td>
// //                           <td className="capitalize">{user.role || "N/A"}</td>
// //                           <td>
// //                             {user.lastActive
// //                               ? new Date(user.lastActive).toLocaleString()
// //                               : "N/A"}
// //                           </td>
// //                         </tr>
// //                       ))
// //                     )}
// //                   </tbody>
// //                 </table>
// //               </div>
// //             </div>

// //             {/* Pagination */}
// //             {totalPages > 1 && (
// //               <div className="pagination">
// //                 {Array.from({ length: totalPages }, (_, index) => (
// //                   <button
// //                     key={index}
// //                     onClick={() => setCurrentPage(index + 1)}
// //                     className={`pagination-btn ${currentPage === index + 1 ? "active" : ""}`}
// //                   >
// //                     {index + 1}
// //                   </button>
// //                 ))}
// //               </div>
// //             )}
// //           </div>

// //           {/* System Health */}
// //           <div className="card">
// //             <h4 className="section-title">
// //               <FaServer className="empty-icon" />
// //               System Health
// //             </h4>
// //             <div className="health-grid">
// //               <div className="health-item">
// //                 <span className="health-name">Prediction API</span>
// //                 <span className="health-status status-online">Online</span>
// //               </div>
// //               <div className="health-item">
// //                 <span className="health-name">Model Drift Monitor</span>
// //                 <span className="health-status status-stable">Stable</span>
// //               </div>
// //               <div className="health-item">
// //                 <span className="health-name">CI/CD Pipeline</span>
// //                 <span className="health-status status-running">Running</span>
// //               </div>
// //               <div className="health-item">
// //                 <span className="health-name">Database Sync</span>
// //                 <span className="health-status status-online">Online</span>
// //               </div>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </>
// //   );
// // }

// // export default AdminDashboard;

// import { useEffect, useState, useMemo } from "react";
// import { Link } from "react-router-dom";
// import {
//   FaUsers,
//   FaChartLine,
//   FaServer,
//   FaArrowUp,
//   FaFileAlt,
//   FaUserPlus,
// } from "react-icons/fa";

// import { db } from "../firebase/firebase";
// import { collection, onSnapshot } from "firebase/firestore";
// import Navbar from "../student/components/Navbar";

// const API_BASE =
//   (typeof import.meta !== "undefined" &&
//     import.meta.env &&
//     import.meta.env.VITE_API_BASE) ||
//   "http://127.0.0.1:8000";

// const ADMIN_TOKEN_KEY = "admin_access_token";

// // ✅ read your existing "auth" saved in localStorage (from your screenshot)
// function getAuthFromStorage() {
//   try {
//     const raw = localStorage.getItem("auth");
//     return raw ? JSON.parse(raw) : null;
//   } catch {
//     return null;
//   }
// }

// // ✅ login to backend and store admin token
// async function ensureAdminToken() {
//   const auth = getAuthFromStorage();

//   // you have { uid:"", email:"", role:"administrator" } in screenshot
//   const email = auth?.email || "";
//   const role = (auth?.role || "").toLowerCase();

//   // only do this for admin/administrator
//   if (!email || (role !== "admin" && role !== "administrator")) {
//     return { ok: false, message: "Not an admin session in localStorage." };
//   }

//   // if already stored, keep it
//   const existing = localStorage.getItem(ADMIN_TOKEN_KEY);
//   if (existing && existing.startsWith("eyJ")) {
//     return { ok: true, message: "Admin token already exists." };
//   }

//   // ⚠️ IMPORTANT:
//   // your admin_auth_router searches users collection by "username"
//   // and your debug endpoint shows username = "administrator01@gmail.com"
//   // so we must send username=email
//   const username = email;

//   // You MUST use the correct password that is stored in MongoDB.
//   // If your DB password is "12340000", keep it here.
//   // If not, update it accordingly.
//   const password = "12340000";

//   const res = await fetch(`${API_BASE}/api/admin-auth/login`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ username, password }),
//   });

//   const text = await res.text();
//   let data = {};
//   try {
//     data = text ? JSON.parse(text) : {};
//   } catch {
//     data = { detail: text };
//   }

//   if (!res.ok) {
//     return { ok: false, message: data?.detail || "Admin login failed." };
//   }

//   if (!data?.access_token) {
//     return { ok: false, message: "No access_token received from backend." };
//   }

//   localStorage.setItem(ADMIN_TOKEN_KEY, data.access_token);
//   return { ok: true, message: "Admin token saved successfully." };
// }

// /* ---------------- YOUR CSS STRING (unchanged) ---------------- */
// const globalStyles = `
// /* Base Layout */
// * { box-sizing: border-box; }
// html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }
// .admin-section {
//   padding: 2rem 2.5rem 3rem;
//   max-width: 1400px;
//   margin: 0 auto;
//   width: 100%;
//   background: white;
//   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//   min-height: calc(100vh - 80px);
// }
// /* ... keep ALL your CSS exactly as-is ... */
// `;

// /* ---------------- COMPONENT ---------------- */

// function AdminDashboard() {
//   const [users, setUsers] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [searchTerm, setSearchTerm] = useState("");
//   const usersPerPage = 5;
//   const [sortConfig, setSortConfig] = useState({
//     key: null,
//     direction: "ascending",
//   });

//   // ✅ NEW: show token status
//   const [tokenStatus, setTokenStatus] = useState("");

//   useEffect(() => {
//     const styleElement = document.createElement("style");
//     styleElement.innerHTML = globalStyles;
//     document.head.appendChild(styleElement);

//     return () => {
//       document.head.removeChild(styleElement);
//     };
//   }, []);

//   // ✅ NEW: get admin token once when dashboard loads
//   useEffect(() => {
//     (async () => {
//       const result = await ensureAdminToken();
//       setTokenStatus(result.message);
//       console.log("[ADMIN TOKEN]", result);
//     })();
//   }, []);

//   useEffect(() => {
//     const unsubscribe = onSnapshot(
//       collection(db, "users"),
//       (snapshot) => {
//         const fetchedUsers = snapshot.docs.map((doc) => ({
//           id: doc.id,
//           ...doc.data(),
//           lastActive: doc.data().lastActive || new Date().toISOString(),
//         }));
//         setUsers(fetchedUsers);
//       },
//       (error) => {
//         console.error("Error fetching users:", error);
//       },
//     );

//     return () => unsubscribe();
//   }, []);

//   const sortedUsers = useMemo(() => {
//     let sortableUsers = [...users];
//     if (sortConfig.key) {
//       sortableUsers.sort((a, b) => {
//         if (a[sortConfig.key] < b[sortConfig.key]) {
//           return sortConfig.direction === "ascending" ? -1 : 1;
//         }
//         if (a[sortConfig.key] > b[sortConfig.key]) {
//           return sortConfig.direction === "ascending" ? 1 : -1;
//         }
//         return 0;
//       });
//     }
//     return sortableUsers;
//   }, [users, sortConfig]);

//   const filteredUsers = useMemo(() => {
//     return sortedUsers.filter(
//       (user) =>
//         user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         user.role?.toLowerCase().includes(searchTerm.toLowerCase()),
//     );
//   }, [sortedUsers, searchTerm]);

//   const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
//   const paginatedUsers = filteredUsers.slice(
//     (currentPage - 1) * usersPerPage,
//     currentPage * usersPerPage,
//   );

//   const requestSort = (key) => {
//     setSortConfig((prev) => ({
//       key,
//       direction:
//         prev.key === key && prev.direction === "ascending"
//           ? "descending"
//           : "ascending",
//     }));
//   };

//   const getSortIcon = (key) => {
//     if (sortConfig.key !== key) return null;
//     return sortConfig.direction === "ascending" ? " ↑" : " ↓";
//   };

//   return (
//     <>
//       <Navbar />

//       <div className="admin-section">
//         {/* ✅ NEW: show token status */}
//         {tokenStatus && (
//           <div style={{ marginBottom: 12, fontWeight: 600, color: "#2563eb" }}>
//             {tokenStatus}
//           </div>
//         )}

//         <div className="welcome-section">
//           <h1 className="welcome-title">SUCA Admin Center</h1>
//           <p className="welcome-subtitle">
//             Manage users, monitor system performance, and take quick actions.
//           </p>
//         </div>

//         <div className="cards-container">
//           {/* Overview Cards */}
//           <div className="card">
//             <h4 className="section-title">
//               <FaChartLine className="empty-icon" />
//               System Overview
//             </h4>
//             <div className="overview-grid">
//               <div className="overview-card">
//                 <div className="overview-icon">
//                   <FaUsers />
//                 </div>
//                 <div className="overview-content">
//                   <div className="overview-label">Total Users</div>
//                   <div className="overview-value">{users.length}</div>
//                 </div>
//               </div>

//               <div className="overview-card">
//                 <div className="overview-icon">
//                   <FaChartLine />
//                 </div>
//                 <div className="overview-content">
//                   <div className="overview-label">Active Sessions</div>
//                   <div className="overview-value">37</div>
//                 </div>
//               </div>

//               <div className="overview-card">
//                 <div className="overview-icon">
//                   <FaServer />
//                 </div>
//                 <div className="overview-content">
//                   <div className="overview-label">API Uptime</div>
//                   <div className="overview-value">99.98%</div>
//                 </div>
//               </div>

//               <div className="overview-card">
//                 <div className="overview-icon">
//                   <FaArrowUp />
//                 </div>
//                 <div className="overview-content">
//                   <div className="overview-label">Growth</div>
//                   <div className="overview-value">+12.5%</div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Quick Actions */}
//           <div className="card">
//             <h4 className="section-title">
//               <FaServer className="empty-icon" />
//               Quick Actions
//             </h4>
//             <div className="quick-actions-grid">
//               <Link to="/signup" className="quick-action-card">
//                 <div className="quick-action-icon">
//                   <FaUserPlus />
//                 </div>
//                 <div className="quick-action-title">Add Student</div>
//               </Link>

//               <Link to="/view-logs" className="quick-action-card">
//                 <div className="quick-action-icon">
//                   <FaFileAlt />
//                 </div>
//                 <div className="quick-action-title">View Logs</div>
//               </Link>
//             </div>
//           </div>

//           {/* User Management */}
//           <div className="card">
//             <div className="search-controls">
//               <h4 className="section-title" style={{ margin: 0 }}>
//                 <FaUsers className="empty-icon" />
//                 User Management
//               </h4>
//               <input
//                 type="text"
//                 placeholder="Search users..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="search-input"
//               />
//             </div>

//             <div className="table-wrapper">
//               <div className="admin-table">
//                 <table>
//                   <thead>
//                     <tr>
//                       <th onClick={() => requestSort("name")}>
//                         Name {getSortIcon("name")}
//                       </th>
//                       <th onClick={() => requestSort("email")}>
//                         Email {getSortIcon("email")}
//                       </th>
//                       <th onClick={() => requestSort("role")}>
//                         Role {getSortIcon("role")}
//                       </th>
//                       <th onClick={() => requestSort("lastActive")}>
//                         Last Active {getSortIcon("lastActive")}
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {paginatedUsers.length === 0 ? (
//                       <tr>
//                         <td
//                           colSpan="4"
//                           className="text-center text-gray-500 p-4"
//                         >
//                           No users found.
//                         </td>
//                       </tr>
//                     ) : (
//                       paginatedUsers.map((user) => (
//                         <tr key={user.id}>
//                           <td>{user.name || "N/A"}</td>
//                           <td>{user.email || "N/A"}</td>
//                           <td className="capitalize">{user.role || "N/A"}</td>
//                           <td>
//                             {user.lastActive
//                               ? new Date(user.lastActive).toLocaleString()
//                               : "N/A"}
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <div className="pagination">
//                 {Array.from({ length: totalPages }, (_, index) => (
//                   <button
//                     key={index}
//                     onClick={() => setCurrentPage(index + 1)}
//                     className={`pagination-btn ${
//                       currentPage === index + 1 ? "active" : ""
//                     }`}
//                   >
//                     {index + 1}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* System Health */}
//           <div className="card">
//             <h4 className="section-title">
//               <FaServer className="empty-icon" />
//               System Health
//             </h4>
//             <div className="health-grid">
//               <div className="health-item">
//                 <span className="health-name">Prediction API</span>
//                 <span className="health-status status-online">Online</span>
//               </div>
//               <div className="health-item">
//                 <span className="health-name">Model Drift Monitor</span>
//                 <span className="health-status status-stable">Stable</span>
//               </div>
//               <div className="health-item">
//                 <span className="health-name">CI/CD Pipeline</span>
//                 <span className="health-status status-running">Running</span>
//               </div>
//               <div className="health-item">
//                 <span className="health-name">Database Sync</span>
//                 <span className="health-status status-online">Online</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// export default AdminDashboard;

import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FaUsers,
  FaChartLine,
  FaServer,
  FaArrowUp,
  FaFileAlt,
  FaUserPlus,
} from "react-icons/fa";
import { db } from "../firebase/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import Navbar from "../student/components/Navbar";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.admin-section {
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
  margin-top: 4rem; 
  margin-bottom: 2.5rem; 
  animation: fadeInUp 0.6s ease-out; 
  text-align: center; 
}
@keyframes fadeInUp { 
  from {opacity:0; transform:translateY(20px);} 
  to {opacity:1; transform:translateY(0);} 
}
.welcome-title {
  margin: 0 0 8px; 
  font-size: 2.25rem; 
  font-weight: 700; 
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
  font-size: 1rem; 
  font-weight: 400; 
  line-height: 1.6; 
}

/* Card Container with Spacing */
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

/* Card */
.card { 
  background: white; 
  border-radius: 12px; 
  padding: 1.5rem; 
  box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
  border: 1px solid #e1e8f7; 
  transition: all 0.3s ease; 
  position: relative; 
  overflow: hidden; 
}
.card:hover { 
  transform: translateY(-3px); 
  box-shadow: 0 6px 16px rgba(0,0,0,0.12); 
  border-color: #3b82f6; 
}
.card::before {
  content: ''; 
  position: absolute; 
  top: 0; 
  left: 0; 
  right: 0; 
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); 
  background-size: 200% 100%;
  transform: scaleX(0); 
  transform-origin: left; 
  transition: transform 0.3s ease; 
  animation: gradient 3s ease infinite;
}
.card:hover::before { 
  transform: scaleX(1); 
}
@keyframes gradient { 
  0%{background-position:0% 50%} 
  50%{background-position:100% 50%} 
  100%{background-position:0% 50%} 
}
@keyframes fadeInCard {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Section Title */
.section-title { 
  margin: 0 0 1.5rem; 
  font-size: 1.5rem; 
  font-weight: 700; 
  color: #343a40; 
  border-bottom: 2px solid #e9ecef; 
  padding-bottom: 0.75rem; 
  position: relative; 
  display: flex; 
  align-items: center; 
  gap: 0.5rem; 
}
.section-title::after { 
  content: ''; 
  position: absolute; 
  bottom: -2px; 
  left: 0; 
  width: 60px; 
  height: 2px; 
  background: linear-gradient(90deg, #4263eb, #3b5bdb); 
}

/* Overview Grid */
.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.overview-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.overview-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  border-color: #3b82f6;
}

.overview-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
  background-size: 200% 100%;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
  animation: gradient 3s ease infinite;
}

.overview-card:hover::before {
  transform: scaleX(1);
}

.overview-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.overview-content {
  flex: 1;
}

.overview-label {
  font-size: 0.95rem;
  color: #475569;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.overview-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

/* Quick Actions Grid */
.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.quick-action-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
}

.quick-action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  border-color: #3b82f6;
  text-decoration: none;
  color: inherit;
}

.quick-action-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
  background-size: 200% 100%;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
  animation: gradient 3s ease infinite;
}

.quick-action-card:hover::before {
  transform: scaleX(1);
}

.quick-action-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.quick-action-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
}

/* Search and Controls */
.search-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.search-input {
  padding: 12px 16px;
  border: 1px solid #e1e8f7;
  border-radius: 8px;
  font-size: 1rem;
  width: 100%;
  max-width: 300px;
  transition: all 0.3s ease;
  background: white;
  color: #475569;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Table */
.admin-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  overflow: hidden;
}

.admin-table table {
  width: 100%;
  border-collapse: collapse;
}

.admin-table th,
.admin-table td {
  padding: 1rem;
  text-align: left;
  font-size: 0.95rem;
  color: #475569;
}

.admin-table th {
  background: #f8fafc;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.8rem;
  color: #6c757d;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.admin-table th:hover {
  background: #e2e8f0;
}

.admin-table td {
  border-bottom: 1px solid #e9ecef;
}

.admin-table tr:last-child td {
  border-bottom: none;
}

.admin-table tr {
  transition: all 0.3s ease;
}

.admin-table tr:hover {
  background: #f8fafc;
}

/* Table Wrapper for Horizontal Scroll */
.table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 12px;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}

.pagination-btn {
  padding: 8px 12px;
  border: 1px solid #e1e8f7;
  border-radius: 6px;
  background: white;
  color: #475569;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.pagination-btn:hover {
  background: #f1f5f9;
  border-color: #3b82f6;
}

.pagination-btn.active {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border-color: #3b82f6;
}

/* Health Status Grid */
.health-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.health-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
}

.health-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.health-name {
  font-weight: 500;
  color: #334155;
}

.health-status {
  font-weight: 600;
  font-size: 0.9rem;
}

.status-online { color: #059669; }
.status-stable { color: #3b82f6; }
.status-running { color: #8b5cf6; }
.status-down { color: #dc2626; }

/* Card Entrance Animations */
.card {
  animation: fadeInCard 0.6s ease-out backwards;
}

.card:nth-child(1) { animation-delay: 0.1s; }
.card:nth-child(2) { animation-delay: 0.2s; }
.card:nth-child(3) { animation-delay: 0.3s; }

/* Focus Styles for Accessibility */
.search-input:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .quick-actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .admin-section {
    padding: 1.5rem;
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title {
    font-size: 1.875rem;
  }
  
  .welcome-subtitle {
    font-size: 0.95rem;
  }
  
  .cards-container {
    gap: 1rem;
  }
  
  .card {
    padding: 1rem;
  }
  
  .overview-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
  
  .search-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input {
    max-width: 100%;
  }
  
  .admin-table th,
  .admin-table td {
    padding: 0.75rem;
    font-size: 0.9rem;
  }
  
  .health-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .admin-section {
    padding: 1rem;
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title {
    font-size: 1.625rem;
  }
  
  .welcome-subtitle {
    font-size: 0.9rem;
  }
  
  .cards-container {
    gap: 0.75rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .admin-table th,
  .admin-table td {
    font-size: 0.85rem;
  }
}

/* Scrollbar Styling */
.admin-section::-webkit-scrollbar {
  width: 10px;
}

.admin-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.admin-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.admin-section::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
}
`;

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const usersPerPage = 5;
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
  });

  // ✅ ADDED (minimal): admin auth state
  const [adminUsername, setAdminUsername] = useState(
    "administrator01@gmail.com",
  );
  const [adminPassword, setAdminPassword] = useState("12340000");
  const [adminErr, setAdminErr] = useState("");

  const getToken = () => {
    let t = localStorage.getItem("admin_access_token") || "";
    t = (t || "").trim();
    if (t.toLowerCase().startsWith("bearer ")) t = t.slice(7).trim();
    return t;
  };

  const hasToken = () => !!getToken();

  const logoutAdmin = () => {
    localStorage.removeItem("admin_access_token");
    setAdminErr("Logged out. Please login again.");
  };

  const handleAdminLogin = async () => {
    setAdminErr("");
    try {
      const res = await fetch(`${API_BASE}/api/admin-auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminUsername.trim(),
          password: adminPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setAdminErr(data?.detail || "Invalid username/password");
        return;
      }

      const token = data?.access_token;
      if (!token) {
        setAdminErr("Login succeeded but no token returned.");
        return;
      }

      localStorage.setItem("admin_access_token", token);
      setAdminErr("");
    } catch (e) {
      setAdminErr(e?.message || "Login failed");
    }
  };

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const fetchedUsers = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          lastActive: doc.data().lastActive || new Date().toISOString(),
        }));
        setUsers(fetchedUsers);
      },
      (error) => {
        console.error("Error fetching users:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  const sortedUsers = useMemo(() => {
    let sortableUsers = [...users];
    if (sortConfig.key) {
      sortableUsers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [users, sortConfig]);

  const filteredUsers = useMemo(() => {
    return sortedUsers.filter(
      (user) =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role?.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [sortedUsers, searchTerm]);

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage,
  );

  const requestSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === "ascending"
          ? "descending"
          : "ascending",
    }));
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === "ascending" ? " ↑" : " ↓";
  };

  return (
    <>
      <Navbar />

      {/* ✅ ADDED (minimal): admin login block only when token missing */}
      {!hasToken() && (
        <div
          style={{ maxWidth: 1400, margin: "0 auto", padding: "1rem 2.5rem 0" }}
        >
          <div
            style={{
              border: "1px solid #fecaca",
              background: "#fff1f2",
              borderRadius: 12,
              padding: 14,
            }}
          >
            <div style={{ fontWeight: 700, color: "#b91c1c", marginBottom: 8 }}>
              Admin token missing. Login to access admin APIs.
            </div>

            {adminErr && (
              <div style={{ color: "#b91c1c", marginBottom: 8 }}>
                {adminErr}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                style={{
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  minWidth: 260,
                }}
                placeholder="Admin username"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
              />
              <input
                style={{
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  minWidth: 200,
                }}
                placeholder="Admin password"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
              <button
                onClick={handleAdminLogin}
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Optional: quick logout button (does not break your existing UI) */}
      {hasToken() && (
        <div
          style={{ maxWidth: 1400, margin: "0 auto", padding: "1rem 2.5rem 0" }}
        >
          <button
            onClick={logoutAdmin}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              cursor: "pointer",
              fontWeight: 600,
              background: "white",
            }}
          >
            Clear Admin Token
          </button>
        </div>
      )}

      <div className="admin-section">
        <div className="welcome-section">
          <h1 className="welcome-title">SUCA Admin Center</h1>
          <p className="welcome-subtitle">
            Manage users, monitor system performance, and take quick actions.
          </p>
        </div>

        <div className="cards-container">
          {/* Overview Cards */}
          <div className="card">
            <h4 className="section-title">
              <FaChartLine className="empty-icon" />
              System Overview
            </h4>
            <div className="overview-grid">
              <div className="overview-card">
                <div className="overview-icon">
                  <FaUsers />
                </div>
                <div className="overview-content">
                  <div className="overview-label">Total Users</div>
                  <div className="overview-value">{users.length}</div>
                </div>
              </div>
              <div className="overview-card">
                <div className="overview-icon">
                  <FaChartLine />
                </div>
                <div className="overview-content">
                  <div className="overview-label">Active Sessions</div>
                  <div className="overview-value">37</div>
                </div>
              </div>
              <div className="overview-card">
                <div className="overview-icon">
                  <FaServer />
                </div>
                <div className="overview-content">
                  <div className="overview-label">API Uptime</div>
                  <div className="overview-value">99.98%</div>
                </div>
              </div>
              <div className="overview-card">
                <div className="overview-icon">
                  <FaArrowUp />
                </div>
                <div className="overview-content">
                  <div className="overview-label">Growth</div>
                  <div className="overview-value">+12.5%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h4 className="section-title">
              <FaServer className="empty-icon" />
              Quick Actions
            </h4>
            <div className="quick-actions-grid">
              <Link to="/signup" className="quick-action-card">
                <div className="quick-action-icon">
                  <FaUserPlus />
                </div>
                <div className="quick-action-title">Add Student</div>
              </Link>
              <Link to="/view-logs" className="quick-action-card">
                <div className="quick-action-icon">
                  <FaFileAlt />
                </div>
                <div className="quick-action-title">View Logs</div>
              </Link>
            </div>
          </div>

          {/* User Management */}
          <div className="card">
            <div className="search-controls">
              <h4 className="section-title" style={{ margin: 0 }}>
                <FaUsers className="empty-icon" />
                User Management
              </h4>
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="table-wrapper">
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th onClick={() => requestSort("name")}>
                        Name {getSortIcon("name")}
                      </th>
                      <th onClick={() => requestSort("email")}>
                        Email {getSortIcon("email")}
                      </th>
                      <th onClick={() => requestSort("role")}>
                        Role {getSortIcon("role")}
                      </th>
                      <th onClick={() => requestSort("lastActive")}>
                        Last Active {getSortIcon("lastActive")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan="4"
                          className="text-center text-gray-500 p-4"
                        >
                          No users found.
                        </td>
                      </tr>
                    ) : (
                      paginatedUsers.map((user) => (
                        <tr key={user.id}>
                          <td>{user.name || "N/A"}</td>
                          <td>{user.email || "N/A"}</td>
                          <td className="capitalize">{user.role || "N/A"}</td>
                          <td>
                            {user.lastActive
                              ? new Date(user.lastActive).toLocaleString()
                              : "N/A"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPage(index + 1)}
                    className={`pagination-btn ${currentPage === index + 1 ? "active" : ""}`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* System Health */}
          <div className="card">
            <h4 className="section-title">
              <FaServer className="empty-icon" />
              System Health
            </h4>
            <div className="health-grid">
              <div className="health-item">
                <span className="health-name">Prediction API</span>
                <span className="health-status status-online">Online</span>
              </div>
              <div className="health-item">
                <span className="health-name">Model Drift Monitor</span>
                <span className="health-status status-stable">Stable</span>
              </div>
              <div className="health-item">
                <span className="health-name">CI/CD Pipeline</span>
                <span className="health-status status-running">Running</span>
              </div>
              <div className="health-item">
                <span className="health-name">Database Sync</span>
                <span className="health-status status-online">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;
