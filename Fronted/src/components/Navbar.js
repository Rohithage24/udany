import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
 import axios from "axios";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();


const handleLogout = async () => {
  try {
    await axios.get("http://localhost:5000/api/user/logout", {
      withCredentials: true, // IMPORTANT if using cookies
    });

    logout();

    navigate("/");
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

  return (
    <div className="sidebar-trigger-zone">
      <nav className="side-navbar">
        <div className="side-logo">
          <Link to="/" className="logo-link-vertical">
            <div className="logo-icon">🌱</div>
            <div className="logo-text-vertical">AGRI<span>TECH</span></div>
          </Link>
        </div>

        <div className="side-nav-links">
          <Link to="/" className={`side-nav-item ${location.pathname === "/" ? "active" : ""}`}>
            <span className="nav-icon">🏠</span>
            <span className="nav-label">Home</span>
          </Link>
          <Link to="/about" className={`side-nav-item ${location.pathname === "/about" ? "active" : ""}`}>
            <span className="nav-icon">📖</span>
            <span className="nav-label">About</span>
          </Link>
          
          {/* Universal Profile Link - Only visible if logged in */}
          {isAuthenticated && (
            <Link to="/profile" className={`side-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
              <span className="nav-icon">🧑‍🌾</span>
              <span className="nav-label">Profile</span>
            </Link>
          )}
        </div>

        <div className="side-auth-group">
          {isAuthenticated ? (
            <button onClick={handleLogout} className="side-btn-logout">
              Logout
            </button>
          ) : (
            <Link to="/login" className="side-btn-login">Login</Link>
          )}
        </div>
      </nav>
    </div>
  );
}

export default Navbar;