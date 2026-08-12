// // // import { useEffect, useState } from "react";
// // // import Navbar from "../../../student/components/Navbar";
// // // import { useNavigate } from "react-router-dom";
// // // import { FileBarChart, AlertCircle, CheckCircle2 } from "lucide-react";
// // // import { api } from "../../lib/api";
// // // import { auth } from "../../../firebase/firebase";
// // // import { onAuthStateChanged } from "firebase/auth";
// // // import {
// // //   LineChart,
// // //   Line,
// // //   XAxis,
// // //   YAxis,
// // //   CartesianGrid,
// // //   Tooltip,
// // //   ResponsiveContainer,
// // // } from "recharts";
// // // import { FaSortAmountDown, FaSortAmountUp, FaUserPlus } from "react-icons/fa";

// // // /* ---------- responsive styles ---------- */
// // // const globalStyles = `
// // // /* Base Layout */
// // // * { box-sizing: border-box; }
// // // html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

// // // .attendance-section {
// // //   padding: 2rem 2.5rem 3rem;
// // //   max-width: 1400px;
// // //   margin: 0 auto;
// // //   width: 100%;
// // //   background: white;
// // //   font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
// // //   min-height: calc(100vh - 80px);
// // // }

// // // /* Welcome Section */
// // // .welcome-section { 
// // //   margin-top: 4rem; 
// // //   margin-bottom: 2.5rem; 
// // //   animation: fadeInUp 0.6s ease-out; 
// // //   text-align: center; 
// // // }
// // // @keyframes fadeInUp { 
// // //   from {opacity:0; transform:translateY(20px);} 
// // //   to {opacity:1; transform:translateY(0);} 
// // // }
// // // .welcome-title {
// // //   margin: 0 0 8px; 
// // //   font-size: 2.25rem; 
// // //   font-weight: 700; 
// // //   letter-spacing: -0.025em; 
// // //   color: #102a43;
// // //   background: linear-gradient(135deg, #102a43, #3b82f6);
// // //   background-clip: text; 
// // //   -webkit-background-clip: text; 
// // //   -webkit-text-fill-color: transparent;
// // // }
// // // .welcome-subtitle { 
// // //   margin: 0; 
// // //   color: #627d98; 
// // //   font-size: 1rem; 
// // //   font-weight: 400; 
// // //   line-height: 1.6; 
// // // }

// // // /* Card Container with Spacing */
// // // .cards-container {
// // //   display: flex;
// // //   flex-direction: column;
// // //   gap: 1.5rem;
// // //   margin-bottom: 2rem;
// // // }

// // // /* Card */
// // // .card { 
// // //   background: white; 
// // //   border-radius: 12px; 
// // //   padding: 1.5rem; 
// // //   box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
// // //   border: 1px solid #e1e8f7; 
// // //   transition: all 0.3s ease; 
// // //   position: relative; 
// // //   overflow: hidden; 
// // // }
// // // .card:hover { 
// // //   transform: translateY(-3px); 
// // //   box-shadow: 0 6px 16px rgba(0,0,0,0.12); 
// // //   border-color: #3b82f6; 
// // // }
// // // .card::before {
// // //   content: ''; 
// // //   position: absolute; 
// // //   top: 0; 
// // //   left: 0; 
// // //   right: 0; 
// // //   height: 5px;
// // //   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); 
// // //   background-size: 200% 100%;
// // //   transform: scaleX(0); 
// // //   transform-origin: left; 
// // //   transition: transform 0.3s ease; 
// // //   animation: gradient 3s ease infinite;
// // // }
// // // .card:hover::before { 
// // //   transform: scaleX(1); 
// // // }
// // // @keyframes gradient { 
// // //   0%{background-position:0% 50%} 
// // //   50%{background-position:100% 50%} 
// // //   100%{background-position:0% 50%} 
// // // }
// // // @keyframes fadeInCard {
// // //   from {
// // //     opacity: 0;
// // //     transform: translateY(30px);
// // //   }
// // //   to {
// // //     opacity: 1;
// // //     transform: translateY(0);
// // //   }
// // // }

// // // /* Section Title */
// // // .section-title { 
// // //   margin: 0 0 1.5rem; 
// // //   font-size: 1.5rem; 
// // //   font-weight: 700; 
// // //   color: #343a40; 
// // //   border-bottom: 2px solid #e9ecef; 
// // //   padding-bottom: 0.75rem; 
// // //   position: relative; 
// // //   display: flex; 
// // //   align-items: center; 
// // //   gap: 0.5rem; 
// // // }
// // // .section-title::after { 
// // //   content: ''; 
// // //   position: absolute; 
// // //   bottom: -2px; 
// // //   left: 0; 
// // //   width: 60px; 
// // //   height: 2px; 
// // //   background: linear-gradient(90deg, #4263eb, #3b5bdb); 
// // // }

// // // /* Buttons */
// // // .attendance-btn {
// // //   padding: 12px 20px;
// // //   border: none;
// // //   border-radius: 8px;
// // //   font-size: 1rem;
// // //   cursor: pointer;
// // //   display: inline-flex;
// // //   align-items: center;
// // //   gap: 8px;
// // //   transition: all 0.3s ease;
// // //   font-weight: 600;
// // // }

// // // .attendance-btn.primary {
// // //   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
// // //   color: white;
// // //   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
// // // }

// // // .attendance-btn.primary:hover {
// // //   background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
// // //   box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
// // //   transform: translateY(-2px);
// // // }

// // // .attendance-btn.secondary {
// // //   background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
// // //   color: #1e293b;
// // //   box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
// // // }

// // // .attendance-btn.secondary:hover {
// // //   background: linear-gradient(135deg, #cbd5e1, #94a3b8);
// // //   box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
// // //   transform: translateY(-2px);
// // // }

// // // /* Add Student Button */
// // // .add-student-btn {
// // //   position: fixed;
// // //   top: 70px;
// // //   right: 24px;
// // //   z-index: 1000;
// // //   padding: 12px 20px;
// // //   border: none;
// // //   border-radius: 8px;
// // //   font-size: 1rem;
// // //   cursor: pointer;
// // //   display: inline-flex;
// // //   align-items: center;
// // //   gap: 8px;
// // //   transition: all 0.3s ease;
// // //   background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
// // //   color: white;
// // //   box-shadow: 0 4px 12px rgba(0,0,0,0.1);
// // //   font-weight: 600;
// // // }
// // // .add-student-btn:hover { 
// // //   background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); 
// // //   box-shadow: 0 6px 20px rgba(0,0,0,0.2); 
// // //   transform: translateY(-2px); 
// // // }

// // // /* Sort controls row layout */
// // // .controls-row {
// // //   display: flex;
// // //   align-items: center;
// // //   justify-content: space-between;
// // //   gap: 1rem;
// // //   margin-bottom: 1.5rem;
// // // }

// // // .left-controls {
// // //   display: flex;
// // //   align-items: center;
// // //   gap: 0.5rem;
// // // }

// // // .right-controls {
// // //   display: flex;
// // //   align-items: center;
// // //   justify-content: flex-end;
// // // }

// // // .left-controls select {
// // //   border: 1px solid #e1e8f7;
// // //   border-radius: 8px;
// // //   padding: 8px 12px;
// // //   background: white;
// // //   color: #475569;
// // //   font-size: 0.95rem;
// // // }

// // // /* Tables */
// // // .attendance-table {
// // //   background: white;
// // //   border-radius: 12px;
// // //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
// // //   transition: all 0.3s ease;
// // //   border: 1px solid #e1e8f7;
// // // }

// // // .attendance-table table {
// // //   width: 100%;
// // //   border-collapse: collapse;
// // // }

// // // .attendance-table th,
// // // .attendance-table td {
// // //   padding: 1rem;
// // //   text-align: left;
// // //   font-size: 0.95rem;
// // //   color: #475569;
// // // }

// // // .attendance-table th {
// // //   background: #f8fafc;
// // //   font-weight: 600;
// // //   text-transform: uppercase;
// // //   font-size: 0.8rem;
// // //   color: #6c757d;
// // //   letter-spacing: 0.5px;
// // // }

// // // .attendance-table td {
// // //   border-bottom: 1px solid #e9ecef;
// // // }

// // // .attendance-table tr:last-child td {
// // //   border-bottom: none;
// // // }

// // // /* Remove hover effects for table rows and inner elements */
// // // .attendance-table tr {
// // //   transition: none;
// // // }

// // // .attendance-table tr:hover {
// // //   background-color: transparent;
// // //   transform: none;
// // // }

// // // .attendance-table:hover {
// // //   transform: none;
// // //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
// // //   border-color: #e1e8f7;
// // // }

// // // /* Status Pill */
// // // .attendance-status {
// // //   padding: 8px 14px;
// // //   border-radius: 999px;
// // //   font-size: 0.8rem;
// // //   font-weight: 700;
// // //   letter-spacing: 0.05em;
// // //   text-transform: uppercase;
// // //   position: relative;
// // //   overflow: hidden;
// // //   transition: all 0.3s ease;
// // //   display: inline-flex;
// // //   align-items: center;
// // //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
// // //   background: linear-gradient(135deg, #fef3c7, #fcd34d);
// // //   color: #d97706;
// // //   border: 2px solid #f4b81d;
// // // }

// // // .attendance-status:hover {
// // //   transform: scale(1.08);
// // //   box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
// // // }

// // // /* Chart Container */
// // // .chart-container {
// // //   background: white;
// // //   border-radius: 12px;
// // //   padding: 1.5rem;
// // //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
// // //   border: 1px solid #e1e8f7;
// // //   transition: all 0.3s ease;
// // //   position: relative;
// // //   overflow: hidden;
// // // }
// // // .chart-container:hover {
// // //   transform: translateY(-3px);
// // //   box-shadow: 0 6px 16px rgba(0,0,0,0.12);
// // //   border-color: #3b82f6;
// // // }
// // // .chart-container::before {
// // //   content: '';
// // //   position: absolute;
// // //   top: 0;
// // //   left: 0;
// // //   right: 0;
// // //   height: 5px;
// // //   background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
// // //   background-size: 200% 100%;
// // //   transform: scaleX(0);
// // //   transform-origin: left;
// // //   transition: transform 0.3s ease;
// // //   animation: gradient 3s ease infinite;
// // // }
// // // .chart-container:hover::before {
// // //   transform: scaleX(1);
// // // }

// // // /* Loading State */
// // // .attendance-loading {
// // //   padding: 3rem 2rem;
// // //   text-align: center;
// // //   color: #627d98;
// // //   font-size: 1rem;
// // //   font-weight: 500;
// // //   display: flex;
// // //   flex-direction: column;
// // //   align-items: center;
// // //   gap: 1rem;
// // // }

// // // .loading-spinner {
// // //   width: 50px;
// // //   height: 50px;
// // //   border: 4px solid #e1e8f7;
// // //   border-top: 4px solid #3b82f6;
// // //   border-radius: 50%;
// // //   animation: spin 1s linear infinite;
// // // }

// // // @keyframes spin {
// // //   0% { transform: rotate(0deg); }
// // //   100% { transform: rotate(360deg); }
// // // }

// // // /* Error State */
// // // .attendance-error {
// // //   color: #dc2626;
// // //   padding: 2rem;
// // //   font-weight: 600;
// // //   background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
// // //   border-radius: 20px;
// // //   border: 2px solid #fca5a5;
// // //   text-align: center;
// // //   box-shadow: 0 8px 24px rgba(220, 38, 38, 0.15);
// // //   display: flex;
// // //   flex-direction: column;
// // //   align-items: center;
// // //   gap: 1rem;
// // //   animation: shake 0.5s ease-out;
// // //   margin-bottom: 2rem;
// // // }

// // // @keyframes shake {
// // //   0%, 100% { transform: translateX(0); }
// // //   25% { transform: translateX(-10px); }
// // //   75% { transform: translateX(10px); }
// // // }

// // // /* Empty State */
// // // .attendance-empty {
// // //   background: white;
// // //   border-radius: 20px;
// // //   padding: 3rem 2rem;
// // //   text-align: center;
// // //   border: 2px dashed #cbd5e1;
// // //   color: #627d98;
// // //   font-size: 1rem;
// // //   font-weight: 500;
// // //   display: flex;
// // //   flex-direction: column;
// // //   align-items: center;
// // //   gap: 1rem;
// // // }

// // // .empty-icon {
// // //   color: #3b82f6;
// // // }

// // // /* Card Entrance Animations */
// // // .card {
// // //   animation: fadeInCard 0.6s ease-out backwards;
// // // }

// // // .card:nth-child(1) { animation-delay: 0.1s; }
// // // .card:nth-child(2) { animation-delay: 0.2s; }
// // // .card:nth-child(3) { animation-delay: 0.3s; }

// // // /* Focus Styles for Accessibility */
// // // .attendance-table:focus-visible, .attendance-btn:focus-visible {
// // //   outline: 3px solid #3b82f6;
// // //   outline-offset: 3px;
// // // }

// // // /* Smooth Scroll Behavior */
// // // @media (prefers-reduced-motion: no-preference) {
// // //   html {
// // //     scroll-behavior: smooth;
// // //   }
// // // }

// // // /* FIX: let the table scroll on small screens */
// // // .table-wrap{
// // //   overflow-x: auto;
// // //   -webkit-overflow-scrolling: touch;
// // //   position: relative;
// // // }

// // // /* keep columns readable on narrow phones */
// // // @media (max-width: 414px){
// // //   .attendance-table table{ min-width: 600px; }
// // // }
// // // @media (max-width: 360px){
// // //   .attendance-table table{ min-width: 560px; }
// // // }

// // // /* === Sticky first column (keeps student name visible while scrolling) === */
// // // .sticky-col{
// // //   position: sticky;
// // //   left: 0;
// // //   background: #ffffff;
// // //   z-index: 2;
// // //   box-shadow: 2px 0 0 #f1f5f9;
// // // }

// // // /* tighter table text on phones */
// // // @media (max-width: 480px){
// // //   .attendance-table th,
// // //   .attendance-table td{
// // //     padding: 0.6rem;
// // //     font-size: 0.85rem;
// // //   }
// // //   .attendance-table th{ font-size: 0.75rem; }
// // //   .attendance-table td{ white-space: nowrap; }
// // //   .sticky-col{ white-space: normal; min-width: 140px; }
// // // }

// // // /* === Scroll hint (fades at left/right edges to show table can scroll) === */
// // // .table-wrap::before,
// // // .table-wrap::after{
// // //   content:"";
// // //   position:absolute;
// // //   top:0; bottom:0;
// // //   width:18px;
// // //   pointer-events:none;
// // // }
// // // .table-wrap::before{
// // //   left:0;
// // //   background: linear-gradient(90deg, #fff, rgba(255,255,255,0));
// // // }
// // // .table-wrap::after{
// // //   right:0;
// // //   background: linear-gradient(270deg, #fff, rgba(255,255,255,0));
// // // }

// // // /* Responsive Design */
// // // @media (max-width: 768px) {
// // //   .attendance-section {
// // //     padding: 1.5rem;
// // //   }
  
// // //   .welcome-section {
// // //     flex-direction: column;
// // //     align-items: center;
// // //     gap: 1rem;
// // //     margin-top: 4rem;
// // //   }
  
// // //   .welcome-title {
// // //     font-size: 1.875rem;
// // //   }
  
// // //   .welcome-subtitle {
// // //     font-size: 0.95rem;
// // //   }
  
// // //   .cards-container {
// // //     gap: 1rem;
// // //   }
  
// // //   .card {
// // //     padding: 1rem;
// // //   }
  
// // //   .attendance-table th,
// // //   .attendance-table td {
// // //     padding: 0.75rem;
// // //     font-size: 0.9rem;
// // //   }
  
// // //   .controls-row {
// // //     flex-direction: column;
// // //     align-items: stretch;
// // //     gap: 0.75rem;
// // //   }
  
// // //   .right-controls {
// // //     justify-content: flex-end;
// // //   }
  
// // //   .add-student-btn {
// // //     position: relative;
// // //     top: auto;
// // //     right: auto;
// // //     margin-bottom: 1rem;
// // //     width: 100%;
// // //     justify-content: center;
// // //   }
// // // }

// // // @media (max-width: 480px) {
// // //   .attendance-section {
// // //     padding: 1rem;
// // //   }
  
// // //   .welcome-section {
// // //     margin-top: 4rem;
// // //   }
  
// // //   .welcome-title {
// // //     font-size: 1.625rem;
// // //   }
  
// // //   .welcome-subtitle {
// // //     font-size: 0.9rem;
// // //   }
  
// // //   .cards-container {
// // //     gap: 0.75rem;
// // //   }
  
// // //   .attendance-btn {
// // //     padding: 8px 16px;
// // //     font-size: 0.9rem;
// // //   }
  
// // //   .section-title {
// // //     font-size: 1.1rem;
// // //   }
  
// // //   .attendance-table th,
// // //   .attendance-table td {
// // //     font-size: 0.85rem;
// // //   }
  
// // //   .attendance-status {
// // //     padding: 6px 12px;
// // //     font-size: 0.75rem;
// // //   }
// // // }

// // // /* Scrollbar Styling */
// // // .attendance-section::-webkit-scrollbar {
// // //   width: 10px;
// // // }

// // // .attendance-section::-webkit-scrollbar-track {
// // //   background: #f1f5f9;
// // //   border-radius: 10px;
// // // }

// // // .attendance-section::-webkit-scrollbar-thumb {
// // //   background: linear-gradient(135deg, #3b82f6, #2563eb);
// // //   border-radius: 10px;
// // //   transition: background 0.3s ease;
// // // }

// // // .attendance-section::-webkit-scrollbar-thumb:hover {
// // //   background: linear-gradient(135deg, #2563eb, #1e40af);
// // // }

// // // /* Print Styles */
// // // @media print {
// // //   .add-student-btn {
// // //     display: none;
// // //   }
  
// // //   .card {
// // //     box-shadow: none;
// // //     border: 1px solid #e5e7eb;
// // //     break-inside: avoid;
// // //   }
  
// // //   .card::before {
// // //     display: none;
// // //   }
// // // }
// // // `;

// // // /* --------------------------- component --------------------------- */
// // // export default function Attendance() {
// // //   const [attendanceTrend, setAttendanceTrend] = useState([]);
// // //   const [allAttendance, setAllAttendance] = useState([]);
// // //   const [lowAttendance, setLowAttendance] = useState([]);
// // //   const [studentsMeta, setStudentsMeta] = useState([]);

// // //   const [loading, setLoading] = useState(true);
// // //   const [sortOrder, setSortOrder] = useState("high");   // high = desc; low = asc
// // //   const [sortBy, setSortBy] = useState("attendance");   // attendance | cgpa | risk | rollno
// // //   const [error, setError] = useState("");
// // //   const [chartHeight, setChartHeight] = useState(300);  // adaptive chart height

// // //   const navigate = useNavigate();

// // //   // inject styles
// // //   useEffect(() => {
// // //     const el = document.createElement("style");
// // //     el.innerHTML = globalStyles;
// // //     document.head.appendChild(el);
// // //     return () => document.head.removeChild(el);
// // //   }, []);

// // //   // responsive chart height
// // //   useEffect(() => {
// // //     const compute = () => {
// // //       const w = window.innerWidth;
// // //       if (w < 380) setChartHeight(200);
// // //       else if (w < 480) setChartHeight(220);
// // //       else if (w < 640) setChartHeight(240);
// // //       else if (w < 768) setChartHeight(260);
// // //       else setChartHeight(300);
// // //     };
// // //     compute();
// // //     window.addEventListener("resize", compute);
// // //     return () => window.removeEventListener("resize", compute);
// // //   }, []);

// // //   // data fetch
// // //   useEffect(() => {
// // //     const unsub = onAuthStateChanged(auth, async (user) => {
// // //       if (!user) {
// // //         setError("Please sign in to view attendance.");
// // //         setLoading(false);
// // //         return;
// // //       }
// // //       try {
// // //         setLoading(true);
// // //         setError("");

// // //         const token = await user.getIdToken();
// // //         const headers = { Authorization: `Bearer ${token}` };
// // //         const teacherId = localStorage.getItem("teacherId") || user.uid;

// // //         const [trendRes, lowRes, allRes, studentsRes] = await Promise.all([
// // //           api.get("/attendance", { headers, params: { teacherId } }),
// // //           api.get("/attendance-summary", { headers, params: { teacherId } }),
// // //           api.get("/attendance-all", { headers, params: { teacherId } }),
// // //           api.get("/students", { headers, params: { teacherId } }),
// // //         ]);

// // //         setAttendanceTrend(trendRes.data?.attendance_trend ?? []);
// // //         setLowAttendance(lowRes.data?.students ?? []);
// // //         setAllAttendance(allRes.data?.students ?? []);
// // //         setStudentsMeta(studentsRes.data?.students ?? []);
// // //       } catch (err) {
// // //         console.error("Error fetching attendance data:", err);
// // //         setError(
// // //           err?.response?.data?.detail || "Unable to load attendance. Please try again."
// // //         );
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     });
// // //     return () => unsub();
// // //   }, []);

// // //   const toggleSort = () => setSortOrder((p) => (p === "high" ? "low" : "high"));
  
// // //   useEffect(() => {
// // //     const prevHtml = document.documentElement.style.overflowX;
// // //     const prevBody = document.body.style.overflowX;
// // //     document.documentElement.style.overflowX = 'auto';
// // //     document.body.style.overflowX = 'auto';
// // //     return () => {
// // //       document.documentElement.style.overflowX = prevHtml;
// // //       document.body.style.overflowX = prevBody;
// // //     };
// // //   }, []);

// // //   // helpers
// // //   const metaByName = new Map(studentsMeta.map((s) => [String(s?.name ?? "").trim(), s]));
// // //   const riskRank = (risk) => {
// // //     const r = String(risk || "").toLowerCase();
// // //     if (r === "high") return 3;
// // //     if (r === "medium") return 2;
// // //     if (r === "low") return 1;
// // //     return 0;
// // //   };
// // //   const rollFromUserId = (uid) => {
// // //     const m = String(uid || "").match(/(\d+)/);
// // //     return m ? parseInt(m[1], 10) : 0;
// // //   };

// // //   const metricValue = (name, fallbackAttendance) => {
// // //     const meta = metaByName.get(String(name || "").trim());
// // //     switch (sortBy) {
// // //       case "attendance":
// // //         return typeof fallbackAttendance === "number"
// // //           ? fallbackAttendance
// // //           : typeof meta?.attendance === "number"
// // //           ? meta.attendance
// // //           : 0;
// // //       case "cgpa":
// // //         return typeof meta?.cgpa === "number" ? meta.cgpa : 0;
// // //       case "risk":
// // //         return riskRank(meta?.risk_level);
// // //       case "rollno":
// // //         return rollFromUserId(meta?.userId);
// // //       default:
// // //         return 0;
// // //     }
// // //   };

// // //   const dirCmp = (a, b) => {
// // //     const dir = sortOrder === "high" ? -1 : 1; // high => desc
// // //     return a === b ? 0 : a > b ? dir : -dir;
// // //   };

// // //   // sorted datasets
// // //   const sortedTrend = [...attendanceTrend].sort((a, b) =>
// // //     dirCmp(
// // //       metricValue(a?.student, a?.attendance),
// // //       metricValue(b?.student, b?.attendance)
// // //     )
// // //   );

// // //   const joinedAll = allAttendance.map((row) => {
// // //     const meta = metaByName.get(String(row?.name ?? "").trim()) || {};
// // //     return {
// // //       name: row?.name ?? meta?.name ?? "-",
// // //       attendance:
// // //         typeof row?.attendance === "number" ? row.attendance : meta?.attendance ?? 0,
// // //       cgpa: meta?.cgpa ?? 0,
// // //       risk_level: meta?.risk_level ?? "",
// // //       userId: meta?.userId ?? "",
// // //     };
// // //   });
// // //   const sortedAll = [...joinedAll].sort((a, b) =>
// // //     dirCmp(metricValue(a?.name, a?.attendance), metricValue(b?.name, b?.attendance))
// // //   );

// // //   const joinedLow = lowAttendance.map((row) => {
// // //     const meta = metaByName.get(String(row?.name ?? "").trim()) || {};
// // //     return {
// // //       name: row?.name ?? meta?.name ?? "-",
// // //       attendance:
// // //         typeof row?.attendance === "number" ? row.attendance : meta?.attendance ?? 0,
// // //       cgpa: meta?.cgpa ?? 0,
// // //       risk_level: meta?.risk_level ?? "",
// // //       userId: meta?.userId ?? "",
// // //     };
// // //   });
// // //   const sortedLow = [...joinedLow].sort((a, b) =>
// // //     dirCmp(metricValue(a?.name, a?.attendance), metricValue(b?.name, b?.attendance))
// // //   );

// // //   if (loading) {
// // //     return (
// // //       <div className="attendance-loading">
// // //         <div className="loading-spinner" />
// // //         <p>Loading attendance analysis...</p>
// // //       </div>
// // //     );
// // //   }

// // //   return (
// // //     <>
// // //       <Navbar />

// // //       <button
// // //         className="add-student-btn"
// // //         onClick={() => navigate("/signup")}
// // //       >
// // //         <FaUserPlus /> Add Student
// // //       </button>

// // //       <div className="attendance-section">
// // //         <div className="welcome-section">
// // //           <h1 className="welcome-title">Attendance Insights</h1>
// // //           <p className="welcome-subtitle">
// // //             Monitor student attendance trends and identify those below threshold.
// // //           </p>
// // //         </div>

// // //         {error && (
// // //           <div className="attendance-error">
// // //             <AlertCircle size={24} />
// // //             <p>{error}</p>
// // //           </div>
// // //         )}

// // //         {/* Sort controls row */}
// // //         <div className="controls-row">
// // //           <div className="left-controls">
// // //             <label className="mr-2 text-sm font-semibold text-slate-600">Sort by</label>
// // //             <select
// // //               value={sortBy}
// // //               onChange={(e) => setSortBy(e.target.value)}
// // //             >
// // //               <option value="attendance">Attendance</option>
// // //               <option value="cgpa">CGPA</option>
// // //               <option value="risk">Risk</option>
// // //               <option value="rollno">Roll No</option>
// // //             </select>
// // //           </div>

// // //           <div className="right-controls">
// // //             <button className="attendance-btn secondary" onClick={toggleSort}>
// // //               Sort Direction{" "}
// // //               {sortOrder === "high" ? (
// // //                 <FaSortAmountDown size={14} />
// // //               ) : (
// // //                 <FaSortAmountUp size={14} />
// // //               )}
// // //             </button>
// // //           </div>
// // //         </div>

// // //         {/* Cards Container with proper spacing */}
// // //         <div className="cards-container">
// // //           {/* Trend */}
// // //           <div className="card">
// // //             <h4 className="section-title">
// // //               <FileBarChart size={20} className="empty-icon" />
// // //               Trend Overview (per student)
// // //             </h4>
// // //             {sortedTrend.length > 0 ? (
// // //               <ResponsiveContainer width="100%" height={chartHeight}>
// // //                 <LineChart data={sortedTrend}>
// // //                   <CartesianGrid strokeDasharray="3 3" stroke="#e1e8f7" />
// // //                   <XAxis dataKey="student" stroke="#6c757d" fontSize={12} />
// // //                   <YAxis domain={[0, 100]} stroke="#6c757d" fontSize={12} />
// // //                   <Tooltip
// // //                     contentStyle={{
// // //                       background: "#ffffff",
// // //                       border: "1px solid #e1e8f7",
// // //                       borderRadius: "8px",
// // //                       boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
// // //                     }}
// // //                   />
// // //                   <Line
// // //                     type="monotone"
// // //                     dataKey="attendance"
// // //                     stroke="#3b82f6"
// // //                     strokeWidth={2}
// // //                     dot={{ fill: "#3b82f6", r: 3.5 }}
// // //                   />
// // //                 </LineChart>
// // //               </ResponsiveContainer>
// // //             ) : (
// // //               <div className="attendance-empty">
// // //                 <FileBarChart size={48} className="empty-icon" />
// // //                 <p>No trend data available.</p>
// // //               </div>
// // //             )}
// // //           </div>

// // //           {/* All Students */}
// // //           <div className="card">
// // //             <h4 className="section-title">All Students Attendance</h4>
// // //             {sortedAll.length > 0 ? (
// // //               <div className="table-wrap">
// // //                 <div className="attendance-table">
// // //                   <table>
// // //                     <thead>
// // //                       <tr>
// // //                         <th className="sticky-col">Student Name</th>
// // //                         <th>Attendance %</th>
// // //                         <th>CGPA</th>
// // //                         <th>Risk</th>
// // //                         <th>Roll No</th>
// // //                       </tr>
// // //                     </thead>
// // //                     <tbody>
// // //                       {sortedAll.map((s, i) => (
// // //                         <tr key={i}>
// // //                           <td className="sticky-col">{s?.name ?? "-"}</td>
// // //                           <td>
// // //                             {typeof s?.attendance === "number" ? `${s.attendance}%` : "-"}
// // //                           </td>
// // //                           <td>{typeof s?.cgpa === "number" ? s.cgpa.toFixed(2) : "-"}</td>
// // //                           <td>{s?.risk_level || "-"}</td>
// // //                           <td>{s?.userId || "-"}</td>
// // //                         </tr>
// // //                       ))}
// // //                     </tbody>
// // //                   </table>
// // //                 </div>
// // //               </div>
// // //             ) : (
// // //               <div className="attendance-empty">
// // //                 <FileBarChart size={48} className="empty-icon" />
// // //                 <p>No students found.</p>
// // //               </div>
// // //             )}
// // //           </div>

// // //           {/* Low Attendance */}
// // //           <div className="card">
// // //             <h4 className="section-title">
// // //               <AlertCircle size={20} className="empty-icon" />
// // //               Students Below 60% Attendance
// // //             </h4>
// // //             {sortedLow.length > 0 ? (
// // //               <div className="table-wrap">
// // //                 <div className="attendance-table">
// // //                   <table>
// // //                     <thead>
// // //                       <tr>
// // //                         <th className="sticky-col">Student Name</th>
// // //                         <th>Attendance %</th>
// // //                         <th>Status</th>
// // //                       </tr>
// // //                     </thead>
// // //                     <tbody>
// // //                       {sortedLow.map((s, i) => (
// // //                         <tr key={i}>
// // //                           <td className="sticky-col">{s?.name ?? "-"}</td>
// // //                           <td>
// // //                             {typeof s?.attendance === "number" ? `${s.attendance}%` : "-"}
// // //                           </td>
// // //                           <td>
// // //                             <span className="attendance-status">Below Threshold</span>
// // //                           </td>
// // //                         </tr>
// // //                       ))}
// // //                     </tbody>
// // //                   </table>
// // //                 </div>
// // //               </div>
// // //             ) : (
// // //               <div className="attendance-empty">
// // //                 <CheckCircle2 size={48} className="empty-icon" />
// // //                 <p>🎉 No students under the 60% threshold!</p>
// // //               </div>
// // //             )}
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </>
// // //   );
// // // }





// another code with css and card present all the details
import { useEffect, useState } from "react";
import Navbar from "../../../student/components/Navbar";
import { useNavigate } from "react-router-dom";
import { FileBarChart, AlertCircle, CheckCircle2 } from "lucide-react";
import { api } from "../../lib/api";
import { auth } from "../../../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FaSortAmountDown, FaSortAmountUp, FaUserPlus } from "react-icons/fa";

/* ---------- responsive styles ---------- */
 /* ---------- responsive styles ---------- */
const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.attendance-section {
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
.attendance-btn {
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

.attendance-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.attendance-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.attendance-btn.secondary {
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  color: #1e293b;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.attendance-btn.secondary:hover {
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

/* Sort controls row layout */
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

.left-controls select {
  border: 1px solid #e1e8f7;
  border-radius: 8px;
  padding: 8px 12px;
  background: white;
  color: #475569;
  font-size: 0.95rem;
}

/* Tables */
.attendance-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 1px solid #e1e8f7;
}

.attendance-table table {
  width: 100%;
  border-collapse: collapse;
}

.attendance-table th,
.attendance-table td {
  padding: 1rem;
  text-align: left;
  font-size: 0.95rem;
  color: #475569;
}

.attendance-table th {
  background: #f8fafc;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.8rem;
  color: #6c757d;
  letter-spacing: 0.5px;
}

.attendance-table td {
  border-bottom: 1px solid #e9ecef;
}

.attendance-table tr:last-child td {
  border-bottom: none;
}

/* Remove hover effects for table rows and inner elements */
.attendance-table tr {
  transition: none;
}

.attendance-table tr:hover {
  background-color: transparent;
  transform: none;
}

.attendance-table:hover {
  transform: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #e1e8f7;
}

/* Status Pill */
.attendance-status {
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  background: linear-gradient(135deg, #fef3c7, #fcd34d);
  color: #d97706;
  border: 2px solid #f4b81d;
}

.attendance-status:hover {
  transform: scale(1.08);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

/* Chart Container */
.chart-container {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}
.chart-container:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.12);
  border-color: #3b82f6;
}
.chart-container::before {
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
.chart-container:hover::before {
  transform: scaleX(1);
}

/* Loading State */
.attendance-loading {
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
.attendance-error {
  color: #dc2626;
  padding: 2rem;
  font-weight: 600;
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-radius: 20px;
  border: 2px solid #fca5a5;
  text-align: center;
  box-shadow: 0 8px 24px rgba(220, 38, 38, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  animation: shake 0.5s ease-out;
  margin-bottom: 2rem;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

/* Empty State */
.attendance-empty {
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
.card:nth-child(2) { animation-delay: 0.2s; }
.card:nth-child(3) { animation-delay: 0.3s; }

/* Focus Styles for Accessibility */
.attendance-table:focus-visible, .attendance-btn:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Smooth Scroll Behavior */
@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

/* FIX: let the table scroll on small screens */
.table-wrap{
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  position: relative;
}

/* keep columns readable on narrow phones */
@media (max-width: 414px){
  .attendance-table table{ min-width: 600px; }
}
@media (max-width: 360px){
  .attendance-table table{ min-width: 560px; }
}

/* === Sticky first column (keeps student name visible while scrolling) === */
.sticky-col{
  position: sticky;
  left: 0;
  background: #ffffff;
  z-index: 2;
  box-shadow: 2px 0 0 #f1f5f9;
}

/* tighter table text on phones */
@media (max-width: 480px){
  .attendance-table th,
  .attendance-table td{
    padding: 0.6rem;
    font-size: 0.85rem;
  }
  .attendance-table th{ font-size: 0.75rem; }
  .attendance-table td{ white-space: nowrap; }
  .sticky-col{ white-space: normal; min-width: 140px; }
}

/* === Scroll hint (fades at left/right edges to show table can scroll) === */
.table-wrap::before,
.table-wrap::after{
  content:"";
  position:absolute;
  top:0; bottom:0;
  width:18px;
  pointer-events:none;
}
.table-wrap::before{
  left:0;
  background: linear-gradient(90deg, #fff, rgba(255,255,255,0));
}
.table-wrap::after{
  right:0;
  background: linear-gradient(270deg, #fff, rgba(255,255,255,0));
}

/* Responsive Design */
@media (max-width: 768px) {
  .attendance-section {
    padding: 1.5rem;
  }
  
  .welcome-section {
    flex-direction: column;
    align-items: center;
    gap: 1rem;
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
  
  .attendance-table th,
  .attendance-table td {
    padding: 0.75rem;
    font-size: 0.9rem;
  }
  
  .controls-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }
  
  .right-controls {
    justify-content: flex-end;
  }
  
  .add-student-btn {
    position: relative;
    top: auto;
    right: auto;
    margin-bottom: 1rem;
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .attendance-section {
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
  
  .attendance-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .attendance-table th,
  .attendance-table td {
    font-size: 0.85rem;
  }
  
  .attendance-status {
    padding: 6px 12px;
    font-size: 0.75rem;
  }
}

/* Scrollbar Styling */
.attendance-section::-webkit-scrollbar {
  width: 10px;
}

.attendance-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.attendance-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.attendance-section::-webkit-scrollbar-thumb:hover {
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

/* --------------------------- component --------------------------- */
export default function Attendance() {
  const [attendanceTrend, setAttendanceTrend] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [lowAttendance, setLowAttendance] = useState([]);
  const [studentsMeta, setStudentsMeta] = useState([]);

  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("high");   // high = desc; low = asc
  const [sortBy, setSortBy] = useState("attendance");   // attendance | cgpa | risk | rollno
  const [error, setError] = useState("");
  const [chartHeight, setChartHeight] = useState(300);  // adaptive chart height

  const navigate = useNavigate();

  // Define colors for different metrics
  const metricColors = {
    attendance: '#3b82f6',
    cgpa: '#10b981',
    risk: '#f59e0b',
    rollno: '#8b5cf6'
  };

  // Define risk level colors
  const riskColors = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981'
  };

  // inject styles
  useEffect(() => {
    const el = document.createElement("style");
    el.innerHTML = globalStyles;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // responsive chart height
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 380) setChartHeight(200);
      else if (w < 480) setChartHeight(220);
      else if (w < 640) setChartHeight(240);
      else if (w < 768) setChartHeight(260);
      else setChartHeight(300);
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  // data fetch
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please sign in to view attendance.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");

        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };
        const teacherId = localStorage.getItem("teacherId") || user.uid;

        const [trendRes, lowRes, allRes, studentsRes] = await Promise.all([
          api.get("/attendance", { headers, params: { teacherId } }),
          api.get("/attendance-summary", { headers, params: { teacherId } }),
          api.get("/attendance-all", { headers, params: { teacherId } }),
          api.get("/students", { headers, params: { teacherId } }),
        ]);

        setAttendanceTrend(trendRes.data?.attendance_trend ?? []);
        setLowAttendance(lowRes.data?.students ?? []);
        setAllAttendance(allRes.data?.students ?? []);
        setStudentsMeta(studentsRes.data?.students ?? []);
      } catch (err) {
        console.error("Error fetching attendance data:", err);
        setError(
          err?.response?.data?.detail || "Unable to load attendance. Please try again."
        );
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const toggleSort = () => setSortOrder((p) => (p === "high" ? "low" : "high"));
  
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflowX;
    const prevBody = document.body.style.overflowX;
    document.documentElement.style.overflowX = 'auto';
    document.body.style.overflowX = 'auto';
    return () => {
      document.documentElement.style.overflowX = prevHtml;
      document.body.style.overflowX = prevBody;
    };
  }, []);

  // helpers
  const metaByName = new Map(studentsMeta.map((s) => [String(s?.name ?? "").trim(), s]));
  const riskRank = (risk) => {
    const r = String(risk || "").toLowerCase();
    if (r === "high") return 3;
    if (r === "medium") return 2;
    if (r === "low") return 1;
    return 0;
  };
  const rollFromUserId = (uid) => {
    const m = String(uid || "").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  };

  const metricValue = (name, fallbackAttendance) => {
    const meta = metaByName.get(String(name || "").trim());
    switch (sortBy) {
      case "attendance":
        return typeof fallbackAttendance === "number"
          ? fallbackAttendance
          : typeof meta?.attendance === "number"
          ? meta.attendance
          : 0;
      case "cgpa":
        return typeof meta?.cgpa === "number" ? meta.cgpa : 0;
      case "risk":
        return riskRank(meta?.risk_level);
      case "rollno":
        return rollFromUserId(meta?.userId);
      default:
        return 0;
    }
  };

  const dirCmp = (a, b) => {
    const dir = sortOrder === "high" ? -1 : 1; // high => desc
    return a === b ? 0 : a > b ? dir : -dir;
  };

  // Custom Tooltip Component that shows selected metric
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const studentName = label;
      const meta = metaByName.get(String(studentName ?? "").trim()) || {};
      
      // Get the actual value for the selected metric
      const getMetricValue = () => {
        switch (sortBy) {
          case "attendance":
            const trendData = attendanceTrend.find(t => t.student === studentName);
            return trendData?.attendance ?? meta?.attendance ?? 0;
          case "cgpa":
            return meta?.cgpa ?? 0;
          case "risk":
            return meta?.risk_level ?? "Unknown";
          case "rollno":
            return meta?.userId ?? "Unknown";
          default:
            return 0;
        }
      };

      const getMetricDisplayName = () => {
        switch (sortBy) {
          case "attendance": return "Attendance";
          case "cgpa": return "CGPA";
          case "risk": return "Risk Level";
          case "rollno": return "Roll No";
          default: return "Metric";
        }
      };

      const formatMetricValue = (value) => {
        switch (sortBy) {
          case "attendance": return `${value}%`;
          case "cgpa": return value.toFixed(2);
          case "risk": return value.charAt(0).toUpperCase() + value.slice(1);
          case "rollno": return value;
          default: return value;
        }
      };

      const metricValue = getMetricValue();
      const metricDisplayName = getMetricDisplayName();
      const formattedValue = formatMetricValue(metricValue);

      return (
        <div className="custom-tooltip">
          <p className="tooltip-title"><strong>{studentName}</strong></p>
          <p className="tooltip-metric" style={{ color: metricColors[sortBy] }}>
            <strong>{metricDisplayName}: </strong>
            {formattedValue}
          </p>
          <div className="tooltip-divider"></div>
          <p><strong>All Metrics:</strong></p>
          <p>📊 Attendance: {meta?.attendance ? `${meta.attendance}%` : 'N/A'}</p>
          <p>🎓 CGPA: {meta?.cgpa ? meta.cgpa.toFixed(2) : 'N/A'}</p>
          <p>📝 Average Score: {meta?.avg_score ? `${meta.avg_score}%` : 'N/A'}</p>
          <p 
            className="tooltip-risk" 
            style={{ 
              color: riskColors[meta?.risk_level] || '#666',
              fontWeight: 'bold'
            }}
          >
            ⚠️ Risk Level: {meta?.risk_level ? meta.risk_level.charAt(0).toUpperCase() + meta.risk_level.slice(1) : 'N/A'}
          </p>
          {meta?.userId && <p>🆔 Roll No: {meta.userId}</p>}
        </div>
      );
    }
    return null;
  };

  // Prepare chart data with the selected metric
  const getChartData = () => {
    return attendanceTrend.map(item => {
      const meta = metaByName.get(String(item?.student ?? "").trim()) || {};
      let metricValue;
      
      switch (sortBy) {
        case "attendance":
          metricValue = item?.attendance ?? 0;
          break;
        case "cgpa":
          metricValue = meta?.cgpa ?? 0;
          break;
        case "risk":
          metricValue = riskRank(meta?.risk_level);
          break;
        case "rollno":
          metricValue = rollFromUserId(meta?.userId);
          break;
        default:
          metricValue = item?.attendance ?? 0;
      }

      return {
        name: item?.student ?? "-",
        student: item?.student ?? "-",
        [sortBy]: metricValue,
        // Include all data for tooltip
        attendance: item?.attendance ?? meta?.attendance ?? 0,
        cgpa: meta?.cgpa ?? 0,
        risk_level: meta?.risk_level ?? "",
        userId: meta?.userId ?? "",
      };
    });
  };

  // sorted datasets
  const sortedTrend = [...attendanceTrend].sort((a, b) =>
    dirCmp(
      metricValue(a?.student, a?.attendance),
      metricValue(b?.student, b?.attendance)
    )
  );

  const joinedAll = allAttendance.map((row) => {
    const meta = metaByName.get(String(row?.name ?? "").trim()) || {};
    return {
      name: row?.name ?? meta?.name ?? "-",
      attendance:
        typeof row?.attendance === "number" ? row.attendance : meta?.attendance ?? 0,
      cgpa: meta?.cgpa ?? 0,
      risk_level: meta?.risk_level ?? "",
      userId: meta?.userId ?? "",
    };
  });
  const sortedAll = [...joinedAll].sort((a, b) =>
    dirCmp(metricValue(a?.name, a?.attendance), metricValue(b?.name, b?.attendance))
  );

  const joinedLow = lowAttendance.map((row) => {
    const meta = metaByName.get(String(row?.name ?? "").trim()) || {};
    return {
      name: row?.name ?? meta?.name ?? "-",
      attendance:
        typeof row?.attendance === "number" ? row.attendance : meta?.attendance ?? 0,
      cgpa: meta?.cgpa ?? 0,
      risk_level: meta?.risk_level ?? "",
      userId: meta?.userId ?? "",
    };
  });
  const sortedLow = [...joinedLow].sort((a, b) =>
    dirCmp(metricValue(a?.name, a?.attendance), metricValue(b?.name, b?.attendance))
  );

  const getMetricDisplayName = () => {
    switch (sortBy) {
      case "attendance": return "Attendance";
      case "cgpa": return "CGPA";
      case "risk": return "Risk Level";
      case "rollno": return "Roll No";
      default: return "Metric";
    }
  };

  if (loading) {
    return (
      <div className="attendance-loading">
        <div className="loading-spinner" />
        <p>Loading attendance analysis...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <button
        className="add-student-btn"
        onClick={() => navigate("/signup")}
      >
        <FaUserPlus /> Add Student
      </button>

      <div className="attendance-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Student Performance Dashboard</h1>
          <p className="welcome-subtitle">
            Monitor student performance across different metrics - attendance, CGPA, risk levels, and roll numbers.
          </p>
        </div>

        {error && (
          <div className="attendance-error">
            <AlertCircle size={24} />
            <p>{error}</p>
          </div>
        )}

        {/* Sort controls row */}
        <div className="controls-row">
          <div className="left-controls">
            <div className="metric-selector">
              <label className="selector-label">
                Sort by:
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="metric-select"
              >
                <option value="attendance">Attendance</option>
                <option value="cgpa">CGPA</option>
                <option value="risk">Risk Level</option>
                <option value="rollno">Roll No</option>
              </select>
            </div>
          </div>

          <div className="right-controls">
            <button className="attendance-btn secondary" onClick={toggleSort}>
              Sort Direction{" "}
              {sortOrder === "high" ? (
                <FaSortAmountDown size={14} />
              ) : (
                <FaSortAmountUp size={14} />
              )}
            </button>
          </div>
        </div>

        {/* Cards Container with proper spacing */}
        <div className="cards-container">
          {/* Trend */}
          <div className="card">
            <h4 className="section-title">
              <FileBarChart size={20} className="empty-icon" />
              {getMetricDisplayName()} Overview (per student)
            </h4>
            {getChartData().length > 0 ? (
              <ResponsiveContainer width="100%" height={chartHeight}>
                <LineChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e1e8f7" />
                  {/* <XAxis 
                    dataKey="name" 
                    stroke="#6c757d" 
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  /> */}
                  <XAxis 
  dataKey="name" 
  stroke="#6c757d" 
  fontSize={11}
  angle={0}           // Set to 0 for horizontal text
  textAnchor="middle" // Center the text
  height={60}         // Reduce height since text is horizontal now
  interval={0}        // Show all labels
/>
                  <YAxis 
                    stroke="#6c757d" 
                    fontSize={12}
                    label={{ 
                      value: getMetricDisplayName(), 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { textAnchor: 'middle' }
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey={sortBy}
                    stroke={metricColors[sortBy]}
                    strokeWidth={2}
                    dot={{ fill: metricColors[sortBy], r: 3.5 }}
                    name={getMetricDisplayName()}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="attendance-empty">
                <FileBarChart size={48} className="empty-icon" />
                <p>No trend data available.</p>
              </div>
            )}
          </div>

          {/* All Students */}
          <div className="card">
            <h4 className="section-title">All Students Performance</h4>
            {sortedAll.length > 0 ? (
              <div className="table-wrap">
                <div className="attendance-table">
                  <table>
                    <thead>
                      <tr>
                        <th className="sticky-col">Student Name</th>
                        <th>Attendance %</th>
                        <th>CGPA</th>
                        <th>Risk</th>
                        <th>Roll No</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedAll.map((s, i) => (
                        <tr key={i}>
                          <td className="sticky-col">{s?.name ?? "-"}</td>
                          <td>
                            {typeof s?.attendance === "number" ? `${s.attendance}%` : "-"}
                          </td>
                          <td>{typeof s?.cgpa === "number" ? s.cgpa.toFixed(2) : "-"}</td>
                          <td>
                            <span 
                              className="attendance-status"
                              style={{
                                background: riskColors[s?.risk_level] ? 
                                  `linear-gradient(135deg, ${riskColors[s?.risk_level]}20, ${riskColors[s?.risk_level]}40)` : '',
                                color: riskColors[s?.risk_level] || '#666',
                                borderColor: riskColors[s?.risk_level] || '#ccc'
                              }}
                            >
                              {s?.risk_level || "-"}
                            </span>
                          </td>
                          <td>{s?.userId || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="attendance-empty">
                <FileBarChart size={48} className="empty-icon" />
                <p>No students found.</p>
              </div>
            )}
          </div>

          {/* Low Attendance */}
          <div className="card">
            <h4 className="section-title">
              <AlertCircle size={20} className="empty-icon" />
              Students Below 60% Attendance
            </h4>
            {sortedLow.length > 0 ? (
              <div className="table-wrap">
                <div className="attendance-table">
                  <table>
                    <thead>
                      <tr>
                        <th className="sticky-col">Student Name</th>
                        <th>Attendance %</th>
                        <th>CGPA</th>
                        <th>Risk</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedLow.map((s, i) => (
                        <tr key={i}>
                          <td className="sticky-col">{s?.name ?? "-"}</td>
                          <td>
                            {typeof s?.attendance === "number" ? `${s.attendance}%` : "-"}
                          </td>
                          <td>{typeof s?.cgpa === "number" ? s.cgpa.toFixed(2) : "-"}</td>
                          <td>
                            <span 
                              className="attendance-status"
                              style={{
                                background: riskColors[s?.risk_level] ? 
                                  `linear-gradient(135deg, ${riskColors[s?.risk_level]}20, ${riskColors[s?.risk_level]}40)` : '',
                                color: riskColors[s?.risk_level] || '#666',
                                borderColor: riskColors[s?.risk_level] || '#ccc'
                              }}
                            >
                              {s?.risk_level || "-"}
                            </span>
                          </td>
                          <td>
                            <span className="attendance-status">Below Threshold</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="attendance-empty">
                <CheckCircle2 size={48} className="empty-icon" />
                <p>🎉 No students under the 60% threshold!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}




