import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import SoilAnalysis from "./pages/SoilAnalysis";
import DiseaseDetection from "./pages/DiseaseDetection";
import GovernmentSchemes from "./pages/GovernmentSchemes";
import Profile from "./pages/Profile";
import "./styles/global.css";
import CropRecomndation from "./pages/CropRecomndation";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="auth-lock-overlay">
        <div className="auth-lock-card">
          <div className="lock-icon">🔒</div>
          <h2>Access Restricted</h2>
          <p>Please login to your farmer account to view this analytics module.</p>
          <Link to="/login" className="side-btn-signup" style={{display: 'block', textDecoration: 'none'}}>Login Now</Link>
          <Link to="/" style={{marginTop: '15px', display: 'block', color: '#ccff33', textDecoration: 'none'}}>Back to Home</Link>
        </div>
      </div>
    );
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/disease" element={<DiseaseDetection />} />
        <Route path="/crop-recommendation" element={<CropRecomndation />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/soil" element={<ProtectedRoute><SoilAnalysis /></ProtectedRoute>} />
        <Route path="/schemes" element={<ProtectedRoute><GovernmentSchemes /></ProtectedRoute>} />
       
      </Routes>
    </BrowserRouter>
  );
}

export default App;