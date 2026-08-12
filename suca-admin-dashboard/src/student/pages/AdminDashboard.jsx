import React from 'react';

const AdminDashboard = () => {
  return (
   <div className="p-6 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-xl shadow-md text-white text-center">
      <h1 className="text-2xl font-bold mb-2">Tailwind CSS is Working!</h1>
      <p className="text-sm">This block uses multiple Tailwind utility classes.</p>
      <button className="mt-4 px-4 py-2 bg-white text-purple-700 font-semibold rounded hover:bg-gray-100 transition">
        Test Button
      </button>
    </div>

  );
};

export default AdminDashboard;
