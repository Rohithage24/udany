import React, { useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';



function CropRecomndation() {

  const navigate = useNavigate();

  const { authId } = useAuth();



  const [file, setFile] = useState(null);

  const [status, setStatus] = useState('idle'); // idle | ready | analyzing | result | error

  const [isDragging, setIsDragging] = useState(false);

  const [recomData, setRecomData] = useState(null);

  const [history, setHistory] = useState([]);

  const [analysisStep, setAnalysisStep] = useState(''); // For showing progress messages

  const [errorMsg, setErrorMsg] = useState('');

  const [report , setReport] = useState([])



  useEffect(() => {

    const savedHistory = localStorage.getItem(`crop_history_${authId}`);

    if (savedHistory) {

      setHistory(JSON.parse(savedHistory));

    }

  }, [authId]);



  const handleDragOver = e => { e.preventDefault(); setIsDragging(true); };

  const handleDragLeave = () => { setIsDragging(false); };



  const handleDrop = e => {

    e.preventDefault();

    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];

    if (droppedFile) processFile(droppedFile);

  };



  const handleFileChange = e => {

    const selectedFile = e.target.files[0];

    if (selectedFile) processFile(selectedFile);

  };



  const processFile = (selectedFile) => {

    setFile(selectedFile);

    setStatus('ready');

    setErrorMsg('');

  };



  const handleSaveToDashboard = () => {

    if (recomData) {

      const newEntry = {

        ...recomData,

        id: Date.now(),

        date: new Date().toLocaleDateString()

      };

      const updatedHistory = [newEntry, ...history].slice(0, 6);

      setHistory(updatedHistory);

      localStorage.setItem(`crop_history_${authId}`, JSON.stringify(updatedHistory));

      alert("Recommendation saved to your dashboard!");

    }

  };



  // ─── STEP 1: Upload soil image ───────────────────────────────────────────────

  const uploadSoilReport = async () => {

    const formData = new FormData();

    formData.append('report_image', file);

    formData.append('authID', authId);



    const res = await fetch('http://localhost:5000/api/soil/soil-Report', {

      method: 'POST',

      body: formData,

    });

  //   const data = await res.json();

  // console.log("Fertilizer Recommendation:", data);

   

    if (!res.ok) {

      const err = await res.json().catch(() => ({}));

      throw new Error(err.message || `Soil report failed (${res.status})`);

    }



    return res.json(); // soil report payload

  };



  // ─── STEP 2: Get crop recommendation ────────────────────────────────────────

  const fetchCropRecommendation = async () => {

    const body = {

      authId,

      temperature: 28.5,

      humidity: 65,

      rainfall: 800,

      season: 'kharif',

    };



    const res = await fetch('http://localhost:5000/api/recMCrop/crop', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(body),

    });

  //    const data = await res.json();

  // console.log("Fertilizer Recommendation:", data);



    if (!res.ok) {

      const err = await res.json().catch(() => ({}));

      throw new Error(err.message || `Crop recommendation failed (${res.status})`);

    }



    return res.json(); // crop recommendation payload

  };



  // ─── STEP 3: Get fertilizer recommendation ───────────────────────────────────

  const fetchFertilizerRecommendation = async () => {

    const body = { authId };



    const res = await fetch('http://localhost:5000/api/recMCrop/fertilizer', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(body),

    });



  //    const data = await res.json();

  // console.log("Fertilizer Recommendation:", data);





    if (!res.ok) {

      const err = await res.json().catch(() => ({}));

      throw new Error(err.message || `Fertilizer recommendation failed (${res.status})`);

    }



    return res.json(); // fertilizer payload

  };



  // ─── Main orchestrator ───────────────────────────────────────────────────────

  const startAnalysis = async () => {

    setStatus('analyzing');

    setErrorMsg('');



    try {

      // Step 1 – soil report

      setAnalysisStep('Uploading soil data & scanning image…');

      const soilData = await uploadSoilReport();



      // Step 2 – crop recommendation

      setAnalysisStep('Running crop intelligence model…');

      const cropData = await fetchCropRecommendation();



      // Step 3 – fertilizer recommendation

      setAnalysisStep('Generating fertilizer strategy…');

      const fertData = await fetchFertilizerRecommendation();





      console.log("soilData",soilData);

      console.log("cropData",cropData);

      console.log("fertData",fertData);

     

     

     



      // ── Merge all three payloads into a single display object ──────────────

      // Adjust field names below to match whatever your API actually returns.

      const merged = {

  // ✅ Crop (correct path)

  mainCrop:

    cropData?.recommendation?.recommended_crop ||

    soilData?.predictionDoc?.prediction?.recommended_crop ||

    'N/A',



  confidence:

    cropData?.recommendation?.status === 'success' ? '90%' : 'N/A',



  // ✅ Soil type (optional fallback)

  soilType: 'Soil Analysis Based',



  climateMatch: 'Good',



  aiLogic:

    soilData?.predictionDoc?.prediction?.status || 'AI processed successfully',



  marketTrend: 'Stable',

  bestMonth: 'Seasonal',



  // ✅ Soil metrics (REAL DATA)

  metrics: {

    ph: soilData?.predictionDoc?.soilData?.ph?.value || 'N/A',

    nitrogen: soilData?.predictionDoc?.soilData?.N?.value || 'N/A',

    phosphorus: soilData?.predictionDoc?.soilData?.P?.value || 'N/A',

    potassium: soilData?.predictionDoc?.soilData?.K?.value || 'N/A',

    organic: soilData?.predictionDoc?.soilData?.oc?.value || 'N/A',

    ec: soilData?.predictionDoc?.soilData?.ec?.value || 'N/A',

  },



  // ✅ Fertilizer recommendations (REAL ARRAY)

  tasks:

    fertData?.data?.fertilizer_recommendation || [],



  // ✅ Keep raw data

  _raw: { soilData, cropData, fertData },

};



      setRecomData(merged);

      setStatus('result');

    } catch (err) {

      console.error('Analysis error:', err);

      setErrorMsg(err.message || 'Something went wrong. Please try again.');

      setStatus('error');

    }

  };



  const handleNewReport = () => {

    setFile(null);

    setRecomData(null);

    setStatus('idle');

    setErrorMsg('');

    setAnalysisStep('');

  };



  return (

    <div className='analysis-page-container'>



      <div className='analysis-bg-overlay'>

        <div className='white-base'></div>

      </div>



      <section className='content-wrap'>

        <div className='analysis-header' style={{ marginBottom: '40px' }}>

          <div className='id-badge-container'>

            <span className='badge-ai dark-badge-premium'>

              <span className='pulse-dot'></span>

              LAB NODE: {authId || 'GUEST_USER'}

            </span>

          </div>

          <h1 className="dark-title">Smart <span className='text-highlight-dark'>Agriculture</span> Engine</h1>

          <p className="subtitle-dark">Precision soil mapping and crop forecasting system</p>

        </div>



        {/* ── Upload + feature blocks (hidden once result is shown) ─────────── */}

        {status !== 'result' && (

          <>

            <div className="system-features-grid">

              <div className="feature-item">

                <span className="feat-icon">🧬</span>

                <h4>Genomic Pairing</h4>

                <p>Matches soil DNA with high-yield seed varieties.</p>

              </div>

              <div className="feature-item">

                <span className="feat-icon">📈</span>

                <h4>Market Sync</h4>

                <p>Real-time price forecasting for your region.</p>

              </div>

              <div className="feature-item">

                <span className="feat-icon">☁️</span>

                <h4>Climate Mesh</h4>

                <p>Hyper-local weather pattern analysis.</p>

              </div>

            </div>



            <div

              className={`upload-hub-premium ${isDragging ? 'drag-active' : ''}`}

              onDragOver={handleDragOver}

              onDragLeave={handleDragLeave}

              onDrop={handleDrop}

            >

              <div className="hub-inner-border">

                <input type='file' onChange={handleFileChange} id='soilFile' hidden />

                <label htmlFor='soilFile' className='hub-label'>

                  <div className='hub-visual'>

                    <div className={`icon-circle-premium ${file ? 'success-dark' : ''}`}>

                      {file ? '📊' : '🔬'}

                    </div>

                  </div>

                  <div className='hub-text-content dark-text'>

                    {file ? <h3>{file.name}</h3> : <h3>Initialize Soil Scan</h3>}

                    <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Supports PDF, CSV or JPG Lab Reports</p>

                  </div>

                  {!file && <span className='hub-btn-browse-premium'>Select Report</span>}

                </label>

              </div>

            </div>



            <div className="process-steps-container">

              <div className="step">

                <div className="step-num">01</div>

                <p>Upload Lab Data</p>

              </div>

              <div className="step-line"></div>

              <div className="step">

                <div className="step-num">02</div>

                <p>AI Processing</p>

              </div>

              <div className="step-line"></div>

              <div className="step">

                <div className="step-num">03</div>

                <p>Yield Prediction</p>

              </div>

            </div>

          </>

        )}



        {/* ── Ready: show analysis button ───────────────────────────────────── */}

        {status === 'ready' && (

          <div className='button-center-container'>

            <button className='btn-start-analysis dark-btn-glow animate-bounce-in' onClick={startAnalysis}>

              Generate Intelligence Report ⚡

            </button>

          </div>

        )}



        {/* ── Analyzing: progress indicator ────────────────────────────────── */}

        {status === 'analyzing' && (

          <div className='button-center-container' style={{ flexDirection: 'column', gap: '16px' }}>

            <div className='analyzing-spinner'>⏳</div>

            <p className='analyzing-step-label'>{analysisStep}</p>

          </div>

        )}



        {/* ── Error state ───────────────────────────────────────────────────── */}

        {status === 'error' && (

          <div className='error-banner' style={{ textAlign: 'center', marginTop: '24px' }}>

            <p style={{ color: '#c0392b', fontWeight: 600 }}>⚠️ {errorMsg}</p>

            <button className='btn-discard' style={{ marginTop: '16px' }} onClick={handleNewReport}>

              Try Again

            </button>

          </div>

        )}



        {/* ── Result ───────────────────────────────────────────────────────── */}

        {status === 'result' && recomData && (

          <div className='analysis-results-wrapper'>

            <div className='crop-suggestion-card-premium'>

              <div className='crop-info-left'>

                <span className='prediction-label'>PRIMARY RECOMMENDATION</span>

                <h2 className='crop-name-gradient'>{recomData.mainCrop}</h2>

                <div className='match-stats'>

                  <span className="match-score-text">{recomData.confidence} Suitability Score</span>

                  <div className='match-bar-container'>

                    <div className='match-bar-fill' style={{ width: recomData.confidence }}></div>

                  </div>

                </div>

              </div>

              <div className='crop-icon-mega-dark'>🌾</div>

            </div>



            <div className="main-data-grid">

              <div className='report-grid-left'>

                <div className="section-header-flex">

                  <h5 className="section-tag-modern">Biochemical Soil Profile</h5>

                  <div className="live-status-pill">LIVE SENSOR DATA</div>

                </div>



                <div className='biometric-grid'>

                  {Object.entries(recomData.metrics).map(([key, value]) => {

                    const isCritical = key.toLowerCase().includes('ph') || key.toLowerCase().includes('moisture');

                    return (

                      <div className={`bio-sensor-card ${isCritical ? 'accent-glow' : ''}`} key={key}>

                        <div className="sensor-top">

                          <span className='s-label'>{key}</span>

                          <div className="s-status-dot"></div>

                        </div>

                        <div className="sensor-value-wrap">

                          <h4 className="s-value">{value}</h4>

                        </div>

                        <div className="sensor-visual">

                          <div className="s-bar-bg">

                            <div className="s-bar-fill" style={{ width: '75%' }}></div>

                          </div>

                          <span className="s-reading-tag">OPTIMAL</span>

                        </div>

                      </div>

                    );

                  })}

                </div>

              </div>



              <div className="market-analysis-card">

                <h5 className="section-small-title">Market Insight</h5>

                <div className="insight-row">

                  <span>Price Trend:</span> <strong style={{ color: '#1e7e34' }}>{recomData.marketTrend}</strong>

                </div>

                <div className="insight-row">

                  <span>Peak Harvest:</span> <strong>{recomData.bestMonth}</strong>

                </div>

                <div className="task-list">

                  {recomData.tasks.map((task, i) => (

                    <div key={i} className="task-item">

                      ✔️ {typeof task === 'string' ? task : task.name || task.label || JSON.stringify(task)}

                    </div>

                  ))}

                </div>

              </div>

            </div>



            <div className='suitability-logic-card-premium'>

              <h3 className="dark-text">Genetic & Environment Logic</h3>

              <p className='strategy-text-dark'>{recomData.aiLogic}</p>

            </div>



            <div className="action-row-final">

              <button className='btn-discard' onClick={handleNewReport}>Discard Analysis</button>

              <button className='btn-finalize' onClick={handleSaveToDashboard}>Finalize & Save</button>

            </div>

          </div>

        )}



        {/* ── History archive ───────────────────────────────────────────────── */}

        {history.length > 0 && status !== 'result' && (

          <div className="archive-vault-container fade-in-up">

            <div className="archive-header-row">

              <h4 className="archive-vault-title">Intelligence Archives</h4>

              <div className="archive-stats-strip">

                <div className="stat-pill"><span>TOTAL SCANS:</span> {history.length}</div>

                <div className="stat-pill"><span>NODE STATUS:</span> <span className="online-dot"></span> ACTIVE</div>

              </div>

            </div>



            <div className="archive-glass-grid">

              {history.map((item) => (

                <div key={item.id} className="vault-card">

                  <div className="v-card-inner">

                    <div className="v-top">

                      <div className="v-date-box">

                        <span className="v-day">{item.date.split('/')[0]}</span>

                        <span className="v-month">MAR</span>

                      </div>

                      <div className="v-accuracy-badge">

                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">

                          <polyline points="20 6 9 17 4 12"></polyline>

                        </svg>

                        {item.confidence}

                      </div>

                    </div>



                    <div className="v-body">

                      <h4 className="v-crop-name">{item.mainCrop}</h4>

                      <div className="v-soil-tag">{item.soilType || 'Composite Soil'}</div>

                    </div>



                    <button className="v-action-btn" onClick={() => { setRecomData(item); setStatus('result'); }}>

                      <span>VIEW FULL REPORT</span>

                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">

                        <line x1="5" y1="12" x2="19" y2="12"></line>

                        <polyline points="12 5 19 12 12 19"></polyline>

                      </svg>

                    </button>

                  </div>

                </div>

              ))}

            </div>

          </div>

        )}

      </section>

    </div>

  );

}



export default CropRecomndation;





// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// function CropRecomndation() {
//   const navigate = useNavigate();
//   const { authId } = useAuth();
  
//   const [file, setFile] = useState(null);
//   const [status, setStatus] = useState('idle'); 
//   const [isDragging, setIsDragging] = useState(false);
//   const [recomData, setRecomData] = useState(null);
//   const [history, setHistory] = useState([]);

//   // Load history from LocalStorage
//   useEffect(() => {
//     const savedHistory = localStorage.getItem(`crop_history_${authId}`);
//     if (savedHistory) {
//       setHistory(JSON.parse(savedHistory));
//     }
//   }, [authId]);

//   // Force scroll to top on page mount
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, []);

//   const handleDragOver = e => { e.preventDefault(); setIsDragging(true); };
//   const handleDragLeave = () => { setIsDragging(false); };

//   const handleDrop = e => {
//     e.preventDefault();
//     setIsDragging(false);
//     const droppedFile = e.dataTransfer.files[0];
//     if (droppedFile) processFile(droppedFile);
//   };

//   const handleFileChange = e => {
//     const selectedFile = e.target.files[0];
//     if (selectedFile) processFile(selectedFile);
//   };

//   const processFile = (selectedFile) => {
//     setFile(selectedFile);
//     setStatus('ready');
//   };

//   // Fixed Save Function: Saves dynamic date parts & Resets UI
//   const handleSaveToDashboard = () => {
//     if (recomData) {
//       const now = new Date();
      
//       const newEntry = { 
//         ...recomData, 
//         id: Date.now(), 
//         date: now.toLocaleDateString(),
//         // These ensure the cards show the right date, not just "MAR"
//         displayDay: now.getDate(),
//         displayMonth: now.toLocaleString('default', { month: 'short' }).toUpperCase()
//       };

//       const updatedHistory = [newEntry, ...history].slice(0, 6);
//       setHistory(updatedHistory);
//       localStorage.setItem(`crop_history_${authId}`, JSON.stringify(updatedHistory));

//       // Reset UI to Upload view
//       setStatus('idle');   
//       setFile(null);       
//       setRecomData(null);  

//       // Smooth scroll back to top
//       window.scrollTo({ top: 0, behavior: 'smooth' });

//       alert("Intelligence Report saved to your Archives!");
//     }
//   };

//   const startAnalysis = async () => {
//     setStatus('analyzing');
//     setTimeout(() => {
//       const newData = {
//         mainCrop: "Premium Long-Grain Basmati (Export Quality)",
//         confidence: "98.2%",
//         metrics: {
//           ph: "6.7 (Neutral)", nitrogen: "82 mg/kg", phosphorus: "45 mg/kg",
//           potassium: "190 mg/kg", moisture: "22%", organic: "3.5%"
//         },
//         soilType: "Clay Loam",
//         climateMatch: "94% Sync",
//         aiLogic: "The heavy texture of your soil combined with high Nitrogen and Organic matter density creates the perfect environment for Premium Basmati.",
//         marketTrend: "Rising (12%)",
//         bestMonth: "November",
//         tasks: ["Apply Organic Potash", "Regulate Drainage", "Level Field"]
//       };
//       setRecomData(newData);
//       setStatus('result');
//     }, 3500);
//   };

//   const handleNewReport = () => {
//     setFile(null);
//     setRecomData(null);
//     setStatus('idle');
//   };

//   return (
//     <div className='analysis-page-container'>
//       <div className='analysis-bg-overlay'>
//         <div className='white-base'></div>
//       </div>

//       <section className='content-wrap'>
//         <div className='analysis-header' style={{ marginBottom: '40px' }}>
//           <div className='id-badge-container'>
//              <span className='badge-ai dark-badge-premium'>
//                 <span className='pulse-dot'></span>
//                 LAB NODE: {authId || 'GUEST_USER'}
//              </span>
//           </div>
//           <h1 className="dark-title">Smart <span className='text-highlight-dark'>Agriculture</span> Engine</h1>
//           <p className="subtitle-dark">Precision soil mapping and crop forecasting system</p>
//         </div>

//         {status !== 'result' && (
//           <>
//             <div className="system-features-grid">
//                 <div className="feature-item">
//                     <span className="feat-icon">🧬</span>
//                     <h4>Genomic Pairing</h4>
//                     <p>Matches soil DNA with high-yield seed varieties.</p>
//                 </div>
//                 <div className="feature-item">
//                     <span className="feat-icon">📈</span>
//                     <h4>Market Sync</h4>
//                     <p>Real-time price forecasting for your region.</p>
//                 </div>
//                 <div className="feature-item">
//                     <span className="feat-icon">☁️</span>
//                     <h4>Climate Mesh</h4>
//                     <p>Hyper-local weather pattern analysis.</p>
//                 </div>
//             </div>

//             <div className={`upload-hub-premium ${isDragging ? 'drag-active' : ''}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
//               <div className="hub-inner-border">
//                 <input type='file' onChange={handleFileChange} id='soilFile' hidden />
//                 <label htmlFor='soilFile' className='hub-label'>
//                   <div className='hub-visual'>
//                     <div className={`icon-circle-premium ${file ? 'success-dark' : ''}`}>
//                       {file ? '📊' : '🔬'}
//                     </div>
//                   </div>
//                   <div className='hub-text-content dark-text'>
//                     {file ? <h3>{file.name}</h3> : <h3>Initialize Soil Scan</h3>}
//                     <p style={{fontSize: '0.8rem', opacity: 0.6}}>Supports PDF, CSV or JPG Lab Reports</p>
//                   </div>
//                   {!file && <span className='hub-btn-browse-premium'>Select Report</span>}
//                 </label>
//               </div>
//             </div>

//             <div className="process-steps-container">
//                 <div className="step"><div className="step-num">01</div><p>Upload Lab Data</p></div>
//                 <div className="step-line"></div>
//                 <div className="step"><div className="step-num">02</div><p>AI Processing</p></div>
//                 <div className="step-line"></div>
//                 <div className="step"><div className="step-num">03</div><p>Yield Prediction</p></div>
//             </div>
//           </>
//         )}

//         {status === 'ready' && (
//           <div className='button-center-container'>
//             <button className='btn-start-analysis dark-btn-glow animate-bounce-in' onClick={startAnalysis}>
//               Generate Intelligence Report ⚡
//             </button>
//           </div>
//         )}

//         {status === 'result' && recomData && (
//           <div className='analysis-results-wrapper'>
//             <div className='crop-suggestion-card-premium'>
//               <div className='crop-info-left'>
//                 <span className='prediction-label'>PRIMARY RECOMMENDATION</span>
//                 <h2 className='crop-name-gradient'>{recomData.mainCrop}</h2>
//                 <div className='match-stats'>
//                     <span className="match-score-text">{recomData.confidence} Suitability Score</span>
//                     <div className='match-bar-container'><div className='match-bar-fill' style={{ width: recomData.confidence }}></div></div>
//                 </div>
//               </div>
//               <div className='crop-icon-mega-dark'>🌾</div>
//             </div>

//             <div className="main-data-grid">
//                 <div className='report-grid-left'>
//                     <div className="section-header-flex">
//                         <h5 className="section-tag-modern">Biochemical Soil Profile</h5>
//                         <div className="live-status-pill">LIVE SENSOR DATA</div>
//                     </div>
//                     <div className='biometric-grid'>
//                         {Object.entries(recomData.metrics).map(([key, value]) => {
//                             const isCritical = key.toLowerCase().includes('ph') || key.toLowerCase().includes('moisture');
//                             return (
//                                 <div className={`bio-sensor-card ${isCritical ? 'accent-glow' : ''}`} key={key}>
//                                     <div className="sensor-top"><span className='s-label'>{key}</span><div className="s-status-dot"></div></div>
//                                     <div className="sensor-value-wrap"><h4 className="s-value">{value}</h4></div>
//                                     <div className="sensor-visual">
//                                         <div className="s-bar-bg"><div className="s-bar-fill" style={{ width: '75%' }}></div></div>
//                                         <span className="s-reading-tag">OPTIMAL</span>
//                                     </div>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 </div>

//                 <div className="market-analysis-card">
//                     <h5 className="section-small-title">Market Insight</h5>
//                     <div className="insight-row"><span>Price Trend:</span> <strong style={{color: '#1e7e34'}}>{recomData.marketTrend}</strong></div>
//                     <div className="insight-row"><span>Peak Harvest:</span> <strong>{recomData.bestMonth}</strong></div>
//                     <div className="task-list">
//                         {recomData.tasks.map((task, i) => (<div key={i} className="task-item">✔️ {task}</div>))}
//                     </div>
//                 </div>
//             </div>

//             <div className='suitability-logic-card-premium'>
//               <h3 className="dark-text">Genetic & Environment Logic</h3>
//               <p className='strategy-text-dark'>{recomData.aiLogic}</p>
//             </div>

//             <div className="action-row-final">
//               <button className='btn-discard' onClick={handleNewReport}>Discard Analysis</button>
//               <button className='btn-finalize' onClick={handleSaveToDashboard}>Finalize & Save</button>
//             </div>
//           </div>
//         )}

//         {history.length > 0 && status !== 'result' && (
//           <div className="archive-vault-container fade-in-up">
//             <div className="archive-header-row">
//                 <h4 className="archive-vault-title">Intelligence Archives</h4>
//                 <div className="archive-stats-strip">
//                     <div className="stat-pill"><span>TOTAL SCANS:</span> {history.length}</div>
//                     <div className="stat-pill"><span>NODE STATUS:</span> <span className="online-dot"></span> ACTIVE</div>
//                 </div>
//             </div>
            
//             <div className="archive-glass-grid">
//               {history.map((item) => (
//                 <div key={item.id} className="vault-card">
//                   <div className="v-card-inner">
//                     <div className="v-top">
//                         <div className="v-date-box">
//                             {/* FIXED DYNAMIC DATE LOGIC */}
//                             <span className="v-day">{item.displayDay || item.date.split('/')[0]}</span>
//                             <span className="v-month">{item.displayMonth || 'MAR'}</span>
//                         </div>
//                         <div className="v-accuracy-badge">
//                             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
//                             {item.confidence}
//                         </div>
//                     </div>
//                     <div className="v-body">
//                         <h4 className="v-crop-name">{item.mainCrop}</h4>
//                         <div className="v-soil-tag">{item.soilType || 'Composite Soil'}</div>
//                     </div>
//                     <button className="v-action-btn" onClick={() => { setRecomData(item); setStatus('result'); window.scrollTo(0,0); }}>
//                       <span>VIEW FULL REPORT</span>
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </section>
//     </div>
//   );
// }

// export default CropRecomndation;