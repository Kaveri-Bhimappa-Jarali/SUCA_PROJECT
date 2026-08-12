// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// import LandingPage from './pages/Landing';
// import Login from './pages/Login';
// import Signup from './pages/Signup';
// import ForgotPassword from './pages/ForgotPassword';

// import TeacherDashboard from './pages/TeacherDashboard';
// import StudentDashboard from './pages/StudentDashboard';
// import AdminDashboard from './pages/AdminDashboard';

// import TeacherOverview from './pages/teacher/TeacherOverview';
// import UploadData from './pages/teacher/UploadData';
// import StudentAlerts from './pages/teacher/StudentAlerts';
// import Performance from './pages/teacher/Performance';
// import Gradebook from './pages/teacher/Gradebook';
// import Attendance from './pages/teacher/Attendance';
// import StudentList from './pages/teacher/StudentList';

// function App() {
//   return (
//     <Router>
//       <Routes>
//         {/* Public Routes */}
//         <Route path="/" element={<LandingPage />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/forgot-password" element={<ForgotPassword />} />


//         {/* Teacher Dashboard with nested routes */}
//         <Route path="/teacher-dashboard" element={<TeacherDashboard />}>
//           {/* Redirect index to dashboard overview */}
//           <Route index element={<Navigate to="dashboard" replace />} />
//           <Route path="dashboard" element={<TeacherOverview />} />
//           <Route path="upload" element={<UploadData />} />
//           <Route path="alerts" element={<StudentAlerts />} />
//           <Route path="performance" element={<Performance />} />
//           <Route path="gradebook" element={<Gradebook />} />
//           <Route path="attendance" element={<Attendance />} />
//           <Route path="students" element={<StudentList />} />
//         </Route>

//         {/* Student & Admin Dashboards */}
//         <Route path="/student-dashboard" element={<StudentDashboard />} />
//         <Route path="/admin-dashboard" element={<AdminDashboard />} />

//         {/* Catch-all */}
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
 
import LandingPage from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/signup';
import ForgotPassword from './pages/ForgotPassword';
 
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
 
import TeacherOverview from './pages/teacher/TeacherOverview';
import UploadData from './pages/teacher/UploadData';
import StudentAlerts from './pages/teacher/StudentAlerts';
import Performance from './pages/teacher/Performance';
import Gradebook from './pages/teacher/Gradebook';
import Attendance from './pages/teacher/Attendance';
import StudentList from './pages/teacher/StudentList';
 
//import PingTest from './PingTest';   // <--- add this line
 
function App() {
  return (
<Router>
<Routes>
        {/* Public Routes */}
<Route path="/" element={<LandingPage />} />
<Route path="/login" element={<Login />} />
<Route path="/signup" element={<Signup />} />
<Route path="/forgot-password" element={<ForgotPassword />} />
 
 
 
        {/* Teacher Dashboard with nested routes */}
<Route path="/teacher-dashboard" element={<TeacherDashboard />}>
<Route index element={<Navigate to="dashboard" replace />} />
<Route path="dashboard" element={<TeacherOverview />} />
<Route path="upload" element={<UploadData />} />
<Route path="alerts" element={<StudentAlerts />} />
<Route path="performance" element={<Performance />} />
<Route path="gradebook" element={<Gradebook />} />
<Route path="attendance" element={<Attendance />} />
<Route path="students" element={<StudentList />} />
</Route>
 
        {/* Student & Admin Dashboards */}
<Route path="/student-dashboard" element={<StudentDashboard />} />
<Route path="/admin-dashboard" element={<AdminDashboard />} />
 
        {/* Catch-all */}
<Route path="*" element={<Navigate to="/" replace />} />
</Routes>
</Router>
  );
}
 
export default App;