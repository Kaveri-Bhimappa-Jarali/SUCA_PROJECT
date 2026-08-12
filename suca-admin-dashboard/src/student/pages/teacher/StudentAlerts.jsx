import { useEffect, useState } from 'react';
import axios from 'axios';
import { auth } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { FaBell, FaExclamationTriangle } from 'react-icons/fa';

export default function StudentAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;

      try {
        const token = await user.getIdToken();
        const res = await axios.get("http://localhost:8000/api/teacher/student-alerts", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setAlerts(res.data.alerts || []);
        if (res.data.alerts?.length > 0) setShowToast(true);
        // Auto-hide toast after 5 seconds
        setTimeout(() => setShowToast(false), 5000);
      } catch (err) {
        console.error("Error fetching student alerts:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const getColorClasses = (reason) => {
    switch (reason) {
      case 'Critical':
        return { bg: 'bg-red-100', border: 'border-red-500', text: 'text-red-700', toast: 'bg-red-100 border-red-500 text-red-800' };
      case 'Warning':
        return { bg: 'bg-yellow-100', border: 'border-yellow-500', text: 'text-yellow-700', toast: 'bg-yellow-100 border-yellow-500 text-yellow-800' };
      default:
        return { bg: 'bg-green-100', border: 'border-green-500', text: 'text-green-700', toast: 'bg-green-100 border-green-500 text-green-800' };
    }
  };

  return (
    <div className="p-6 relative">
      <h2 className="text-2xl font-bold text-red-600 mb-4 flex items-center">
        <FaBell className="mr-2" /> Student Alerts
      </h2>

      {showToast && alerts.length > 0 && (
        <div className={`absolute top-4 right-6 p-3 rounded shadow-md z-50 ${getColorClasses(alerts[0].reason).toast}`}>
          ⚠️ {alerts.length} students need your attention
        </div>
      )}

      {loading ? (
        <p>Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <p className="text-gray-600"> No critical alerts found.</p>
      ) : (
        <ul className="space-y-4">
          {alerts.map((alert, index) => {
            const color = getColorClasses(alert.reason);

            return (
              <li
                key={index}
                className={`${color.bg} border-l-4 ${color.border} p-4 rounded shadow-sm flex justify-between items-center`}
              >
                <div>
                  <h3 className={`${color.text} font-semibold flex items-center`}>
                    <FaExclamationTriangle className="mr-2" /> {alert.name}
                  </h3>
                  <p className="text-sm text-gray-700">
                    CGPA: {alert.cgpa} | Attendance: {alert.attendance}%
                  </p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded ${color.text} bg-opacity-20`}>
                  {alert.reason}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
