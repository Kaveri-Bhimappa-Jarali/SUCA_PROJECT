
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { auth } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please sign in to view student list.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };
        const response = await api.get("/students", { headers });
        setStudents(response.data.students || []);
      } catch {
        setError("Failed to load students.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const toggleSortOrder = () => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));

  const filteredStudents = students
    .filter(
      (s) =>
        s.userId?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sortOrder === "asc"
        ? (a.cgpa ?? 0) - (b.cgpa ?? 0)
        : (b.cgpa ?? 0) - (a.cgpa ?? 0)
    );

  if (loading) {
    return <div className="text-center text-gray-600 mt-10">Loading student data...</div>;
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4 text-blue-800">Student List</h2>
      {error && <div className="mb-4 text-red-600">{error}</div>}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-3">
        <input
          type="text"
          placeholder="Search by ID..."
          className="border px-3 py-2 rounded w-full md:w-1/3"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow"
          onClick={toggleSortOrder}
          title="Toggle Sort Order by CGPA"
        >
          Sort by CGPA {sortOrder === "asc" ? "↑" : "↓"}
        </button>
      </div>

      {filteredStudents.length === 0 ? (
        <p className="text-center text-gray-600">No students found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded shadow-sm border border-gray-200 text-left text-gray-700">
            <thead className="bg-blue-100 text-blue-800 font-semibold">
              <tr>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Attendance %</th>
                <th className="px-4 py-3">Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-3">{s.userId}</td>
                  <td className="px-4 py-3">{s.cgpa ?? 0}</td>
                  <td className="px-4 py-3">{s.attendance ?? 0}%</td>
                  <td
                    className={`px-4 py-3 font-semibold ${
                      s.risk_level === "high"
                        ? "text-red-600"
                        : s.risk_level === "medium"
                        ? "text-yellow-600"
                        : "text-green-600"
                    }`}
                  >
                    {s.risk_level}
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

