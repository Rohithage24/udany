import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function DiseaseDetection() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle");
  const [backendImage, setBackendImage] = useState(null);
  const [result, setResult] = useState(null);

  // --- 120 Sparkles Background Logic ---
  const [sparkles, setSparkles] = useState([]);
  useEffect(() => {
    const newSparkles = Array.from({ length: 120 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 4 + 2}px`,
      delay: `${Math.random() * 5}s`,
      duration: `${Math.random() * 3 + 2}s`,
    }));
    setSparkles(newSparkles);
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setStatus("ready");
    }
  };

  const startScan = async () => {
    if (!file) return;

    setStatus("analyzing");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        "http://localhost:5000/api/disease/disease-report",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();
      console.log("Backend Response:", data);

      // data.imageUrl is the Cloudinary link for the 2nd box
      setBackendImage(data.imageUrl);

      // data.analysis contains {crop, disease, confidence, precautions, treatment}
      setResult(data.analysis);

      setStatus("result");

    } catch (err) {
      console.error(err);
      alert("AI Lab connection failed. Please check backend server.");
      setStatus("ready");
    }
  };

  return (
    <div className="analysis-page-container">
      <div className="analysis-bg-overlay"></div>
      <div className="sparkle-container">
        {sparkles.map((s) => (
          <div key={s.id} className="sparkle" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.duration }} />
        ))}
      </div>

      {status === "analyzing" && (
        <div className="scanning-overlay">
          <div className="scan-line"></div>
          <div className="scanning-content">
            <div className="dna-loader">🧬</div>
            <h3>AI Neural Pathogen Scan</h3>
            <p>Analyzing cellular structure and fungal patterns...</p>
          </div>
        </div>
      )}

      <section className="content-wrap">
        <div className="analysis-header">
          <span className="badge-ai">AI Plant Pathology Lab</span>
          <h1>Leaf <span className="text-highlight">Disease Detector</span></h1>
        </div>

        <div className={`photo-comparison-container ${status === 'result' ? 'split-active' : ''}`}>
          <div className={`photo-card-wrap ${status === 'result' ? 'is-split' : 'is-full'}`}>
            {!preview ? (
              <>
                <input type="file" onChange={handleFileChange} id="leafFile" hidden />
                <label htmlFor="leafFile" className="drop-label-full">
                  <div className="upload-icon-wrap">🍃</div>
                  <p className="upload-text">Upload Diseased Leaf Photo</p>
                </label>
              </>
            ) : (
              <div className="preview-container">
                <img src={preview} alt="User Sample" className="leaf-preview-img" />
                {status === 'ready' && (
                  <button className="btn-change" onClick={() => { setPreview(null); setStatus('idle'); }}>Change</button>
                )}
                <div className="side-label">Original Sample</div>
              </div>
            )}
          </div>


          {status === 'result' && (
            <div className="photo-card-wrap backend-side staggered-1">
              <div className="preview-container">
                <img src={backendImage} alt="AI Result" className="leaf-preview-img" />
                <div className="side-label neon">AI Diagnostic Map</div>
                <div className="scan-highlight-pulse"></div>
              </div>
            </div>
          )}
        </div>

        {status === "ready" && (
          <div className="button-center-container">
            <button className="btn-start-analysis" onClick={startScan}>Start AI Analysis ⚡</button>
          </div>
        )}

        {status !== "result" && (
          <div className="info-grid">
            <div className="info-item-premium staggered-1">
              <div className="info-icon">🔍</div>
              <h4>Disease ID</h4>
              <p>Detects fungal, viral, and bacterial pathogens using neural texture mapping technology.</p>
            </div>
            <div className="info-item-premium staggered-2">
              <div className="info-icon">🌱</div>
              <h4>Growth Impact</h4>
              <p>Calculates potential yield loss and provides real-time recovery statistics for your crops.</p>
            </div>
          </div>
        )}

        {status === 'result' && result && (
          <div className="analysis-results-wrapper">
            <div className="results-split-container">

              {/* LEFT COLUMN */}
              <div className="diagnostic-bullet-list">
                <h2 className="list-title staggered-1">Pathology Report:</h2>

                <div className="diag-bullet-item staggered-1">
                  <div className="bullet-dot"></div>
                  <p><strong>Identified Crop:</strong> {result.crop}</p>
                </div>

                <div className="diag-bullet-item staggered-2">
                  <div className="bullet-dot"></div>
                  <p><strong>Condition:</strong> <span className="text-highlight">{result.disease}</span></p>
                </div>

                <div className="diag-bullet-item staggered-3">
                  <div className="bullet-dot"></div>
                  <p>
                    <strong>AI Confidence:</strong>{" "}
                    {(result.confidence * 100).toFixed(2)}%
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="diagnostic-bullet-list">
                <h2 className="list-title staggered-2">Lab Recommendations:</h2>

                <div className="diag-bullet-item staggered-1">
                  <div className="bullet-dot" style={{ background: '#ccff33' }}></div>
                  <p><strong>Treatment:</strong> {result.treatment}</p>
                </div>

                <div className="diag-bullet-item staggered-2">
                  <div className="bullet-dot" style={{ background: '#ccff33' }}></div>
                  <p><strong>Precautions:</strong> {result.precaution}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default DiseaseDetection;