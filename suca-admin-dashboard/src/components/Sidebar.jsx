// import React from "react";
// import { Link } from "react-router-dom";

// export default function Sidebar() {
//   return (
//     <div className="w-64 bg-gray-800 text-white p-4 min-h-screen">
//       <h2 className="text-xl font-bold mb-6">SUCA Admin</h2>
//       <nav className="space-y-2">
//         <Link to="/admin" className="block hover:underline">Admin Dashboard</Link>
//       </nav>
//     </div>
//   );
// }
import { Link } from "react-router-dom";

const Sidebar = () => (
  <div className="hidden md:flex flex-col w-64 h-full bg-gray-800 text-white p-4 fixed">
    <h2 className="text-2xl font-bold mb-8">SUCA</h2>
    <nav className="space-y-4">
      <Link to="/">Dashboard</Link>
      <Link to="/users">Users</Link>
      <Link to="/settings">Settings</Link>
    </nav>
  </div>
);

export default Sidebar;
