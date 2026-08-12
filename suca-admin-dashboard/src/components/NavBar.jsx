import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white shadow-2xl w-full h-16 fixed top-0 left-0 z-50">
      {/* Full Navbar */}
      <nav className="w-full h-full px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="text-xl font-bold text-white hover:text-blue-300 transition-colors duration-300 cursor-pointer">
          SUCA
        </div>
   
        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-6 font-medium text-sm">
          <button
            type="button"
            className="hover:text-blue-300 transition-all duration-300 hover:scale-105 relative group"
          >
            Home
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-300 to-purple-300 transition-all duration-300 group-hover:w-full"></span>
          </button>
          <a 
            href="/about" 
            className="hover:text-blue-300 transition-all duration-300 hover:scale-105 relative group"
          >
            About
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-300 to-purple-300 transition-all duration-300 group-hover:w-full"></span>
          </a>
          <button
            type="button"
            className="hover:text-blue-300 transition-all duration-300 hover:scale-105 relative group"
          >
            Contact
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-300 to-purple-300 transition-all duration-300 group-hover:w-full"></span>
          </button>
          <Link to="/login">
            <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl hover:scale-105 transition-all duration-300 text-sm font-medium">
              Login
            </button>
          </Link>
        </div>

        {/* Hamburger for Mobile */}
        <div className="md:hidden">
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="focus:outline-none p-2 rounded-lg hover:bg-slate-800/50 transition-colors duration-300"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden px-6 pb-4 pt-2 space-y-2 font-medium text-sm bg-gradient-to-r from-slate-800 to-blue-800 border-t border-slate-600/50">
          <button
            type="button"
            className="block py-2 px-3 rounded-lg hover:text-blue-300 hover:bg-slate-700/50 transition-all duration-300"
          >
            Home
          </button>
          <a 
            href="/about" 
            className="block py-2 px-3 rounded-lg hover:text-blue-300 hover:bg-slate-700/50 transition-all duration-300"
          >
            About
          </a>
          <button
            type="button"
            className="block py-2 px-3 rounded-lg hover:text-blue-300 hover:bg-slate-700/50 transition-all duration-300"
          >
            Contact
          </button>
          <Link to="/login">
            <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-500 hover:to-purple-500 hover:shadow-xl transition-all duration-300 text-sm font-medium mt-2">
              Login
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default Navbar;
