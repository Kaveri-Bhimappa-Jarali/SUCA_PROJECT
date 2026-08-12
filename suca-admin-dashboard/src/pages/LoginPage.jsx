// // import { useState, useEffect } from "react";
// // import { useNavigate, Link } from "react-router-dom";
// // import { signInWithEmailAndPassword } from "firebase/auth";
// // import { auth } from "../firebase/firebase";

// // const API_BASE =
// //   (typeof import.meta !== "undefined" &&
// //     import.meta.env &&
// //     import.meta.env.VITE_API_BASE) ||
// //   "http://127.0.0.1:8000";

// // const persistAuth = (user, role = "student", idToken = "") => {
// //   const payload = {
// //     uid: user?.uid || "",
// //     email: user?.email || "",
// //     name: user?.displayName || "",
// //   };

// //   // Save token for Authorization header
// //   if (idToken) localStorage.setItem("idToken", idToken);

// //   // Your existing keys
// //   localStorage.setItem("sucauser", JSON.stringify(payload));
// //   localStorage.setItem("sucarole", role);

// //   // Generic key used elsewhere
// //   localStorage.setItem("auth", JSON.stringify({ uid: payload.uid, email: payload.email, role }));

// //   // Backward-compat keys
// //   localStorage.setItem("suca:user", JSON.stringify(payload));
// //   localStorage.setItem("suca:role", role);

// //   // Clear stale S-code caches
// //   localStorage.removeItem("studentIdByUid");
// //   localStorage.removeItem("studentId");
// // };

// // export default function LoginPage() {
// //   const [form, setForm] = useState({ email: "", password: "", role: "student" });
// //   const [error, setError] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [isVisible, setIsVisible] = useState(false);
// //   const navigate = useNavigate();

// //   useEffect(() => {
// //     setIsVisible(true);
// //   }, []);

// //   const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

// //   const handleLogin = async (e) => {
// //     e.preventDefault();
// //     setError("");
// //     setLoading(true);

// //     try {
// //       // 1) Firebase sign-in (don't navigate yet)
// //       const { user } = await signInWithEmailAndPassword(auth, form.email, form.password);

// //       // 2) Backend login (enforces dashboard policy)
// //       const res = await fetch(`${API_BASE}/api/login`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         credentials: "include",
// //         body: JSON.stringify({
// //           email: form.email,
// //           password: form.password,
// //           clientRole: form.role,
// //         }),
// //       });

// //       let body = {};
// //       try { body = await res.json(); } catch {}

// //       // 3) Block on role mismatch
// //       if (!res.ok) {
// //         if (res.status === 403 && body?.detail?.code === "ROLE_MISMATCH") {
// //           setError(body.detail.message || "Role mismatch");
// //         } else if (typeof body?.detail === "string") {
// //           setError(body.detail);
// //         } else {
// //           setError("Login failed");
// //         }
// //         return; // <-- stay on login
// //       }

// //       // 4) Success: persist + navigate BY DASHBOARD
// //       const idToken = body?.idToken || (await user.getIdToken?.()) || "";
// //       const dashboard = (body?.dashboard || form.role || "student").toLowerCase();
// //       const accountRole = (body?.role || "").toLowerCase();

// //       // store tokens/roles
// //       localStorage.setItem("idToken", idToken);
// //       localStorage.setItem("dashboard", dashboard);    // drives routing
// //       localStorage.setItem("accountRole", accountRole); // just info
// //       localStorage.setItem("sucarole", dashboard);     // for legacy reads
// //       localStorage.setItem("suca:role", dashboard);

// //       // if you keep your helper, pass DASHBOARD here
// //       persistAuth(user, dashboard, idToken);

// //       if (dashboard === "admin")      navigate("/admin");
// //       else if (dashboard === "teacher") navigate("/teacher");
// //       else                             navigate("/student");
// //     } catch (err) {
// //       setError(err?.message || "Login failed. Please try again.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return (
// //     <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
// //       {/* Animated Background */}
// //       <div
// //         className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"
// //         style={{
// //           backgroundSize: 'cover',
// //           backgroundPosition: 'center',
// //           backgroundBlendMode: 'overlay'
// //         }}
// //       >
// //         {/* Animated Overlay */}
// //         <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-purple-900/70 to-slate-900/80"></div>

// //         {/* Floating Elements */}
// //         <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full opacity-10 animate-bounce" style={{animationDelay: '0s', animationDuration: '4s'}}></div>
// //         <div className="absolute top-40 right-20 w-24 h-24 bg-purple-400 rounded-full opacity-15 animate-bounce" style={{animationDelay: '1s', animationDuration: '5s'}}></div>
// //         <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-indigo-400 rounded-full opacity-20 animate-bounce" style={{animationDelay: '2s', animationDuration: '6s'}}></div>
// //         <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-cyan-400 rounded-full opacity-10 animate-bounce" style={{animationDelay: '1.5s', animationDuration: '4.5s'}}></div>

// //         {/* Gradient Orbs */}
// //         <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-3xl animate-float"></div>
// //         <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-15 blur-3xl animate-float" style={{animationDelay: '3s'}}></div>
// //       </div>

// //       <div className="relative z-10 px-4 w-full flex items-center justify-center">
// //         {/* Login Card */}
// //         <div className={`w-full max-w-md sm:max-w-lg md:max-w-xl bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20 transition-all duration-1000 ${
// //           isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95'
// //         }`}>

// //           <div className="absolute top-4 left-4">
// //             <Link
// //               to="/"
// //               className="text-sm bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold hover:from-blue-500 hover:to-purple-500 transition-all duration-300 hover:scale-105"
// //             >
// //               Back to Home
// //             </Link>
// //           </div>

// //           {/* Header - Perfectly Centered */}
// //           <div className="text-center mb-8 pt-4">
// //             <div className="inline-block p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4 shadow-lg">
// //               <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
// //               </svg>
// //             </div>
// //             <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
// //               Welcome Back
// //             </h2>
// //             <p className="text-gray-600 text-sm">Sign in to continue your learning journey</p>
// //           </div>

// //           <form onSubmit={handleLogin} className="space-y-6">
// //             {/* Email Field */}
// //             <div className="group">
// //               <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
// //                 Email Address
// //               </label>
// //               <div className="relative">
// //                 <input
// //                   type="email"
// //                   name="email"
// //                   value={form.email}
// //                   onChange={handleChange}
// //                   required
// //                   className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
// //                   placeholder="Enter your email"
// //                 />
// //               </div>
// //             </div>

// //             {/* Password Field */}
// //             <div className="group">
// //               <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
// //                 Password
// //               </label>
// //               <div className="relative">
// //                 <input
// //                   type="password"
// //                   name="password"
// //                   value={form.password}
// //                   onChange={handleChange}
// //                   required
// //                   className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
// //                   placeholder="Enter your password"
// //                 />
// //               </div>
// //             </div>

// //             {/* Role Selection */}
// //             <div className="group">
// //               <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
// //                 Select Role
// //               </label>
// //               <select
// //                 name="role"
// //                 value={form.role}
// //                 onChange={handleChange}
// //                 className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90 cursor-pointer"
// //               >
// //                 <option value="student"> Student</option>
// //                 <option value="teacher"> Teacher</option>
// //                 <option value="admin"> Admin</option>
// //               </select>
// //             </div>

// //             {/* Login Button */}
// //             <button
// //               type="submit"
// //               disabled={loading}
// //               className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
// //             >
// //               {loading ? (
// //                 <div className="flex items-center justify-center">
// //                   <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
// //                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
// //                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
// //                   </svg>
// //                   Signing In...
// //                 </div>
// //               ) : (
// //                 "Sign In"
// //               )}
// //             </button>
// //           </form>

// //           {/* Footer Links */}
// //           <div className="mt-6 flex justify-between items-center text-sm">

// //             <Link
// //               to="/signup"
// //               className="text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors duration-300"
// //             >
// //              <span>Don't have an account?</span> Create Account
// //             </Link>
// //             <Link
// //               to="/forgot-password"
// //               className="text-purple-600 hover:text-purple-800 font-medium hover:underline transition-colors duration-300"
// //             >
// //               Forgot Password?
// //             </Link>
// //           </div>

// //           {/* Error Message */}
// //           {error && (
// //             <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg animate-shake">
// //               <div className="flex items-center">
// //                 <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
// //                 </svg>
// //                 <p className="text-red-700 text-sm font-medium">{error}</p>
// //               </div>
// //             </div>
// //           )}
// //         </div>
// //       </div>

// //       {/* Custom Animations */}
// //       <style jsx>{`
// //         @keyframes float {
// //           0%, 100% { transform: translateY(0px) rotate(0deg); }
// //           50% { transform: translateY(-20px) rotate(3deg); }
// //         }
// //         @keyframes shake {
// //           0%, 100% { transform: translateX(0); }
// //           10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
// //           20%, 40%, 60%, 80% { transform: translateX(5px); }
// //         }
// //         .animate-float {
// //           animation: float 6s ease-in-out infinite;
// //         }
// //         .animate-shake {
// //           animation: shake 0.5s ease-in-out;
// //         }
// //       `}</style>
// //     </div>
// //   );
// // }

// import { signInWithEmailAndPassword } from "firebase/auth";
// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { auth } from "../firebase/firebase";

// const API_BASE =
//   (typeof import.meta !== "undefined" &&
//     import.meta.env &&
//     import.meta.env.VITE_API_BASE) ||
//   "http://127.0.0.1:8000";

// const persistAuth = (user, role = "student", idToken = "") => {
//   const payload = {
//     uid: user?.uid || "",
//     email: user?.email || "",
//     name: user?.displayName || "",
//   };

//   if (idToken) localStorage.setItem("idToken", idToken);
//   localStorage.setItem("sucauser", JSON.stringify(payload));
//   localStorage.setItem("sucarole", role);
//   localStorage.setItem(
//     "auth",
//     JSON.stringify({ uid: payload.uid, email: payload.email, role }),
//   );
//   localStorage.setItem("suca:user", JSON.stringify(payload));
//   localStorage.setItem("suca:role", role);
//   localStorage.removeItem("studentIdByUid");
//   localStorage.removeItem("studentId");
// };

// export default function LoginPage() {
//   const [form, setForm] = useState({
//     email: "",
//     password: "",
//     username: "",
//     role: "student",
//   });
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [isVisible, setIsVisible] = useState(false);
//   const navigate = useNavigate();

//   useEffect(() => {
//     setIsVisible(true);
//   }, []);

//   const handleChange = (e) =>
//     setForm({ ...form, [e.target.name]: e.target.value });

//   const isAdminRole = (r) => r === "administrator" || r === "admin";

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       let user = null;
//       let idToken = "";

//       if (!isAdminRole(form.role)) {
//         // Firebase sign-in for non-admins
//         const res = await signInWithEmailAndPassword(
//           auth,
//           form.email,
//           form.password,
//         );
//         user = res.user;
//         idToken = await user.getIdToken();
//       }

//       let res;
//       if (isAdminRole(form.role)) {
//         // Administrator or Admin login
//         res = await fetch(`${API_BASE}/api/admin/login`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             username: (form.username || form.email || "").trim(),
//             password: form.password,
//           }),
//         });
//       } else {
//         // Student / Teacher login
//         res = await fetch(`${API_BASE}/api/login`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           credentials: "include",
//           body: JSON.stringify({
//             email: form.email,
//             password: form.password,
//             clientRole: form.role,
//           }),
//         });
//       }

//       const body = await res.json();

//       if (!res.ok) {
//         if (res.status === 403 && body?.detail?.code === "ROLE_MISMATCH") {
//           setError(body.detail.message || "Role mismatch detected.");
//         } else if (body?.detail) {
//           setError(
//             typeof body.detail === "string"
//               ? body.detail
//               : JSON.stringify(body.detail),
//           );
//         } else {
//           setError("Login failed. Please try again.");
//         }
//         return;
//       }

//       // Success
//       // For admin/administrator login, backend returns 'token' (not 'access_token' or 'idToken')
//       console.log("[LOGIN] Response body:", body);
//       idToken = body?.idToken || body?.access_token || body?.token || idToken;
//       console.log(
//         "[LOGIN] Token extracted:",
//         idToken ? `${idToken.substring(0, 20)}...` : "EMPTY",
//       );
//       // const dashboard = (body?.dashboard || form.role || "student").toLowerCase();
//       // const accountRole = (body?.role || "").toLowerCase();

//       // localStorage.setItem("idToken", idToken);
//       // localStorage.setItem("dashboard", dashboard);
//       // localStorage.setItem("accountRole", accountRole);
//       // localStorage.setItem("sucarole", dashboard);
//       // localStorage.setItem("suca:role", dashboard);

//       // persistAuth(user || {}, dashboard, idToken);

//       // if (dashboard === "admin" ) navigate("/admin");
//       // else if (dashboard === "teacher") navigate("/teacher");
//       // else navigate("/student");
//       // 1) Get dashboard from backend or fallback to selected role
//       // const dashboard = (body?.dashboard || form.role || "student").toLowerCase();

//       // 2) Normalize role so both 'admin' and 'administrator' are treated separately
//       // let normalized = dashboard;
//       // if (dashboard === "administrator" || dashboard === "admin") {
//       //   normalized = dashboard; // keep them distinct
//       // }
//       const selectedRole = (form.role || "student").toLowerCase();
//       const isAdminLogin = isAdminRole(selectedRole);

//       // Clear old tokens to avoid A001 sticking
//       localStorage.removeItem("idToken");
//       localStorage.removeItem("admin_access_token");
//       localStorage.removeItem("adminUserId");

//       // Normalize dashboard
//       const normalized = isAdminLogin
//         ? "administrator"
//         : (body?.dashboard || selectedRole).toLowerCase();

//       // ✅ Store tokens separately
//       if (isAdminLogin) {
//         // Admin login returns JWT in `body.token`
//         const adminToken = body?.token || "";
//         if (!adminToken) throw new Error("Admin token missing from response!");

//         localStorage.setItem("admin_access_token", adminToken);
//         localStorage.setItem("adminUserId", body?.userId || "");

//         // IMPORTANT: Do NOT set idToken for admin
//       } else {
//         // Teacher/student firebase idToken
//         const firebaseToken = body?.idToken || idToken || "";
//         if (!firebaseToken) throw new Error("Firebase idToken missing!");

//         localStorage.setItem("idToken", firebaseToken);
//       }

//       // ✅ Common keys
//       localStorage.setItem("dashboard", normalized);
//       localStorage.setItem("sucarole", normalized);
//       localStorage.setItem("suca:role", normalized);
//       localStorage.setItem("accountRole", (body?.role || "").toLowerCase());

//       // ✅ For persistAuth: pass token only for firebase users
//       persistAuth(
//         user || {},
//         normalized,
//         isAdminLogin ? "" : body?.idToken || idToken || "",
//       );

//       // ✅ Navigate
//       if (normalized === "administrator") navigate("/administrator");
//       else if (normalized === "teacher") navigate("/teacher");
//       else navigate("/student");

//       // const selectedRole = (form.role || "student").toLowerCase();
//       // const backendDashboard = (body?.dashboard || "").toLowerCase();

//       // const normalized = isAdminRole(selectedRole)
//       //   ? selectedRole
//       //   : backendDashboard || selectedRole;

//       // // 3) Persist to localStorage
//       // console.log(
//       //   "[LOGIN] Storing idToken:",
//       //   idToken ? "YES" : "NO",
//       //   "normalized:",
//       //   normalized,
//       // );
//       // // Avoid mixing Firebase ID tokens with admin JWTs.
//       // if (
//       //   isAdminRole(form.role) ||
//       //   normalized === "administrator" ||
//       //   normalized === "admin"
//       // ) {
//       //   localStorage.setItem("admin_access_token", idToken);
//       // } else {
//       //   localStorage.removeItem("admin_access_token");
//       // }

//       // // Keep legacy key for places that still read `idToken`
//       // localStorage.setItem("idToken", idToken);
//       // localStorage.setItem("dashboard", normalized);
//       // localStorage.setItem("accountRole", (body?.role || "").toLowerCase());
//       // localStorage.setItem("sucarole", normalized);
//       // localStorage.setItem("suca:role", normalized);
//       // persistAuth(user || {}, normalized, idToken);

//       // // 4) Navigate to the correct dashboard
//       // if (normalized === "administrator") navigate("/administrator");
//       // else if (normalized === "admin") navigate("/admin");
//       // else if (normalized === "teacher") navigate("/teacher");
//       // else navigate("/student");
//     } catch (err) {
//       console.error(err);
//       setError(err?.message || "Login failed. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isAdmin = isAdminRole(form.role);

//   return (
//     <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
//       {/* Animated Background */}
//       <div
//         className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"
//         style={{
//           backgroundSize: "cover",
//           backgroundPosition: "center",
//           backgroundBlendMode: "overlay",
//         }}
//       >
//         <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-purple-900/70 to-slate-900/80"></div>
//         <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full opacity-10 animate-bounce"></div>
//         <div className="absolute top-40 right-20 w-24 h-24 bg-purple-400 rounded-full opacity-15 animate-bounce"></div>
//         <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-indigo-400 rounded-full opacity-20 animate-bounce"></div>
//         <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-cyan-400 rounded-full opacity-10 animate-bounce"></div>
//         <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-3xl animate-float"></div>
//         <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-15 blur-3xl animate-float"></div>
//       </div>

//       <div className="relative z-10 px-4 w-full flex items-center justify-center">
//         <div
//           className={`w-full max-w-md sm:max-w-lg md:max-w-xl bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20 transition-all duration-1000 ${
//             isVisible
//               ? "translate-y-0 opacity-100 scale-100"
//               : "translate-y-10 opacity-0 scale-95"
//           }`}
//         >
//           <div className="absolute top-4 left-4">
//             <Link
//               to="/"
//               className="text-sm bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold hover:from-blue-500 hover:to-purple-500 transition-all duration-300 hover:scale-105"
//             >
//               Back to Home
//             </Link>
//           </div>

//           <div className="text-center mb-8 pt-4">
//             <div className="inline-block p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4 shadow-lg">
//               <svg
//                 className="w-6 h-6 text-white"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
//                 />
//               </svg>
//             </div>
//             <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
//               Welcome Back
//             </h2>
//             <p className="text-gray-600 text-sm">
//               Sign in to continue your learning journey
//             </p>
//           </div>

//           <form onSubmit={handleLogin} className="space-y-6">
//             {/* Admin Username or Email Field */}
//             <div className="group">
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 {isAdmin ? "Username or Email" : "Email Address"}
//               </label>
//               <input
//                 type={isAdmin ? "text" : "email"}
//                 name={isAdmin ? "username" : "email"}
//                 value={isAdmin ? form.username : form.email}
//                 onChange={handleChange}
//                 required
//                 className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                 placeholder={
//                   isAdmin ? "Enter your username or email" : "Enter your email"
//                 }
//               />
//             </div>

//             {/* Password Field */}
//             <div className="group">
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Password
//               </label>
//               <input
//                 type="password"
//                 name="password"
//                 value={form.password}
//                 onChange={handleChange}
//                 required
//                 className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                 placeholder="Enter your password"
//               />
//             </div>

//             {/* Role Selection */}
//             <div className="group">
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Select Role
//               </label>
//               <select
//                 name="role"
//                 value={form.role}
//                 onChange={handleChange}
//                 className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90 cursor-pointer"
//               >
//                 <option value="student">Student</option>
//                 <option value="teacher">Teacher</option>
//                 <option value="admin">Admin</option>
//                 <option value="administrator">Administrator</option>{" "}
//                 {/* ✅ Added new option */}
//               </select>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
//             >
//               {loading ? (
//                 <div className="flex items-center justify-center">
//                   <svg
//                     className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   Signing In...
//                 </div>
//               ) : (
//                 "Sign In"
//               )}
//             </button>
//           </form>

//           {/* Footer Links */}
//           <div className="mt-6 flex justify-between items-center text-sm">
//             <Link
//               to="/signup"
//               className="text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors duration-300"
//             >
//               Don’t have an account? Create Account
//             </Link>
//             <Link
//               to="/forgot-password"
//               className="text-purple-600 hover:text-purple-800 font-medium hover:underline transition-colors duration-300"
//             >
//               Forgot Password?
//             </Link>
//           </div>

//           {/* Error Message */}
//           {error && (
//             <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg animate-shake">
//               <div className="flex items-center">
//                 <svg
//                   className="w-5 h-5 text-red-500 mr-2"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                   />
//                 </svg>
//                 <p className="text-red-700 text-sm font-medium">{error}</p>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <style>{`
//         @keyframes float {
//           0%, 100% { transform: translateY(0px) rotate(0deg); }
//           50% { transform: translateY(-20px) rotate(3deg); }
//         }
//         @keyframes shake {
//           0%, 100% { transform: translateX(0); }
//           10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
//           20%, 40%, 60%, 80% { transform: translateX(5px); }
//         }
//         .animate-float { animation: float 6s ease-in-out infinite; }
//         .animate-shake { animation: shake 0.5s ease-in-out; }
//       `}</style>
//     </div>
//   );
// }

import { signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebase";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

const persistAuth = (user, role = "student", idToken = "") => {
  const payload = {
    uid: user?.uid || "",
    email: user?.email || "",
    name: user?.displayName || "",
  };

  if (idToken) localStorage.setItem("idToken", idToken);

  localStorage.setItem("sucauser", JSON.stringify(payload));
  localStorage.setItem("sucarole", role);
  localStorage.setItem(
    "auth",
    JSON.stringify({ uid: payload.uid, email: payload.email, role }),
  );
  localStorage.setItem("suca:user", JSON.stringify(payload));
  localStorage.setItem("suca:role", role);
  localStorage.removeItem("studentIdByUid");
  localStorage.removeItem("studentId");
};

export default function LoginPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    username: "",
    role: "student",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ✅ admin & administrator are both "admin-type" logins (backend endpoint),
  // but we KEEP them distinct for routing/dashboard
  const isAdminType = (r) => {
    const rr = (r || "").toLowerCase();
    return rr === "admin" || rr === "administrator";
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const selectedRole = (form.role || "student").toLowerCase();
      const adminLogin = isAdminType(selectedRole);

      let user = null;
      let idToken = "";

      // ✅ Firebase only for student/teacher
      if (!adminLogin) {
        const fbRes = await signInWithEmailAndPassword(
          auth,
          form.email,
          form.password,
        );
        user = fbRes.user;
        idToken = await user.getIdToken();
      }

      // ✅ Call backend
      let res;
      if (adminLogin) {
        // both admin/administrator use same backend login endpoint
        res = await fetch(`${API_BASE}/api/admin/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: (form.username || form.email || "").trim(),
            password: form.password,
            // optional: pass selected role if your backend wants it
            role: selectedRole,
          }),
        });
      } else {
        res = await fetch(`${API_BASE}/api/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            email: form.email,
            password: form.password,
            clientRole: form.role,
          }),
        });
      }

      const body = await res.json();

      if (!res.ok) {
        if (res.status === 403 && body?.detail?.code === "ROLE_MISMATCH") {
          setError(body.detail.message || "Role mismatch detected.");
        } else if (body?.detail) {
          setError(
            typeof body.detail === "string"
              ? body.detail
              : JSON.stringify(body.detail),
          );
        } else {
          setError("Login failed. Please try again.");
        }
        return;
      }

      // ✅ Clear old tokens to avoid wrong redirect
      localStorage.removeItem("idToken");
      localStorage.removeItem("admin_access_token");
      localStorage.removeItem("adminUserId");

      // ============================
      // ✅ ADMIN / ADMINISTRATOR PATH
      // ============================
      if (adminLogin) {
        const adminToken = body?.token || "";
        if (!adminToken) throw new Error("Admin token missing from response!");

        // make a "user-like" object so persistAuth stores uid/email
        const adminUser = {
          uid: body?.userId || body?.uid || "admin-user",
          email: body?.email || form.username || form.email || "",
          displayName: body?.name || selectedRole,
        };

        // store admin JWT
        localStorage.setItem("admin_access_token", adminToken);
        localStorage.setItem("adminUserId", adminUser.uid);

        // IMPORTANT: if your ProtectedRoute checks idToken, keep this set too
        localStorage.setItem("idToken", adminToken);

        // ✅ KEEP ROLE DISTINCT:
        // selectedRole is either "admin" or "administrator"
        const normalized = selectedRole;

        localStorage.setItem("dashboard", normalized);
        localStorage.setItem("sucarole", normalized);
        localStorage.setItem("suca:role", normalized);
        localStorage.setItem("accountRole", normalized);

        persistAuth(adminUser, normalized, adminToken);

        // ✅ Navigate based on selected role
        if (normalized === "administrator") navigate("/administrator");
        else navigate("/admin");

        return;
      }

      // ======================
      // ✅ STUDENT/TEACHER PATH
      // ======================
      const firebaseToken =
        body?.idToken || body?.access_token || idToken || "";
      if (!firebaseToken) throw new Error("Firebase idToken missing!");

      localStorage.setItem("idToken", firebaseToken);

      const normalized = (
        body?.dashboard ||
        selectedRole ||
        "student"
      ).toLowerCase();

      localStorage.setItem("dashboard", normalized);
      localStorage.setItem("sucarole", normalized);
      localStorage.setItem("suca:role", normalized);
      localStorage.setItem(
        "accountRole",
        (body?.role || normalized || "").toLowerCase(),
      );

      persistAuth(user || {}, normalized, firebaseToken);

      if (normalized === "teacher") navigate("/teacher");
      else navigate("/student");
    } catch (err) {
      console.error(err);
      setError(err?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = isAdminType(form.role);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"
        style={{
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundBlendMode: "overlay",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-purple-900/70 to-slate-900/80"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full opacity-10 animate-bounce"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-purple-400 rounded-full opacity-15 animate-bounce"></div>
        <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-indigo-400 rounded-full opacity-20 animate-bounce"></div>
        <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-cyan-400 rounded-full opacity-10 animate-bounce"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-15 blur-3xl animate-float"></div>
      </div>

      <div className="relative z-10 px-4 w-full flex items-center justify-center">
        <div
          className={`w-full max-w-md sm:max-w-lg md:max-w-xl bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20 transition-all duration-1000 ${
            isVisible
              ? "translate-y-0 opacity-100 scale-100"
              : "translate-y-10 opacity-0 scale-95"
          }`}
        >
          <div className="absolute top-4 left-4">
            <Link
              to="/"
              className="text-sm bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold hover:from-blue-500 hover:to-purple-500 transition-all duration-300 hover:scale-105"
            >
              Back to Home
            </Link>
          </div>

          <div className="text-center mb-8 pt-4">
            <div className="inline-block p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4 shadow-lg">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-600 text-sm">
              Sign in to continue your learning journey
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Admin Username or Email Field */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {isAdmin ? "Username or Email" : "Email Address"}
              </label>
              <input
                type={isAdmin ? "text" : "email"}
                name={isAdmin ? "username" : "email"}
                value={isAdmin ? form.username : form.email}
                onChange={handleChange}
                required
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
                placeholder={
                  isAdmin ? "Enter your username or email" : "Enter your email"
                }
              />
            </div>

            {/* Password Field */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
                placeholder="Enter your password"
              />
            </div>

            {/* Role Selection */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Role
              </label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90 cursor-pointer"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
                <option value="administrator">Administrator</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Signing In...
                </div>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 flex justify-between items-center text-sm">
            <Link
              to="/signup"
              className="text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors duration-300"
            >
              Don’t have an account? Create Account
            </Link>
            <Link
              to="/forgot-password"
              className="text-purple-600 hover:text-purple-800 font-medium hover:underline transition-colors duration-300"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg animate-shake">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-red-500 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-red-700 text-sm font-medium">{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(3deg); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}
