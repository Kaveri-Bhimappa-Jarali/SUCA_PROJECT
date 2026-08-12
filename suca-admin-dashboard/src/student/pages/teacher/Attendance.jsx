

import { useEffect, useState } from "react";

import { api } from "../../lib/api"; // ✅ centralized axios instance (http://localhost:8000/api/teacher)

import { auth } from "../../firebase";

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
 
import {

  FaExclamationTriangle,

  FaSortAmountDown,

  FaSortAmountUp,

} from "react-icons/fa";
 
export default function Attendance() {

  const [attendanceTrend, setAttendanceTrend] = useState([]);

  const [allAttendance, setAllAttendance] = useState([]);

  const [lowAttendance, setLowAttendance] = useState([]);

  const [loading, setLoading] = useState(true);

  const [sortOrder, setSortOrder] = useState("high"); // 'high' | 'low'

  const [error, setError] = useState("");
 
  useEffect(() => {

    // Watch auth state and fetch once when user is available

    const unsubscribe = onAuthStateChanged(auth, async (user) => {

      if (!user) {

        setError("Please sign in to view attendance.");

        setLoading(false);

        return;

      }
 
      try {

        setLoading(true);

        setError("");
 
        const token = await user.getIdToken(); // or getIdToken(true) to force refresh

        const headers = { Authorization: `Bearer ${token}` };
 
        const [trendRes, lowRes, allRes] = await Promise.all([

          api.get("/attendance", { headers }),

          api.get("/attendance-summary", { headers }),

          api.get("/attendance-all", { headers }),

        ]);
 
        setAttendanceTrend(trendRes.data?.attendance_trend ?? []);

        setLowAttendance(lowRes.data?.students ?? []);

        setAllAttendance(allRes.data?.students ?? []);

      } catch (err) {

        // helpful diagnostics in console

        console.error("Error fetching attendance data:", {

          message: err?.message,

          status: err?.response?.status,

          data: err?.response?.data,

        });

        setError(

          err?.response?.data?.detail ||

            "Unable to load attendance. Please try again."

        );

      } finally {

        setLoading(false);

      }

    });
 
    return () => unsubscribe();

  }, []);
 
  const toggleSort = () =>

    setSortOrder((prev) => (prev === "high" ? "low" : "high"));
 
  // Sorted copies (don’t mutate state)

  const sortedTrend = [...attendanceTrend].sort((a, b) =>

    sortOrder === "high"

      ? (b?.attendance ?? 0) - (a?.attendance ?? 0)

      : (a?.attendance ?? 0) - (b?.attendance ?? 0)

  );
 
  const sortedAll = [...allAttendance].sort((a, b) =>

    sortOrder === "high"

      ? (b?.attendance ?? 0) - (a?.attendance ?? 0)

      : (a?.attendance ?? 0) - (b?.attendance ?? 0)

  );
 
  if (loading) {

    return (
<div className="text-center text-gray-600 mt-10">

        Loading attendance analysis...
</div>

    );

  }
 
  return (
<div className="p-6">

      {/* Page Title */}
<h1 className="text-2xl font-bold text-blue-800 mb-6">

        📊 Attendance Insights
</h1>
 
      {/* Error Banner */}

      {error ? (
<div className="mb-4 rounded bg-red-50 text-red-700 p-3 border border-red-200">

          {error}
</div>

      ) : null}
 
      {/* Sorting Button */}
<div className="mb-4 flex items-center justify-end">
<button

          className="flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded shadow-sm hover:bg-blue-200"

          onClick={toggleSort}
>

          Sort Attendance{" "}

          {sortOrder === "high" ? (
<FaSortAmountDown className="ml-2" />

          ) : (
<FaSortAmountUp className="ml-2" />

          )}
</button>
</div>
 
      {/* Chart Section */}
<div className="bg-white rounded-lg p-6 shadow-sm mb-8 border-t-4 border-blue-600">
<h2 className="text-lg font-semibold text-blue-700 mb-4">

          Trend Overview (per student)
</h2>

        {sortedTrend.length > 0 ? (
<ResponsiveContainer width="100%" height={300}>
<LineChart data={sortedTrend}>
<CartesianGrid strokeDasharray="3 3" />
<XAxis dataKey="student" />
<YAxis domain={[0, 100]} />
<Tooltip />
<Line

                type="monotone"

                dataKey="attendance"

                stroke="#3b82f6"

                activeDot={{ r: 6 }}

              />
</LineChart>
</ResponsiveContainer>

        ) : (
<p className="text-gray-500 text-sm">No trend data available.</p>

        )}
</div>
 
      {/* All Students Attendance Table */}
<div className="bg-white rounded-lg p-6 shadow-sm mb-8 border-t-4 border-green-600">
<h2 className="text-lg font-semibold text-green-700 mb-4">

          All Students Attendance
</h2>

        {sortedAll.length > 0 ? (
<div className="overflow-x-auto">
<table className="min-w-full table-auto">
<thead className="text-left bg-gray-100 text-sm text-gray-600">
<tr>
<th className="py-2 px-4">Student Name</th>
<th className="py-2 px-4">Attendance %</th>
</tr>
</thead>
<tbody>

                {sortedAll.map((s, i) => (
<tr key={i} className="border-b text-sm text-gray-700">
<td className="py-2 px-4">{s?.name ?? "-"}</td>
<td className="py-2 px-4">

                      {typeof s?.attendance === "number"

                        ? `${s.attendance}%`

                        : "-"}
</td>
</tr>

                ))}
</tbody>
</table>
</div>

        ) : (
<p className="text-gray-500">No students found.</p>

        )}
</div>
 
      {/* Below Threshold Section */}
<div className="bg-white rounded-lg p-6 shadow-sm border-t-4 border-yellow-500">
<h2 className="text-lg font-semibold text-yellow-700 mb-4 flex items-center">
<FaExclamationTriangle className="mr-2 text-yellow-600" />

          Students Below 60% Attendance
</h2>
 
        {lowAttendance.length > 0 ? (
<div className="overflow-x-auto">
<table className="min-w-full table-auto">
<thead className="text-left bg-gray-100 text-sm text-gray-600">
<tr>
<th className="py-2 px-4">Student Name</th>
<th className="py-2 px-4">Attendance %</th>
<th className="py-2 px-4">Status</th>
</tr>
</thead>
<tbody>

                {lowAttendance.map((s, i) => (
<tr key={i} className="border-b text-sm text-gray-700">
<td className="py-2 px-4">{s?.name ?? "-"}</td>
<td className="py-2 px-4">

                      {typeof s?.attendance === "number"

                        ? `${s.attendance}%`

                        : "-"}
</td>
<td className="py-2 px-4">
<span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs">

                        Below Threshold
</span>
</td>
</tr>

                ))}
</tbody>
</table>
</div>

        ) : (
<p className="text-gray-500">

            🎉 No students under the 60% threshold!
</p>

        )}
</div>
</div>

  );

}

 