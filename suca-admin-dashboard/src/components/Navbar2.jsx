import { useState } from "react";
import { useNavigate } from "react-router-dom";

// ---------- Tiny icon helper ----------
const Icon = ({ path, className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
  </svg>
);

// CSS styles for the navbar
const navbarStyles = `
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%);
  background-size: 200% 200%;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 2rem;
  z-index: 1000;
  box-sizing: border-box;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), 
              0 0 0 1px rgba(255, 255, 255, 0.05),
              0 4px 20px rgba(147, 197, 253, 0.1);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(147, 197, 253, 0.2);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  height: 64px;
}

.navbar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.6), transparent);
}

.logo {
  font-size: 1.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff 0%, #93c5fd 50%, #c4b5fd 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  text-shadow: 0 0 20px rgba(147, 197, 253, 0.4);
  position: relative;
  z-index: 2;
}

.logo::before {
  content: '';
  position: absolute;
  inset: -4px;
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(196, 181, 253, 0.1) 100%);
  border-radius: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.logo:hover {
  transform: scale(1.08);
  filter: brightness(1.3);
}

.logo:hover::before {
  opacity: 1;
}

/* Wraps nav links and button together */
.nav-right {
  display: flex;
  align-items: center;
  gap: 2rem;
  position: relative;
  z-index: 2;
}

/* Navigation links */
.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-links a {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  overflow: hidden;
}

.nav-links a::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #93c5fd 0%, #c4b5fd 50%, #ddd6fe 100%);
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-links a::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(196, 181, 253, 0.1) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 8px;
}

.nav-links a:hover {
  color: #93c5fd;
  transform: translateY(-2px);
  text-shadow: 0 0 12px rgba(147, 197, 253, 0.6);
}

.nav-links a:hover::before {
  width: 100%;
}

.nav-links a:hover::after {
  opacity: 1;
}

/* Enhanced Logout button */
.login-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #3b82f6 100%);
  background-size: 200% 200%;
  border: none;
  padding: 0.75rem 1.5rem;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3),
              0 0 0 1px rgba(147, 197, 253, 0.2);
  position: relative;
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.login-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.6s ease;
}

.login-btn:hover {
  background-position: 100% 0;
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.5), 
              0 0 0 1px rgba(255, 255, 255, 0.2),
              0 0 20px rgba(147, 197, 253, 0.3);
}

.login-btn:hover::before {
  left: 100%;
}

.login-btn:active {
  transform: translateY(-1px) scale(0.98);
}

/* Mobile hamburger */
.hamburger {
  display: none;
  cursor: pointer;
  padding: 0.75rem;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(196, 181, 253, 0.1) 100%);
  border: 1px solid rgba(147, 197, 253, 0.2);
  position: relative;
  z-index: 3;
}

.hamburger:hover {
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.2) 0%, rgba(196, 181, 253, 0.2) 100%);
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(147, 197, 253, 0.3);
}

.hamburger.active {
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.3) 0%, rgba(196, 181, 253, 0.3) 100%);
}

.hamburger-icon {
  width: 1.5rem;
  height: 1.2rem;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.hamburger-icon span {
  display: block;
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, #ffffff 0%, #93c5fd 100%);
  border-radius: 1px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: center;
}

.hamburger:hover .hamburger-icon span {
  background: linear-gradient(90deg, #93c5fd 0%, #c4b5fd 100%);
  box-shadow: 0 0 8px rgba(147, 197, 253, 0.5);
}

.hamburger.active .hamburger-icon span:nth-child(1) {
  transform: rotate(45deg) translate(5px, 5px);
}

.hamburger.active .hamburger-icon span:nth-child(2) {
  opacity: 0;
  transform: translateX(20px);
}

.hamburger.active .hamburger-icon span:nth-child(3) {
  transform: rotate(-45deg) translate(7px, -6px);
}

/* Mobile dropdown */
.mobile-dropdown {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.98) 0%, rgba(30, 58, 138, 0.98) 50%, rgba(15, 23, 42, 0.98) 100%);
  backdrop-filter: blur(25px);
  border-top: 1px solid rgba(147, 197, 253, 0.3);
  border-bottom: 1px solid rgba(147, 197, 253, 0.2);
  padding: 1.5rem 2rem;
  flex-direction: column;
  gap: 0.5rem;
  font-weight: 500;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4),
              0 0 50px rgba(147, 197, 253, 0.1);
  animation: slideDown 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.mobile-dropdown a {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  padding: 1rem 1.5rem;
  border-radius: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  font-weight: 500;
  border: 1px solid transparent;
}

.mobile-dropdown a::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.2), transparent);
  transition: left 0.4s ease;
}

.mobile-dropdown a::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 3px;
  height: 100%;
  background: linear-gradient(180deg, #3b82f6 0%, #93c5fd 100%);
  transform: scaleY(0);
  transition: transform 0.3s ease;
  border-radius: 0 2px 2px 0;
}

.mobile-dropdown a:hover {
  color: #93c5fd;
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%);
  transform: translateX(8px);
  border-color: rgba(147, 197, 253, 0.3);
  box-shadow: 0 4px 12px rgba(147, 197, 253, 0.2);
}

.mobile-dropdown a:hover::before {
  left: 100%;
}

.mobile-dropdown a:hover::after {
  transform: scaleY(1);
}

/* Enhanced Mobile Logout button */
.mobile-login {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #3b82f6 100%);
  background-size: 200% 200%;
  border: none;
  padding: 1rem 1.5rem;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3),
              0 0 0 1px rgba(147, 197, 253, 0.2);
  position: relative;
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: 100%;
  margin-top: 1rem;
  text-align: center;
}

.mobile-login::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.6s ease;
}

.mobile-login:hover {
  background-position: 100% 0;
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4), 
              0 0 0 1px rgba(255, 255, 255, 0.2),
              0 0 15px rgba(147, 197, 253, 0.3);
}

.mobile-login:hover::before {
  left: 100%;
}

.mobile-login:active {
  transform: translateY(0) scale(0.98);
}

/* Mobile overlay */
.mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.5) 0%, rgba(15, 23, 42, 0.3) 100%);
  z-index: 0;
  backdrop-filter: blur(4px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Responsive */
@media (max-width: 768px) {
  .nav-right {
    display: none;
  }
  
  .hamburger {
    display: flex;
  }
  
  .mobile-dropdown {
    display: flex;
  }
  
  .navbar {
    padding: 1rem 1.5rem;
  }
  
  .logo {
    font-size: 1.25rem;
  }
}

@media (max-width: 480px) {
  .navbar {
    padding: 0.75rem 1rem;
  }
  
  .logo {
    font-size: 1.1rem;
  }
  
  .mobile-dropdown {
    padding: 1rem;
  }
  
  .mobile-dropdown a {
    padding: 0.75rem 1rem;
  }
  
  .mobile-login {
    padding: 0.75rem 1rem;
    font-size: 0.8rem;
  }
}

/* Focus states for accessibility */
.nav-links a:focus,
.login-btn:focus,
.hamburger:focus,
.mobile-dropdown a:focus,
.mobile-login:focus {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
  border-radius: 6px;
}

/* Loading animation for the gradient */
@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.navbar {
  animation: gradientShift 10s ease-in-out infinite;
}

/* Smooth transitions for better UX */
* {
  -webkit-tap-highlight-color: transparent;
}

.navbar * {
  will-change: transform, opacity;
}

/* Enhanced hover states */
@media (hover: hover) {
  .nav-links a:hover,
  .mobile-dropdown a:hover {
    will-change: transform;
  }
}
`;

// ---------- Navbar component ----------
export default function AdminNavbar({ onMenu }) {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (onMenu) onMenu();
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const logout = () => {
    // Clear both admin JWT and any legacy token keys.
    localStorage.removeItem("admin_access_token");
    localStorage.removeItem("idToken");
    localStorage.removeItem("token");
    localStorage.removeItem("dashboard");
    localStorage.removeItem("accountRole");
    localStorage.removeItem("sucarole");
    localStorage.removeItem("suca:role");
    localStorage.removeItem("sucauser");
    localStorage.removeItem("auth");
    navigate("/login", { replace: true });
    closeMobileMenu();
  };

  return (
    <>
      <style>{navbarStyles}</style>
      <nav className="navbar">
        <div className="logo">SUCA</div>
        {/* <div className="hidden sm:block text-white/80">• Administrator</div> */}

        {/* Desktop Navigation */}
        <div className="nav-right">
          <button
            onClick={logout}
            className="login-btn"
          >
            Logout
          </button>
        </div>

        {/* Mobile Hamburger Menu */}
        <div
          className={`hamburger ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              toggleMobileMenu();
            }
          }}
        >
          <div className="hamburger-icon">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="mobile-dropdown">
            <button
              onClick={logout}
              className="mobile-login"
            >
              Logout
            </button>
          </div>
        )}

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div
            className="mobile-overlay"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
        )}
      </nav>
    </>
  );
}