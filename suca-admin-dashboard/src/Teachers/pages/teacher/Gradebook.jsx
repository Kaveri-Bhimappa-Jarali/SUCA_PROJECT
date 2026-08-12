// import { useEffect, useState } from "react";
// import Navbar from '../../../student/components/Navbar';
// import { useNavigate } from 'react-router-dom';
// import { FaUserPlus, FaSortAmountDown, FaSortAmountUp, FaBook, FaGraduationCap } from 'react-icons/fa';
// import { api } from "../../lib/api";
// import { auth } from "../../../firebase/firebase";
// import { onAuthStateChanged } from "firebase/auth";

// const globalStyles = `
// /* Base Layout */
// * { box-sizing: border-box; }
// html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

// .gradebook-section {
//   padding: 2rem 2.5rem 3rem;
//   max-width: 1400px;
//   margin: 0 auto;
//   width: 100%;
//   background: white;
//   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//   min-height: calc(100vh - 80px);
// }

// /* Welcome Section */
// .welcome-section { 
//   margin-top: 4rem; 
//   margin-bottom: 2.5rem; 
//   animation: fadeInUp 0.6s ease-out; 
//   text-align: center; 
// }
// @keyframes fadeInUp { 
//   from {opacity:0; transform:translateY(20px);} 
//   to {opacity:1; transform:translateY(0);} 
// }
// .welcome-title {
//   margin: 0 0 8px; 
//   font-size: 2.25rem; 
//   font-weight: 700; 
//   letter-spacing: -0.025em; 
//   color: #102a43;
//   background: linear-gradient(135deg, #102a43, #3b82f6);
//   background-clip: text; 
//   -webkit-background-clip: text; 
//   -webkit-text-fill-color: transparent;
// }
// .welcome-subtitle { 
//   margin: 0; 
//   color: #627d98; 
//   font-size: 1rem; 
//   font-weight: 400; 
//   line-height: 1.6; 
// }

// /* Card Container with Spacing */
// .cards-container {
//   display: flex;
//   flex-direction: column;
//   gap: 1.5rem;
//   margin-bottom: 2rem;
// }

// /* Card */
// .card { 
//   background: white; 
//   border-radius: 12px; 
//   padding: 1.5rem; 
//   box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
//   border: 1px solid #e1e8f7; 
//   transition: all 0.3s ease; 
//   position: relative; 
//   overflow: hidden; 
// }
// .card:hover { 
//   transform: translateY(-3px); 
//   box-shadow: 0 6px 16px rgba(0,0,0,0.12); 
//   border-color: #3b82f6; 
// }
// .card::before {
//   content: ''; 
//   position: absolute; 
//   top: 0; 
//   left: 0; 
//   right: 0; 
//   height: 5px;
//   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); 
//   background-size: 200% 100%;
//   transform: scaleX(0); 
//   transform-origin: left; 
//   transition: transform 0.3s ease; 
//   animation: gradient 3s ease infinite;
// }
// .card:hover::before { 
//   transform: scaleX(1); 
// }
// @keyframes gradient { 
//   0%{background-position:0% 50%} 
//   50%{background-position:100% 50%} 
//   100%{background-position:0% 50%} 
// }
// @keyframes fadeInCard {
//   from {
//     opacity: 0;
//     transform: translateY(30px);
//   }
//   to {
//     opacity: 1;
//     transform: translateY(0);
//   }
// }

// /* Section Title */
// .section-title { 
//   margin: 0 0 1.5rem; 
//   font-size: 1.5rem; 
//   font-weight: 700; 
//   color: #343a40; 
//   border-bottom: 2px solid #e9ecef; 
//   padding-bottom: 0.75rem; 
//   position: relative; 
//   display: flex; 
//   align-items: center; 
//   gap: 0.5rem; 
// }
// .section-title::after { 
//   content: ''; 
//   position: absolute; 
//   bottom: -2px; 
//   left: 0; 
//   width: 60px; 
//   height: 2px; 
//   background: linear-gradient(90deg, #4263eb, #3b5bdb); 
// }

// /* Buttons */
// .gradebook-btn {
//   padding: 12px 20px;
//   border: none;
//   border-radius: 8px;
//   font-size: 1rem;
//   cursor: pointer;
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   transition: all 0.3s ease;
//   font-weight: 600;
// }

// .gradebook-btn.primary {
//   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
//   color: white;
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
// }

// .gradebook-btn.primary:hover {
//   background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
//   box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
//   transform: translateY(-2px);
// }

// .gradebook-btn.secondary {
//   background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
//   color: #1e293b;
//   box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
// }

// .gradebook-btn.secondary:hover {
//   background: linear-gradient(135deg, #cbd5e1, #94a3b8);
//   box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
//   transform: translateY(-2px);
// }

// /* Add Student Button */
// .add-student-btn {
//   position: fixed;
//   top: 70px;
//   right: 24px;
//   z-index: 1000;
//   padding: 12px 20px;
//   border: none;
//   border-radius: 8px;
//   font-size: 1rem;
//   cursor: pointer;
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   transition: all 0.3s ease;
//   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
//   color: white;
//   box-shadow: 0 4px 12px rgba(0,0,0,0.1);
//   font-weight: 600;
// }
// .add-student-btn:hover { 
//   background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); 
//   box-shadow: 0 6px 20px rgba(0,0,0,0.2); 
//   transform: translateY(-2px); 
// }

// /* Sort controls row */
// .controls-row {
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   gap: 1rem;
//   margin-bottom: 1.5rem;
// }

// .left-controls {
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
// }

// .right-controls {
//   display: flex;
//   align-items: center;
//   justify-content: flex-end;
// }

// .sort-select {
//   border: 1px solid #e1e8f7;
//   border-radius: 8px;
//   padding: 8px 12px;
//   background: white;
//   color: #475569;
//   font-size: 0.95rem;
// }

// /* Table */
// .gradebook-table {
//   background: white;
//   border-radius: 12px;
//   box-shadow: 0 2px 8px rgba(0,0,0,.08);
//   border: 1px solid #e1e8f7;
//   overflow: hidden;
// }

// .gradebook-table table { 
//   width: 100%; 
//   border-collapse: collapse; 
// }

// .gradebook-table th, .gradebook-table td {
//   padding: 1rem; 
//   text-align: left; 
//   font-size: .95rem; 
//   color: #475569;
// }

// .gradebook-table th {
//   background: #f8fafc; 
//   font-weight: 600; 
//   text-transform: uppercase;
//   font-size: .8rem; 
//   color: #6c757d; 
//   letter-spacing: .5px;
// }

// .gradebook-table td { 
//   border-bottom: 1px solid #e9ecef; 
// }

// .gradebook-table tr:last-child td { 
//   border-bottom: none; 
// }

// /* Table Wrapper for Horizontal Scroll */
// .table-wrapper {
//   overflow-x: auto;
//   -webkit-overflow-scrolling: touch;
//   border-radius: 12px;
// }

// /* Loading State */
// .gradebook-loading { 
//   padding: 3rem 2rem; 
//   text-align: center; 
//   color: #627d98; 
//   font-size: 1rem; 
//   font-weight: 500; 
//   display: flex; 
//   flex-direction: column; 
//   align-items: center; 
//   gap: 1rem; 
// }

// .loading-spinner { 
//   width: 50px; 
//   height: 50px; 
//   border: 4px solid #e1e8f7; 
//   border-top: 4px solid #3b82f6; 
//   border-radius: 50%; 
//   animation: spin 1s linear infinite; 
// }

// @keyframes spin { 
//   0% { transform: rotate(0deg); } 
//   100% { transform: rotate(360deg); } 
// }

// /* Error State */
// .gradebook-error {
//   color: #dc2626; 
//   padding: 2rem; 
//   font-weight: 600;
//   background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
//   border-radius: 20px; 
//   border: 2px solid #fca5a5; 
//   text-align: center;
//   box-shadow: 0 8px 24px rgba(220,38,38,.15);
//   display: flex; 
//   flex-direction: column; 
//   align-items: center; 
//   gap: 1rem;
//   animation: shake .5s ease-out; 
//   margin-bottom: 2rem;
// }

// @keyframes shake { 
//   0%,100%{transform:translateX(0)} 
//   25%{transform:translateX(-10px)} 
//   75%{transform:translateX(10px)} 
// }

// /* Empty State */
// .gradebook-empty {
//   background: white; 
//   border-radius: 20px; 
//   padding: 3rem 2rem;
//   text-align: center; 
//   border: 2px dashed #cbd5e1; 
//   color: #627d98; 
//   font-size: 1rem; 
//   font-weight: 500;
//   display: flex; 
//   flex-direction: column; 
//   align-items: center; 
//   gap: 1rem;
// }

// .empty-icon {
//   color: #3b82f6;
// }

// /* Card Entrance Animations */
// .card {
//   animation: fadeInCard 0.6s ease-out backwards;
// }

// .card:nth-child(1) { animation-delay: 0.1s; }

// /* Focus Styles for Accessibility */
// .gradebook-btn:focus-visible,
// .sort-select:focus-visible {
//   outline: 3px solid #3b82f6;
//   outline-offset: 3px;
// }

// /* Responsive Design */
// @media (max-width: 768px) {
//   .gradebook-section { 
//     padding: 1.5rem; 
//   }
  
//   .welcome-section {
//     margin-top: 4rem;
//   }
  
//   .welcome-title { 
//     font-size: 1.875rem; 
//   }
  
//   .welcome-subtitle { 
//     font-size: 0.95rem; 
//   }
  
//   .cards-container {
//     gap: 1rem;
//   }
  
//   .card {
//     padding: 1rem;
//   }
  
//   .gradebook-table th, .gradebook-table td { 
//     padding: .75rem; 
//     font-size: .9rem; 
//   }
  
//   .add-student-btn { 
//     position: relative;
//     top: auto;
//     right: auto;
//     margin-bottom: 1rem;
//     width: 100%;
//     justify-content: center;
//   }

//   .controls-row { 
//     flex-direction: column; 
//     align-items: stretch; 
//     gap: .75rem; 
//   }
  
//   .right-controls { 
//     justify-content: flex-end; 
//   }
// }

// @media (max-width: 480px) {
//   .gradebook-section { 
//     padding: 1rem; 
//   }
  
//   .welcome-section {
//     margin-top: 4rem;
//   }
  
//   .welcome-title { 
//     font-size: 1.625rem; 
//   }
  
//   .welcome-subtitle { 
//     font-size: .9rem; 
//   }
  
//   .cards-container {
//     gap: 0.75rem;
//   }
  
//   .gradebook-btn { 
//     padding: 8px 16px; 
//     font-size: .9rem; 
//   }
  
//   .section-title { 
//     font-size: 1.1rem; 
//   }
  
//   .gradebook-table th, .gradebook-table td { 
//     font-size: .85rem; 
//   }
// }

// /* Scrollbar Styling */
// .gradebook-section::-webkit-scrollbar { 
//   width: 10px; 
// }

// .gradebook-section::-webkit-scrollbar-track { 
//   background: #f1f5f9; 
//   border-radius: 10px; 
// }

// .gradebook-section::-webkit-scrollbar-thumb { 
//   background: linear-gradient(135deg, #3b82f6, #2563eb); 
//   border-radius: 10px; 
//   transition: background .3s ease; 
// }

// .gradebook-section::-webkit-scrollbar-thumb:hover { 
//   background: linear-gradient(135deg, #2563eb, #1e40af); 
// }

// /* Print Styles */
// @media print {
//   .add-student-btn {
//     display: none;
//   }
  
//   .card {
//     box-shadow: none;
//     border: 1px solid #e5e7eb;
//     break-inside: avoid;
//   }
  
//   .card::before {
//     display: none;
//   }
// }
// `;

// export default function Gradebook() {
//   const [rows, setRows] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Sort state
//   const [sortBy, setSortBy] = useState("name"); // name | subject | topic | score
//   const [sortDir, setSortDir] = useState("asc"); // asc | desc

//   const navigate = useNavigate();

//   useEffect(() => {
//     const styleElement = document.createElement('style');
//     styleElement.innerHTML = globalStyles;
//     document.head.appendChild(styleElement);
//     return () => { document.head.removeChild(styleElement); };
//   }, []);

//   useEffect(() => {
//     const unsub = onAuthStateChanged(auth, async (user) => {
//       if (!user) {
//         setError("Please sign in to view the gradebook.");
//         setLoading(false);
//         return;
//       }
//       try {
//         setLoading(true);
//         setError("");
//         const token = await user.getIdToken();
//         const headers = { Authorization: `Bearer ${token}` };

//         const resp = await api.get("/teacher/gradebook", {
//           headers,
//           params: { mode: "all" },
//         });

//         const list = Array.isArray(resp.data?.students) ? resp.data.students : [];
//         setRows(list);
//       } catch (e) {
//         console.error("Error fetching gradebook:", e);
//         const msg =
//           e?.response?.data?.detail ||
//           (e?.response?.status === 401
//             ? "Your session expired. Please sign in again."
//             : "Unable to load gradebook. Please try again.");
//         setError(msg);
//       } finally {
//         setLoading(false);
//       }
//     });
//     return () => unsub();
//   }, []);

//   const toggleSortDir = () => setSortDir((d) => (d === "asc" ? "desc" : "asc"));

//   const str = (v) => (v == null ? "" : String(v));
//   const num = (v) => (typeof v === "number" ? v : parseFloat(v) || 0);

//   const sortedRows = [...rows].sort((a, b) => {
//     let av, bv;

//     switch (sortBy) {
//       case "subject":
//         av = str(a?.subject).toLowerCase();
//         bv = str(b?.subject).toLowerCase();
//         break;
//       case "topic":
//         av = str(a?.topic).toLowerCase();
//         bv = str(b?.topic).toLowerCase();
//         break;
//       case "score":
//         av = num(a?.score);
//         bv = num(b?.score);
//         break;
//       case "name":
//       default:
//         av = str(a?.name).toLowerCase();
//         bv = str(b?.name).toLowerCase();
//         break;
//     }

//     if (av === bv) return 0;
//     if (sortBy === "score") {
//       return sortDir === "asc" ? av - bv : bv - av;
//     }
//     return sortDir === "asc" ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
//   });

//   if (loading) {
//     return (
//       <div className="gradebook-loading">
//         <div className="loading-spinner"></div>
//         <p>Loading gradebook...</p>
//       </div>
//     );
//   }

//   return (
//     <>
//       <Navbar />
      
//       <button
//         className="add-student-btn"
//         onClick={() => navigate('/signup')}
//       >
//         <FaUserPlus />
//         Add Student
//       </button>

//       <div className="gradebook-section">
//         <div className="welcome-section">
//           <h1 className="welcome-title">Gradebook</h1>
//           <p className="welcome-subtitle">
//             View detailed student grades and performance records.
//           </p>
//         </div>

//         {error && (
//           <div className="gradebook-error">
//             <FaGraduationCap size={24} />
//             <p>{error}</p>
//           </div>
//         )}

//         <div className="cards-container">
//           <div className="card">
//             {/* Sort controls row */}
//             <div className="controls-row">
//               <div className="left-controls">
//                 <label className="text-sm font-semibold text-slate-600" htmlFor="sort-by">Sort by</label>
//                 <select
//                   id="sort-by"
//                   className="sort-select"
//                   value={sortBy}
//                   onChange={(e) => setSortBy(e.target.value)}
//                 >
//                   <option value="name">Name</option>
//                   <option value="subject">Subject</option>
//                   <option value="topic">Topic</option>
//                   <option value="score">Score</option>
//                 </select>
//               </div>

//               <div className="right-controls">
//                 <button className="gradebook-btn secondary" onClick={toggleSortDir}>
//                   {sortDir === "asc" ? "Ascending" : "Descending"}{" "}
//                   {sortDir === "asc" ? <FaSortAmountUp size={14} /> : <FaSortAmountDown size={14} />}
//                 </button>
//               </div>
//             </div>

//             <h4 className="section-title">
//               <FaBook className="empty-icon" />
//               Student Grades
//             </h4>

//             {sortedRows.length === 0 ? (
//               <div className="gradebook-empty">
//                 <FaBook size={48} className="empty-icon" />
//                 <p>No students or test results found.</p>
//               </div>
//             ) : (
//               <div className="table-wrapper">
//                 <div className="gradebook-table">
//                   <table>
//                     <thead>
//                       <tr>
//                         <th>Student ID</th>
//                         <th>Name</th>
//                         <th>Subject</th>
//                         <th>Topic</th>
//                         <th>Score</th>
//                         <th>Grade</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {sortedRows.map((r, i) => (
//                         <tr
//                           key={r.row_id || `${r.userId || i}-${r.subject || "NA"}-${r.topic || "NA"}-${i}`}
//                         >
//                           <td>{r.userId || "N/A"}</td>
//                           <td>{r.name || "N/A"}</td>
//                           <td>{r.subject || "N/A"}</td>
//                           <td>{r.topic || "N/A"}</td>
//                           <td>{r.score ?? "N/A"}</td>
//                           <td>{r.grade || "N/A"}</td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }




import { useEffect, useState, useMemo } from "react";
import Navbar from '../../../student/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaSortAmountDown, FaSortAmountUp, FaBook, FaGraduationCap } from 'react-icons/fa';
import { api } from "../../lib/api";
import { auth } from "../../../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.gradebook-section {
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

/* Buttons */
.gradebook-btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-weight: 600;
}

.gradebook-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.gradebook-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.gradebook-btn.secondary {
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  color: #1e293b;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.gradebook-btn.secondary:hover {
  background: linear-gradient(135deg, #cbd5e1, #94a3b8);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

/* Add Student Button */
.add-student-btn {
  position: fixed;
  top: 70px;
  right: 24px;
  z-index: 1000;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  font-weight: 600;
}
.add-student-btn:hover { 
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); 
  box-shadow: 0 6px 20px rgba(0,0,0,0.2); 
  transform: translateY(-2px); 
}

/* Sort controls row */
.controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.left-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.right-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.sort-select {
  border: 1px solid #e1e8f7;
  border-radius: 8px;
  padding: 8px 12px;
  background: white;
  color: #475569;
  font-size: 0.95rem;
}

/* Table */
.gradebook-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
  border: 1px solid #e1e8f7;
  overflow: hidden;
}

.gradebook-table table { 
  width: 100%; 
  border-collapse: collapse; 
}

.gradebook-table th, .gradebook-table td {
  padding: 1rem; 
  text-align: left; 
  font-size: .95rem; 
  color: #475569;
}

.gradebook-table th {
  background: #f8fafc; 
  font-weight: 600; 
  text-transform: uppercase;
  font-size: .8rem; 
  color: #6c757d; 
  letter-spacing: .5px;
}

.gradebook-table td { 
  border-bottom: 1px solid #e9ecef; 
}

.gradebook-table tr:last-child td { 
  border-bottom: none; 
}

/* Table Wrapper for Horizontal Scroll */
.table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 12px;
}

/* Loading State */
.gradebook-loading { 
  padding: 3rem 2rem; 
  text-align: center; 
  color: #627d98; 
  font-size: 1rem; 
  font-weight: 500; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 1rem; 
}

.loading-spinner { 
  width: 50px; 
  height: 50px; 
  border: 4px solid #e1e8f7; 
  border-top: 4px solid #3b82f6; 
  border-radius: 50%; 
  animation: spin 1s linear infinite; 
}

@keyframes spin { 
  0% { transform: rotate(0deg); } 
  100% { transform: rotate(360deg); } 
}

/* Error State */
.gradebook-error {
  color: #dc2626; 
  padding: 2rem; 
  font-weight: 600;
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-radius: 20px; 
  border: 2px solid #fca5a5; 
  text-align: center;
  box-shadow: 0 8px 24px rgba(220,38,38,.15);
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 1rem;
  animation: shake .5s ease-out; 
  margin-bottom: 2rem;
}

@keyframes shake { 
  0%,100%{transform:translateX(0)} 
  25%{transform:translateX(-10px)} 
  75%{transform:translateX(10px)} 
}

/* Empty State */
.gradebook-empty {
  background: white; 
  border-radius: 20px; 
  padding: 3rem 2rem;
  text-align: center; 
  border: 2px dashed #cbd5e1; 
  color: #627d98; 
  font-size: 1rem; 
  font-weight: 500;
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 1rem;
}

.empty-icon {
  color: #3b82f6;
}

/* Card Entrance Animations */
.card {
  animation: fadeInCard 0.6s ease-out backwards;
}

.card:nth-child(1) { animation-delay: 0.1s; }

/* Focus Styles for Accessibility */
.gradebook-btn:focus-visible,
.sort-select:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .gradebook-section { 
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
  
  .gradebook-table th, .gradebook-table td { 
    padding: .75rem; 
    font-size: .9rem; 
  }
  
  .add-student-btn { 
    position: relative;
    top: auto;
    right: auto;
    margin-bottom: 1rem;
    width: 100%;
    justify-content: center;
  }

  .controls-row { 
    flex-direction: column; 
    align-items: stretch; 
    gap: .75rem; 
  }
  
  .right-controls { 
    justify-content: flex-end; 
  }
}

@media (max-width: 480px) {
  .gradebook-section { 
    padding: 1rem; 
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title { 
    font-size: 1.625rem; 
  }
  
  .welcome-subtitle { 
    font-size: .9rem; 
  }
  
  .cards-container {
    gap: 0.75rem;
  }
  
  .gradebook-btn { 
    padding: 8px 16px; 
    font-size: .9rem; 
  }
  
  .section-title { 
    font-size: 1.1rem; 
  }
  
  .gradebook-table th, .gradebook-table td { 
    font-size: .85rem; 
  }
}

/* Scrollbar Styling */
.gradebook-section::-webkit-scrollbar { 
  width: 10px; 
}

.gradebook-section::-webkit-scrollbar-track { 
  background: #f1f5f9; 
  border-radius: 10px; 
}

.gradebook-section::-webkit-scrollbar-thumb { 
  background: linear-gradient(135deg, #3b82f6, #2563eb); 
  border-radius: 10px; 
  transition: background .3s ease; 
}

.gradebook-section::-webkit-scrollbar-thumb:hover { 
  background: linear-gradient(135deg, #2563eb, #1e40af); 
}

/* Print Styles */
@media print {
  .add-student-btn {
    display: none;
  }
  
  .card {
    box-shadow: none;
    border: 1px solid #e5e7eb;
    break-inside: avoid;
  }
  
  .card::before {
    display: none;
  }
}
`;

export default function Gradebook() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Sort state
  const [sortBy, setSortBy] = useState("name"); // name | subject | topic | score
  const [sortDir, setSortDir] = useState("asc"); // asc | desc

  // ✅ Added: subject filter state
  const [subjectFilter, setSubjectFilter] = useState("All");

  const navigate = useNavigate();

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    return () => { document.head.removeChild(styleElement); };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please sign in to view the gradebook.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };

        const resp = await api.get("/teacher/gradebook", {
          headers,
          params: { mode: "all" },
        });

        const list = Array.isArray(resp.data?.students) ? resp.data.students : [];
        setRows(list);
      } catch (e) {
        console.error("Error fetching gradebook:", e);
        const msg =
          e?.response?.data?.detail ||
          (e?.response?.status === 401
            ? "Your session expired. Please sign in again."
            : "Unable to load gradebook. Please try again.");
        setError(msg);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const toggleSortDir = () => setSortDir((d) => (d === "asc" ? "desc" : "asc"));

  const str = (v) => (v == null ? "" : String(v));
  const num = (v) => (typeof v === "number" ? v : parseFloat(v) || 0);

  // ✅ Added: subject options for compact dropdown
  const subjectOptions = useMemo(() => {
    const s = new Set();
    rows.forEach(r => { if (r?.subject) s.add(String(r.subject)); });
    return ["All", ...Array.from(s)];
  }, [rows]);

  const sortedRows = [...rows].sort((a, b) => {
    let av, bv;

    switch (sortBy) {
      case "subject":
        av = str(a?.subject).toLowerCase();
        bv = str(b?.subject).toLowerCase();
        break;
      case "topic":
        av = str(a?.topic).toLowerCase();
        bv = str(b?.topic).toLowerCase();
        break;
      case "score":
        av = num(a?.score);
        bv = num(b?.score);
        break;
      case "name":
      default:
        av = str(a?.name).toLowerCase();
        bv = str(b?.name).toLowerCase();
        break;
    }

    if (av === bv) return 0;
    if (sortBy === "score") {
      return sortDir === "asc" ? av - bv : bv - av;
    }
    return sortDir === "asc" ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
  });

  if (loading) {
    return (
      <div className="gradebook-loading">
        <div className="loading-spinner"></div>
        <p>Loading gradebook...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      
      <button
        className="add-student-btn"
        onClick={() => navigate('/signup')}
      >
        <FaUserPlus />
        Add Student
      </button>

      <div className="gradebook-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Gradebook</h1>
          <p className="welcome-subtitle">
            View detailed student grades and performance records.
          </p>
        </div>

        {error && (
          <div className="gradebook-error">
            <FaGraduationCap size={24} />
            <p>{error}</p>
          </div>
        )}

        <div className="cards-container">
          <div className="card">
            {/* Sort controls row */}
            <div className="controls-row">
              <div className="left-controls">
                <label className="text-sm font-semibold text-slate-600" htmlFor="sort-by">Sort by</label>
                <select
                  id="sort-by"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="name">Name</option>
                  <option value="subject">Subject</option>
                  <option value="topic">Topic</option>
                  <option value="score">Score</option>
                </select>

                {/* ✅ Compact filter select right beside Sort by */}
                <select
                  aria-label="Filter by subject"
                  className="sort-select"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  style={{ marginLeft: 8 }}
                >
                  {subjectOptions.map(opt => (
                    <option key={opt} value={opt}>
                      {opt === "All" ? "Filter: All Subjects" : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="right-controls">
                <button className="gradebook-btn secondary" onClick={toggleSortDir}>
                  {sortDir === "asc" ? "Ascending" : "Descending"}{" "}
                  {sortDir === "asc" ? <FaSortAmountUp size={14} /> : <FaSortAmountDown size={14} />}
                </button>
              </div>
            </div>

            <h4 className="section-title">
              <FaBook className="empty-icon" />
              Student Grades
            </h4>

            {sortedRows.length === 0 ? (
              <div className="gradebook-empty">
                <FaBook size={48} className="empty-icon" />
                <p>No students or test results found.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <div className="gradebook-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Subject</th>
                        <th>Topic</th>
                        <th>Score</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRows
                        .filter(r =>
                          subjectFilter === "All" ||
                          String(r.subject || "").toLowerCase() === subjectFilter.toLowerCase()
                        )
                        .map((r, i) => (
                          <tr
                            key={`${r.userId || i}-${r.subject || "NA"}-${r.topic || "NA"}-${i}`}
                          >
                            <td>{r.userId || "N/A"}</td>
                            <td>{r.name || "N/A"}</td>
                            <td>{r.subject || "N/A"}</td>
                            <td>{r.topic || "N/A"}</td>
                            <td>{r.score ?? "N/A"}</td>
                            <td>{r.grade || "N/A"}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
