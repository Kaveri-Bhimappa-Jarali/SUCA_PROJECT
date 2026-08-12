// import { useState, useEffect } from "react";

// export default function SignupPageDemo() {
//   const [role, setRole] = useState("student");
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [isVisible, setIsVisible] = useState(false);

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     enrollmentId: "",
//     grade: "",
//     class: "",
//     dob: "",
//     employeeId: "",
//     department: "",
//     assignedClassesInput: "",
//     subjectsInput: "",
//   });

//   useEffect(() => {
//     setIsVisible(true);
//   }, []);

//   const handleChange = (e) => {
//     setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Demo only - no actual submission
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
//       {/* Animated Background */}
//       <div 
//          className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"
//         style={{
//           backgroundImage: `url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80')`,
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//           backgroundBlendMode: 'overlay'
//         }}
//       >
//         {/* Animated Overlay */}
//         <div  className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"></div>
        
//         {/* Floating Elements */}
//         <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full opacity-10 animate-bounce" style={{animationDelay: '0s', animationDuration: '4s'}}></div>
//         <div className="absolute top-40 right-20 w-24 h-24 bg-purple-400 rounded-full opacity-15 animate-bounce" style={{animationDelay: '1s', animationDuration: '5s'}}></div>
//         <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-indigo-400 rounded-full opacity-20 animate-bounce" style={{animationDelay: '2s', animationDuration: '6s'}}></div>
//         <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-cyan-400 rounded-full opacity-10 animate-bounce" style={{animationDelay: '1.5s', animationDuration: '4.5s'}}></div>
        
//         {/* Gradient Orbs */}
//         <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-3xl animate-float"></div>
//         <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-15 blur-3xl animate-float" style={{animationDelay: '3s'}}></div>
//       </div>

//       <div className="relative z-10 px-4 w-full flex items-center justify-center">
//         {/* Signup Card */}
//         <div className={`w-full max-w-md sm:max-w-lg md:max-w-xl bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20 transition-all duration-1000 ${
//           isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95'
//         }`}>

//           <div className="absolute top-4 left-4">
//             <a 
//               href="/login"
//               className="text-sm bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold hover:from-blue-500 hover:to-purple-500 transition-all duration-300 hover:scale-105"
//             >
//               Back to Login
//             </a>
//           </div>
          
//           {/* Header - Perfectly Centered */}
//           <div className="text-center mb-8 pt-4">
//             <div className="inline-block p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4 shadow-lg">
//               <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
//               </svg>
//             </div>
//             <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
//               Join Our Community
//             </h2>
//             <p className="text-gray-600 text-sm">Start your educational journey with us</p>
//           </div>

//           {/* Success Message */}
//           {message && (
//             <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg animate-shake">
//               <div className="flex items-center">
//                 <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                 </svg>
//                 <p className="text-green-700 text-sm font-medium">{message}</p>
//               </div>
//             </div>
//           )}

//           {/* Error Message */}
//           {error && (
//             <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg animate-shake">
//               <div className="flex items-center">
//                 <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                 </svg>
//                 <p className="text-red-700 text-sm font-medium">{error}</p>
//               </div>
//             </div>
//           )}

//           <div className="space-y-6">
//             {/* Role Selection */}
//             <div className="group">
//               <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                 Select Role
//               </label>
//               <select
//                 value={role}
//                 onChange={(e) => setRole(e.target.value)}
//                 className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90 cursor-pointer"
//               >
//                 <option value="student"> Student</option>
//                 <option value="teacher"> Teacher</option>
                
//               </select>
//             </div>

//             {/* Common Fields */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div className="group">
//                 <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                   Full Name
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="text"
//                     name="name"
//                     value={formData.name}
//                     onChange={handleChange}
//                     required
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter your full name"
//                   />
//                 </div>
//               </div>

//               <div className="group">
//                 <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                   Email Address
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="email"
//                     name="email"
//                     value={formData.email}
//                     onChange={handleChange}
//                     required
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter your email"
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Student Specific Fields */}
//             {role === "student" && (
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="group">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Enrollment ID
//                   </label>
//                   <input
//                     type="text"
//                     name="enrollmentId"
//                     value={formData.enrollmentId}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter enrollment ID"
//                   />
//                 </div>

//                 <div className="group">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Grade
//                   </label>
//                   <input
//                     type="text"
//                     name="grade"
//                     value={formData.grade}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter grade"
//                   />
//                 </div>

//                 <div className="group">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Class
//                   </label>
//                   <input
//                     type="text"
//                     name="class"
//                     value={formData.class}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter class"
//                   />
//                 </div>

//                 <div className="group">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Date of Birth
//                   </label>
//                   <input
//                     type="date"
//                     name="dob"
//                     value={formData.dob}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                   />
//                 </div>
//               </div>
//             )}

//             {/* Teacher Specific Fields */}
//             {role === "teacher" && (
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="group">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Employee ID
//                   </label>
//                   <input
//                     type="text"
//                     name="employeeId"
//                     value={formData.employeeId}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter employee ID"
//                   />
//                 </div>

//                 <div className="group">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Department
//                   </label>
//                   <input
//                     type="text"
//                     name="department"
//                     value={formData.department}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="Enter department"
//                   />
//                 </div>

//                 <div className="group md:col-span-2">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Assigned Classes (comma-separated)
//                   </label>
//                   <input
//                     type="text"
//                     name="assignedClassesInput"
//                     value={formData.assignedClassesInput}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="e.g., CSE-3A, CSE-3B, MECH-2A"
//                   />
//                 </div>

//                 <div className="group md:col-span-2">
//                   <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors duration-300">
//                     Subjects (comma-separated)
//                   </label>
//                   <input
//                     type="text"
//                     name="subjectsInput"
//                     value={formData.subjectsInput}
//                     onChange={handleChange}
//                     className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90"
//                     placeholder="e.g., Mathematics, Physics, Computer Science"
//                   />
//                 </div>
//               </div>
//             )}

//             {/* Submit Button */}
//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
//             >
//               {loading ? (
//                 <div className="flex items-center justify-center">
//                   <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Creating Account...
//                 </div>
//               ) : (
//                 "Create Account"
//               )}
//             </button>
//           </div>

//           {/* Footer Links */}
//           <div className="mt-6 flex justify-center items-center text-sm">
//             <a 
//               href="/login"
//               className="text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors duration-300"
//             >
//               Already have an account? Sign In
//             </a>
//           </div>
//         </div>
//       </div>

//       {/* Custom Animations */}
//       <style jsx>{`
//         @keyframes float {
//           0%, 100% { transform: translateY(0px) rotate(0deg); }
//           50% { transform: translateY(-20px) rotate(3deg); }
//         }
//         @keyframes shake {
//           0%, 100% { transform: translateX(0); }
//           10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
//           20%, 40%, 60%, 80% { transform: translateX(5px); }
//         }
//         .animate-float {
//           animation: float 6s ease-in-out infinite;
//         }
//         .animate-shake {
//           animation: shake 0.5s ease-in-out;
//         }
//       `}</style>
//     </div>
//   );
// }
import { useState, useEffect } from "react";

export default function SignupPageDemo() {
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    enrollmentId: "",
    grade: "",
    class: "",
    dob: "",
    employeeId: "",
    department: "",
    assignedClassesInput: "",
    subjectsInput: "",
    username: "",
    password: "",
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ✅ MAIN SUBMIT FUNCTION (works with FastAPI backend)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role,
      };

      if (role === "student") {
        payload.enrollmentId = formData.enrollmentId;
        payload.grade = formData.grade;
        payload.class = formData.class;
        payload.dob = formData.dob;
      } else if (role === "teacher") {
        payload.employeeId = formData.employeeId;
        payload.department = formData.department;
        payload.assigned_classes = formData.assignedClassesInput
          ? formData.assignedClassesInput.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
        payload.subjects = formData.subjectsInput
          ? formData.subjectsInput.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
      } else if (role === "administrator") {
        payload.username = formData.username;
        payload.password = formData.password;
      }

      const res = await fetch("http://127.0.0.1:8000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(data.message || "Signup successful!");
        setFormData({
          name: "",
          email: "",
          enrollmentId: "",
          grade: "",
          class: "",
          dob: "",
          employeeId: "",
          department: "",
          assignedClassesInput: "",
          subjectsInput: "",
          username: "",
          password: "",
        });
      } else {
        setError(
          data.detail
            ? typeof data.detail === "string"
              ? data.detail
              : JSON.stringify(data.detail)
            : "Signup failed"
        );
      }
    } catch (err) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
     <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
     {/* Animated Background */}       <div 
         className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundBlendMode: 'overlay'
        }}
      >
        {/* Animated Overlay */}
        <div  className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900"></div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full opacity-10 animate-bounce" style={{animationDelay: '0s', animationDuration: '4s'}}></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-purple-400 rounded-full opacity-15 animate-bounce" style={{animationDelay: '1s', animationDuration: '5s'}}></div>
        <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-indigo-400 rounded-full opacity-20 animate-bounce" style={{animationDelay: '2s', animationDuration: '6s'}}></div>
        <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-cyan-400 rounded-full opacity-10 animate-bounce" style={{animationDelay: '1.5s', animationDuration: '4.5s'}}></div>
        
        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-15 blur-3xl animate-float" style={{animationDelay: '3s'}}></div>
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
            <a
              href="/login"
              className="text-sm bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold hover:from-blue-500 hover:to-purple-500 transition-all duration-300 hover:scale-105"
            >
              Back to Login
            </a>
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
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                />
              </svg>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Join Our Community
            </h2>
            <p className="text-gray-600 text-sm">
              Start your educational journey with us
            </p>
          </div>

          {message && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg animate-shake">
              <p className="text-green-700 text-sm font-medium">{message}</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg animate-shake">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* FORM START */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:shadow-lg transition-all duration-300 hover:border-gray-300 bg-white/90 cursor-pointer"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="administrator">Administrator</option>
              </select>
            </div>

            {/* Common Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                  placeholder="Enter your full name"
                />
              </div>

              {role !== "administrator" && (
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                    placeholder="Enter your email"
                  />
                </div>
              )}
            </div>

            {/* Student Fields */}
            {role === "student" && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input
                    type="text"
                    name="enrollmentId"
                    value={formData.enrollmentId}
                    onChange={handleChange}
                    placeholder="Enrollment ID"
                    className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full"
                  />
                  <input
                    type="text"
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    placeholder="Grade"
                    className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full"
                  />
                  <input
                    type="text"
                    name="class"
                    value={formData.class}
                    onChange={handleChange}
                    placeholder="Class"
                    className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full"
                  />
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full"
                  />
                </div>
              </>
            )}

            {/* Teacher Fields */}
            {role === "teacher" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input
                  type="text"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="Employee ID"
                  className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full"
                />
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Department"
                  className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full"
                />
                <input
                  type="text"
                  name="assignedClassesInput"
                  value={formData.assignedClassesInput}
                  onChange={handleChange}
                  placeholder="Assigned Classes (comma-separated)"
                  className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full col-span-2"
                />
                <input
                  type="text"
                  name="subjectsInput"
                  value={formData.subjectsInput}
                  onChange={handleChange}
                  placeholder="Subjects (comma-separated)"
                  className="border-2 border-gray-200 rounded-xl px-4 py-3 w-full col-span-2"
                />
              </div>
            )}

            {/* Administrator Fields */}
            {role === "administrator" && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    placeholder="Enter username"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter password"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-6 flex justify-center items-center text-sm">
            <a
              href="/login"
              className="text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors duration-300"
            >
              Already have an account? Sign In
            </a>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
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
