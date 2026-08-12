
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { auth } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";

export default function Gradebook() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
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
        const response = await api.get("/gradebook", { headers });
        setGrades(response.data?.students ?? []);
      } catch (err) {
        console.error("Error fetching gradebook data:", err);
        setError(err?.response?.data?.detail || "Unable to load gradebook. Please try again.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="text-center text-gray-600 mt-10">Loading gradebook...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-blue-800 mb-6">📘 Gradebook</h1>
      {error && (
        <div className="mb-4 rounded bg-red-50 text-red-700 p-3 border border-red-200">{error}</div>
      )}

      {grades.length === 0 ? (
        <p className="text-gray-500 text-center">No students found in your classes.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
          <table className="min-w-full text-sm text-gray-700">
            <thead className="bg-blue-50">
              <tr>
                <th className="p-3 text-left">Student ID</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">AI Score</th>
                <th className="p-3 text-left">AI Grade</th>
                <th className="p-3 text-left">Java Score</th>
                <th className="p-3 text-left">Java Grade</th>
                <th className="p-3 text-left">DBMS Score</th>
                <th className="p-3 text-left">DBMS Grade</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((s, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3">{s.userId}</td>
                  <td className="p-3">{s.name}</td>
                  <td className="p-3">{s.ai_score}</td>
                  <td className={`p-3 ${["C","D","F"].includes(s.ai_grade) ? "text-red-600 font-bold" : ""}`}>
                    {s.ai_grade}
                  </td>
                  <td className="p-3">{s.java_score}</td>
                  <td className={`p-3 ${["C","D","F"].includes(s.java_grade) ? "text-red-600 font-bold" : ""}`}>
                    {s.java_grade}
                  </td>
                  <td className="p-3">{s.dbms_score}</td>
                  <td className={`p-3 ${["C","D","F"].includes(s.dbms_grade) ? "text-red-600 font-bold" : ""}`}>
                    {s.dbms_grade}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
        </div>
      )}
    </div>
  );
}
