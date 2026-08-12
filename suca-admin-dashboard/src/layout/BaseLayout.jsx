import NavBar from "../components/NavBar";
import Sidebar from "../components/Sidebar";

const BaseLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col md:flex-row">
    <Sidebar />
    <div className="flex-1 md:ml-64">
      <NavBar />
      <main className="p-4">{children}</main>
    </div>
  </div>
);

export default BaseLayout;
