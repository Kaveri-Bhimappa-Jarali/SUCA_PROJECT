import { useEffect, useState } from 'react';
import {
  FaChalkboardTeacher, FaUsers, FaTasks,
  FaExclamationTriangle, FaChartLine, FaBell,
  FaCheckCircle, FaCalendarAlt, FaPlusCircle
} from 'react-icons/fa';
import axios from 'axios';
import { auth } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function TeacherOverview() {
  const [teacherData, setTeacherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setErrorMsg("Please sign in to access your dashboard.");
        setLoading(false);
        return;
      }

      try {
        const token = await user.getIdToken();

        // Sync user to backend MongoDB
        await axios.post('http://localhost:8000/api/teacher/sync-user', {}, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Fetch teacher overview data after sync
        const response = await axios.get("http://localhost:8000/api/teacher/overview", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTeacherData(response.data);
      } catch (error) {
        if (error.response) {
          setErrorMsg(`Server Error: ${error.response.status} ${error.response.statusText}`);
        } else if (error.request) {
          setErrorMsg("No response from server. Check if backend is running.");
        } else {
          setErrorMsg(error.message);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="text-center text-gray-600 mt-10">Loading your dashboard...</div>;
  }

  if (errorMsg) {
    return <div className="text-center text-red-600 mt-10">{errorMsg}</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-blue-800 mb-6">
        Welcome Back, {teacherData.name || "Teacher"}
      </h1>

      {/* Overview Cards */}
      <div className="bg-white rounded-lg p-5 shadow-sm mb-6 border-l-4 border-blue-600">
        <div className="flex flex-col md:flex-row gap-4 text-gray-600">
          <div className="flex items-center">
            <FaChalkboardTeacher className="mr-2 text-blue-600" />
            {teacherData.assigned_classes?.length ?? 0} classes
          </div>
          <div className="flex items-center">
            <FaUsers className="mr-2 text-blue-600" />
            {teacherData.total_students ?? 0} students
          </div>
          <div className="flex items-center">
            <FaTasks className="mr-2 text-blue-600" />
            5 upcoming assignments
          </div>
        </div>
      </div>

      {/* Risk Summary & Class Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Risk Summary */}
        <div className="bg-white rounded-lg p-5 shadow-sm border-t border-blue-100">
          <h2 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
            <FaExclamationTriangle className="mr-2 text-blue-600" /> Risk Summary
          </h2>
          <ul className="space-y-3">
            <li className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span>High Risk</span>
              <span className="text-red-600 font-medium">{teacherData.risk_summary?.high ?? 0}</span>
            </li>
            <li className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span>Medium Risk</span>
              <span className="text-yellow-600 font-medium">{teacherData.risk_summary?.medium ?? 0}</span>
            </li>
            <li className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span>Low Risk</span>
              <span className="text-green-600 font-medium">{teacherData.risk_summary?.low ?? 0}</span>
            </li>
          </ul>
        </div>

        {/* Class Performance */}
        <div className="bg-white rounded-lg p-5 shadow-sm border-t border-blue-100">
          <h2 className="text-lg font-semibold text-blue-700 mb-4 flex items-center">
            <FaChartLine className="mr-2 text-blue-600" /> Class Performance
          </h2>
          <div className="flex items-center mb-3">
            <span className="text-xl font-bold mr-2 text-blue-800">
              {teacherData.avg_cgpa ?? '--'}
            </span>
            <span className="text-gray-600">Average CGPA</span>
          </div>
          <div className="flex items-center">
            <span className="text-xl font-bold mr-2 text-green-600">
              {teacherData.top_performer ?? '--'}
            </span>
            <span className="text-gray-600">Top Performer</span>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg p-5 shadow-sm border-t border-blue-100">
        <h2 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
          <FaBell className="mr-2 text-blue-600" /> Recent Activity
        </h2>
        {teacherData.activity?.length > 0 ? (
          teacherData.activity.map((item, index) => (
            <div key={index} className="flex mb-4 pb-4 border-b border-gray-200">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-4">
                {item.icon === "graded" ? <FaCheckCircle /> : item.icon === "attendance" ? <FaCalendarAlt /> : <FaPlusCircle />}
              </div>
              <div>
                <h3 className="font-medium mb-1">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.timestamp}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No recent activity found.</p>
        )}
      </div>
    </div>
  );
}
