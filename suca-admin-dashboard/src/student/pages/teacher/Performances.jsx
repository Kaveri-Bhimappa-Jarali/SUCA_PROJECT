
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { auth } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, LineChart, Line, CartesianGrid, Legend
} from "recharts";

export default function Performance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please sign in to view performance data.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const token = await user.getIdToken();
        const res = await api.get("/performance-insights", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch {
        setError("Failed to load performance data.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="text-center mt-10">Loading performance data...</div>;
  if (error) return <div className="text-center mt-10 text-red-600">{error}</div>;
  if (!data) return null;

  // Safe extraction of top weak subject
  let topWeakSubject = "N/A";
  if (data.weak_subjects && typeof data.weak_subjects === "object" && Object.keys(data.weak_subjects).length > 0) {
    const sortedSubjects = Object.entries(data.weak_subjects).sort((a, b) => b[1] - a[1]);
    if (sortedSubjects[0] && sortedSubjects[0][0]) {
      topWeakSubject = sortedSubjects[0][0].replace(/_/g, " ");
    }
  }

  const full_scores = data.avg_scores || [];
  const top_students = Array.isArray(data.top_students) ? data.top_students : [];
  const low_performers = Array.isArray(data.low_performers) ? data.low_performers : [];
  const engagement_data = Array.isArray(data.engagement_data) ? data.engagement_data : [];
  const attendance_marks = Array.isArray(data.attendance_marks) ? data.attendance_marks : [];

  return (
    <div className="p-6 space-y-10">
      <h1 className="text-2xl font-bold text-blue-800 mb-6">📊 Performance Insights</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded shadow">
          <h4 className="text-blue-700 font-medium text-sm">📊 Avg Class Score</h4>
          <p className="text-2xl font-bold text-blue-900">{data.avg_class_score || 0}</p>
        </div>
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded shadow">
          <h4 className="text-green-700 font-medium text-sm">📈 Avg Engagement</h4>
          <p className="text-2xl font-bold text-green-900">{data.avg_engagement || 0}</p>
        </div>
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded shadow">
          <h4 className="text-yellow-700 font-medium text-sm">📅 Avg Attendance</h4>
          <p className="text-2xl font-bold text-yellow-900">{data.avg_attendance || 0}%</p>
        </div>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow">
          <h4 className="text-red-700 font-medium text-sm">📚 Top Weak Subject</h4>
          <p className="text-xl font-bold text-red-900 capitalize">{topWeakSubject}</p>
        </div>
      </div>

      {/* Average Score per Student */}
      <div className="bg-white rounded shadow p-4 border border-gray-100">
        <h2 className="text-lg font-semibold text-blue-700 mb-4">Average Score per Student</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={full_scores}>
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="average_score" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Engagement vs Score */}
      <div className="bg-white rounded shadow p-4 border border-gray-100">
        <h2 className="text-lg font-semibold text-blue-700 mb-4">Engagement vs Score</h2>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart>
            <XAxis type="number" dataKey="engagement_score" name="Engagement" />
            <YAxis type="number" dataKey="average_score" name="Score" domain={[0, 100]} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={engagement_data} fill="#10b981" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Attendance vs Score */}
      <div className="bg-white rounded shadow p-4 border border-gray-100">
        <h2 className="text-lg font-semibold text-blue-700 mb-4">Attendance vs Score</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={attendance_marks}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="attendance" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="average_score" stroke="#f59e0b" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top & Low Performers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded shadow p-4 border border-gray-100">
          <h2 className="text-lg font-semibold text-blue-700 mb-4">Top 5 Students</h2>
          <ul className="list-disc list-inside">
            {top_students.map((s, i) => (
              <li key={i}>{s.name} – <span className="font-semibold text-green-600">{s.average_score}</span></li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded shadow p-4 border border-gray-100">
          <h2 className="text-lg font-semibold text-blue-700 mb-4">Low 5 Students</h2>
          <ul className="list-disc list-inside">
            {low_performers.map((s, i) => (
              <li key={i}>{s.name} – <span className="font-semibold text-red-600">{s.average_score}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
