import Sidebar from "./components/Sidebar";
import { Outlet } from "react-router-dom";

export default function StudentLayout() {
  return (
    <div className="dashboard-container">
      <Sidebar basePath="/student" />
      <div className="dashboard-content">
        <Outlet />
      </div>
    </div>
  );
}