

// import { Navigate, Route, Routes, useParams } from "react-router-dom";

// // core pages
// import About from "./components/About";
// import AdminClassAlerts from "./pages/AdminClassAlerts";
// import AdminDashboard from "./pages/AdminDashboard";
// import AdminGenerateTest from "./pages/AdminGenerateTest";
// import AdministratorDashboard from "./pages/AdministratorDashboard";
// // import AnnouncementsManagementSystem from "./pages/AnnouncementsManagementSystem";
// import ClassStudents from "./pages/ClassStudents";
// import ForgotPasswordPage from "./pages/ForgotPasswordPage";
// import LandingPage from "./pages/LandingPage";
// import LoginPage from "./pages/LoginPage";
// import SignupPage from "./pages/SignupPage";
// import UploadSyllabus from "./pages/UploadSyllabus";
// import ViewLogs from "./pages/ViewLogs";
// // …



// // ---- Student ----
// import StudentLaayout from "./student/StudentLaayout";
// import Performance from "./student/pages/Performance";
// import RecommendationPage from "./student/pages/RecommendationPage";
// import StudentDashboard from "./student/pages/StudentDashboard";
// import TakeTestPage from "./student/pages/TakeTestPage";
// import TestFeedback from "./student/pages/TestFeedback";
// import UpcomingTest from "./student/pages/UpcommingTest";
// // Student announcements
// import StudentAnnouncements from "./student/pages/StudentAnnouncements";

// // ---- Teacher ----
// import TeacherDashboard from "./Teachers/pages/TeacherDashboard";
// import Attendance from "./Teachers/pages/teacher/Attendance";
// import Gradebook from "./Teachers/pages/teacher/Gradebook";
// import Performances from "./Teachers/pages/teacher/Performance";
// import StudentAlerts from "./Teachers/pages/teacher/StudentAlerts";
// import StudentList from "./Teachers/pages/teacher/StudentList";
// import TeacherOverview from "./Teachers/pages/teacher/TeacherOverview";
// import UploadData from "./Teachers/pages/teacher/UploadData";
// // Teacher announcements
// import TeacherAnnouncements from "./Teachers/pages/announcements/TeacherAnnouncements";
// import CreateAnnouncement from "./Teachers/pages/announcements/CreateAnnouncement";
// import TeacherAnnouncementView from "./Teachers/pages/announcements/TeacherAnnouncementView";

// // Redirect component to map /teacher-dashboard/* -> /teacher/*
// function RedirectLegacyTeacher() {
//   const params = useParams();            // for splat in v6
//   const rest = params["*"] || "";        // e.g. "gradebook" or "performance"
//   const target = rest ? `/teacher/${rest}` : "/teacher/overview";
//   return <Navigate to={target} replace />;
// }

// function App() {
//   return (
//     <Routes>
//       {/* public */}
//       <Route path="/" element={<LandingPage />} />
//       <Route path="/login" element={<LoginPage />} />
//       <Route path="/signup" element={<SignupPage />} />
//       <Route path="/forgot-password" element={<ForgotPasswordPage />} />
//       <Route path="/about" element={<About />} />

//       {/* admin (top-level page) */}
//       <Route path="/admin" element={<AdminDashboard />} />
//       <Route path="/View-Logs" element={<ViewLogs />} />
//       <Route path="/administrator" element={<AdministratorDashboard />} />
//       {/* <Route path="/upload-syllabus" element={<UploadSyllabus />} /> */}
//       <Route path="/upload-syllabus" element={<UploadSyllabus />} />
//       <Route path="/class-alerts" element={<AdminClassAlerts />} />
//       <Route path="/class-students" element={<ClassStudents />} />
//       <Route path="/generate-test" element={<AdminGenerateTest />} />
//       {/* <Route path="/announcements" element={<AnnouncementsManagementSystem />} /> */}


//       {/* STUDENT nested routes
//       <Route path="/student" element={<StudentLaayout />}>
//         <Route index element={<StudentDashboard />} />
//         <Route path="performance" element={<Performance />} />
//         <Route path="recommendation" element={<RecommendationPage />} />
//         <Route path="take-test" element={<TakeTestPage />} />
//         <Route path="upcoming-test" element={<UpcomingTest />} />
//         <Route path="test-feedback" element={<TestFeedback />} />
//       </Route>

//       {/* TEACHER nested routes (canonical under /teacher) */}
//       {/* <Route path="/teacher" element={<TeacherDashboard />}>
//         <Route index element={<TeacherOverview />} />
//         <Route path="overview" element={<TeacherOverview />} />
//         <Route path="attendance" element={<Attendance />} />
//         <Route path="gradebook" element={<Gradebook />} />
//         {/* route alias: accept both /teacher/performance and old /teacher/performances */}
//         {/* <Route path="performance" element={<Performances />} />
//         <Route path="performances" element={<Performances />} />
//         <Route path="alerts" element={<StudentAlerts />} />
//         <Route path="students" element={<StudentList />} />
//         <Route path="upload" element={<UploadData />} />
//       </Route> */}  

//       {/* STUDENT nested routes */}
// <Route path="/student" element={<StudentLaayout />}>
//   <Route index element={<StudentDashboard />} />
//   <Route path="performance" element={<Performance />} />
//   <Route path="recommendation" element={<RecommendationPage />} />
//   <Route path="take-test" element={<TakeTestPage />} />
//   <Route path="upcoming-test" element={<UpcomingTest />} />
//   <Route path="test-feedback" element={<TestFeedback />} />
 
//   {/* ✅ announcements */}
//   <Route path="announcements" element={<StudentAnnouncements />} />
// </Route>
 
// {/* TEACHER nested routes (canonical under /teacher) */}
// <Route path="/teacher" element={<TeacherDashboard />}>
//   <Route index element={<TeacherOverview />} />
//   <Route path="overview" element={<TeacherOverview />} />
//   <Route path="attendance" element={<Attendance />} />
//   <Route path="gradebook" element={<Gradebook />} />
//   <Route path="performance" element={<Performances />} />
//   <Route path="performances" element={<Performances />} />
//   <Route path="alerts" element={<StudentAlerts />} />
//   <Route path="students" element={<StudentList />} />
//   <Route path="upload" element={<UploadData />} />
 
//   {/* ✅ announcements */}
//   <Route path="announcements" element={<TeacherAnnouncements />} />
// <Route path="announcements/create" element={<CreateAnnouncement />} />
// <Route path="announcements/:id" element={<TeacherAnnouncementView />} />
 
// </Route>
 

//       {/* Redirect ALL legacy /teacher-dashboard/* links to /teacher/* equivalents */}
//       <Route path="/teacher-dashboard/*" element={<RedirectLegacyTeacher />} />

//       {/* 404 fallback → teacher overview */}
//       <Route path="*" element={<Navigate to="/teacher/overview" replace />} />
//     </Routes>
//   );
// }

// export default App;


import { Navigate, Route, Routes, useParams } from "react-router-dom";
 
// core pages
import About from "./components/About";
import AdminClassAlerts from "./pages/AdminClassAlerts";
import AdminDashboard from "./pages/AdminDashboard";
import AdminGenerateTest from "./pages/AdminGenerateTest";
import AdminSchoolAnnouncements from "./pages/AdminSchoolAnnouncements.jsx";
import AdministratorDashboard from "./pages/AdministratorDashboard";
import ClassStudents from "./pages/ClassStudents";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import UploadSyllabus from "./pages/UploadSyllabus";
import ViewLogs from "./pages/ViewLogs";
// Admin announcements
import AdminAnnouncementCreate from "./pages/admin/AdminAnnouncementCreate.jsx";
import AdminAnnouncementView from "./pages/admin/AdminAnnouncementView.jsx";
import AdminAnnouncementsList from "./pages/admin/AdminAnnouncementsList.jsx";
import AdminDiaryMessages from "./pages/admin/AdminDiaryMessages.jsx";
// …
 
 
 
// ---- Student ----
import StudentLaayout from "./student/StudentLaayout";
import Performance from "./student/pages/Performance";
import RecommendationPage from "./student/pages/RecommendationPage";
import StudentDashboard from "./student/pages/StudentDashboard";
import TakeTestPage from "./student/pages/TakeTestPage";
import TestFeedback from "./student/pages/TestFeedback";
import UpcomingTest from "./student/pages/UpcommingTest";
import StudentLessonContents from "./student/pages/lessonContents/StudentLessonContents";
// Student announcements
import StudentAnnouncementDetail from "./student/pages/announcements/StudentAnnouncementDetail";
import StudentAnnouncements from "./student/pages/announcements/StudentAnnouncements";
import StudentDiaryMessages from "./student/pages/diary/StudentDiaryMessages";
 
// Teacher announcements
import CreateAnnouncement from "./Teachers/pages/announcements/CreateAnnouncement";
import TeacherAnnouncements from "./Teachers/pages/announcements/TeacherAnnouncements";
import TeacherLessonContents from "./Teachers/pages/lessonContents/TeacherLessonContents";
 
// ---- Teacher ----
import TeacherDashboard from "./Teachers/pages/TeacherDashboard";
import TeacherAnnouncementView from "./Teachers/pages/announcements/TeacherAnnouncementView";
import TeacherDiaryMessages from "./Teachers/pages/diary/TeacherDiaryMessages";
import Attendance from "./Teachers/pages/teacher/Attendance";
import Gradebook from "./Teachers/pages/teacher/Gradebook";
import Performances from "./Teachers/pages/teacher/Performance";
import StudentAlerts from "./Teachers/pages/teacher/StudentAlerts";
import StudentList from "./Teachers/pages/teacher/StudentList";
import TeacherOverview from "./Teachers/pages/teacher/TeacherOverview";
import UploadData from "./Teachers/pages/teacher/UploadData";
 
// Redirect component to map /teacher-dashboard/* -> /teacher/*
function RedirectLegacyTeacher() {
  const params = useParams();            // for splat in v6
  const rest = params["*"] || "";        // e.g. "gradebook" or "performance"
  const target = rest ? `/teacher/${rest}` : "/teacher/overview";
  return <Navigate to={target} replace />;
}
 
function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/about" element={<About />} />
 
      {/* admin (top-level page) */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/View-Logs" element={<ViewLogs />} />
      <Route path="/administrator" element={<AdministratorDashboard />} />
      {/* <Route path="/upload-syllabus" element={<UploadSyllabus />} /> */}
      <Route path="/upload-syllabus" element={<UploadSyllabus />} />
      <Route path="/class-alerts" element={<AdminClassAlerts />} />
      <Route path="/class-students" element={<ClassStudents />} />
      <Route path="/generate-test" element={<AdminGenerateTest />} />
      {/* Admin announcements - new multi-page structure */}
      <Route path="/admin/announcements" element={<AdminAnnouncementsList />} />
      <Route path="/admin/announcements/create" element={<AdminAnnouncementCreate />} />
      <Route path="/admin/announcements/:id" element={<AdminAnnouncementView />} />
      <Route path="/admin/diary" element={<AdminDiaryMessages />} />
      {/* Old single-page admin announcements (deprecated but kept for backwards compatibility) */}
      <Route
  path="/admin/school-announcements"
  element={<AdminSchoolAnnouncements />}
/>
 
 
      {/* STUDENT nested routes */}
      {/* <Route path="/student" element={<StudentLaayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="performance" element={<Performance />} />
        <Route path="recommendation" element={<RecommendationPage />} />
        <Route path="take-test" element={<TakeTestPage />} />
        <Route path="upcoming-test" element={<UpcomingTest />} />
        <Route path="test-feedback" element={<TestFeedback />} />
        <Route path="/student" element={<StudentLaayout />}>
  <Route index element={<StudentDashboard />} />
  ...
  <Route path="announcements" element={<StudentAnnouncements />} />
 
</Route>
 
      </Route> */}
{/* STUDENT nested routes */}
<Route path="/student" element={<StudentLaayout />}>
  <Route index element={<StudentDashboard />} />
  <Route path="performance" element={<Performance />} />
  <Route path="recommendation" element={<RecommendationPage />} />
  <Route path="take-test" element={<TakeTestPage />} />
  <Route path="upcoming-test" element={<UpcomingTest />} />
  <Route path="test-feedback" element={<TestFeedback />} />
  <Route path="diary" element={<StudentDiaryMessages />} />
 
  {/* ✅ announcements */}
  <Route path="announcements" element={<StudentAnnouncements />} />
  <Route path="announcements/:id" element={<StudentAnnouncementDetail />} />
  <Route path="lesson-contents" element={<StudentLessonContents />} />
</Route>
 
{/* TEACHER nested routes (canonical under /teacher) */}
<Route path="/teacher" element={<TeacherDashboard />}>
  <Route index element={<TeacherOverview />} />
  <Route path="overview" element={<TeacherOverview />} />
  <Route path="attendance" element={<Attendance />} />
  <Route path="gradebook" element={<Gradebook />} />
  <Route path="performance" element={<Performances />} />
  <Route path="performances" element={<Performances />} />
  <Route path="alerts" element={<StudentAlerts />} />
  <Route path="students" element={<StudentList />} />
  <Route path="upload" element={<UploadData />} />
  <Route path="diary" element={<TeacherDiaryMessages />} />
 
  {/* ✅ announcements */}
  <Route path="announcements" element={<TeacherAnnouncements />} />
<Route path="announcements/create" element={<CreateAnnouncement />} />
<Route path="announcements/:id" element={<TeacherAnnouncementView />} />
  <Route path="lesson-contents" element={<TeacherLessonContents />} />
 
</Route>
 
      {/* TEACHER nested routes (canonical under /teacher) */}
      {/* <Route path="/teacher" element={<TeacherDashboard />}>
        <Route index element={<TeacherOverview />} />
        <Route path="overview" element={<TeacherOverview />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="gradebook" element={<Gradebook />} /> */}
        {/* route alias: accept both /teacher/performance and old /teacher/performances */}
        {/* <Route path="performance" element={<Performances />} />
        <Route path="performances" element={<Performances />} />
        <Route path="alerts" element={<StudentAlerts />} />
        <Route path="students" element={<StudentList />} />
        <Route path="upload" element={<UploadData />} />
      </Route> */}
 
      {/* Redirect ALL legacy /teacher-dashboard/* links to /teacher/* equivalents */}
      <Route path="/teacher-dashboard/*" element={<RedirectLegacyTeacher />} />
<Route path="/teacher" element={<TeacherDashboard />}>
  ...
  <Route path="announcements" element={<TeacherAnnouncements />} />
  <Route path="announcements/create" element={<CreateAnnouncement />} />
</Route>
 
      {/* 404 fallback → teacher overview */}
      <Route path="*" element={<Navigate to="/teacher/overview" replace />} />
    </Routes>
  );
}
 
export default App;
