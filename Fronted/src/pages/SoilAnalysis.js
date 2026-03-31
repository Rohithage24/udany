import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function SoilAnalysis () {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState('idle')
  const [isDragging, setIsDragging] = useState(false)
  const [reportData, setReportData] = useState(null)
  const { authId } = useAuth()

  const handleDragOver = e => { e.preventDefault(); setIsDragging(true); }
  const handleDragLeave = () => { setIsDragging(false); }

  const handleDrop = e => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) processFile(droppedFile)
  }

  const handleFileChange = e => {
    const selectedFile = e.target.files[0]
    if (selectedFile) processFile(selectedFile)
  }

  const processFile = selectedFile => {
    if (selectedFile.size > 10 * 1024 * 1024) {
      alert('File too large! Max 10MB allowed.')
      return
    }
    setFile(selectedFile)
    setStatus('ready')
  }

  const startAnalysis = async () => {
    if (!file) {
      alert('Please upload a soil report first')
      return
    }

    setStatus('analyzing')

    try {
      const data = new FormData()
      data.append('report_image', file)
      data.append('authID', authId)

      const response = await fetch(
        'http://localhost:5000/api/soil/soil-Report',
        { method: 'POST', body: data }
      )

      const result = await response.json()
      console.log(result)

      // ✅ Extracting from result.predictionDoc.soilData based on your console log
      const soil = result?.predictionDoc?.soilData

      if (soil) {
        setReportData({
          ph: soil.ph?.value || 'N/A',
          nitrogen: soil.N?.value || '0',
          phosphorus: soil.P?.value || '0',
          potassium: soil.K?.value || '0',
          // ✅ Added EC and OC
          ec: soil.ec?.value || '0',
          oc: soil.oc?.value || '0',
          recommendation: 'Soil nutrients analyzed. Organic Carbon levels are ' + (soil.oc?.value > 5 ? 'Excellent' : 'Low') + '.',
          suggestedCrop: 'Analysis Complete',
          confidence: '92%'
        })
      }

      setStatus('result')
    } catch (error) {
      console.error(error)
      alert('Soil analysis failed')
      setStatus('ready')
    }
  }

  return (
    <div className='analysis-page-container'>
      {status === 'analyzing' && (
        <div className='scanning-overlay'>
          <div className='scan-line'></div>
          <div className='scanning-content'>
            <div className='dna-loader'><span></span><span></span><span></span><span></span></div>
            <h3>AI Deep Scan in Progress</h3>
            <p>Identifying soil minerals and nutrient density...</p>
          </div>
        </div>
      )}

      <div className='analysis-bg-overlay'>
        <div className='white-base'></div>
        <div className='mesh-gradient'></div>
        <div className='sparkle-container'>
          {[...Array(120)].map((_, i) => (
            <div key={i} className='sparkle' style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `-${Math.random() * 10}s`,
              width: `${2 + Math.random() * 5}px`,
              height: `${2 + Math.random() * 5}px`
            }}></div>
          ))}
        </div>
      </div>

      <section className='content-wrap'>
        <div className='analysis-header'>
          <span className='badge-ai'>AI-Powered Diagnostic</span>
          <h1>Soil <span className='text-highlight'>Lab Intelligence</span></h1>
        </div>

        <div className={`drop-box-premium ${file ? 'file-selected' : ''} ${isDragging ? 'drag-over' : ''} ${status === 'result' ? 'fade-out-shrink' : ''}`}
          onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
          <input type='file' onChange={handleFileChange} id='soilFile' hidden />
          <label htmlFor='soilFile' className='drop-label-full'>
            <div className='upload-icon-wrap'><span className='icon-main'>{file ? '✅' : '🔬'}</span></div>
            <p className='upload-text'>{file ? <strong>{file.name}</strong> : 'Drop Soil Report or Click'}</p>
          </label>
        </div>

        {status === 'ready' && (
          <div className='button-center-container'>
            <button className='btn-start-analysis animate-bounce-in' onClick={startAnalysis}>
              Start AI Analysis ⚡
            </button>
          </div>
        )}

        {status === 'result' && reportData && (
          <div className='analysis-results-wrapper'>
            {/* Updated Grid to show 6 cards now */}
            <div className='report-grid staggered-1'>
              <div className='report-card glass'>
                <span className='card-label'>Soil pH</span>
                <h3>{reportData.ph}</h3>
              </div>
              <div className='report-card glass'>
                <span className='card-label'>Nitrogen (N)</span>
                <h3>{reportData.nitrogen}</h3>
              </div>
              <div className='report-card glass'>
                <span className='card-label'>Phosphorus (P)</span>
                <h3>{reportData.phosphorus}</h3>
              </div>
              <div className='report-card glass'>
                <span className='card-label'>Potassium (K)</span>
                <h3>{reportData.potassium}</h3>
              </div>
              {/* ✅ New EC Card */}
              <div className='report-card glass'>
                <span className='card-label'>Elec. Cond. (EC)</span>
                <h3>{reportData.ec}</h3>
              </div>
              {/* ✅ New OC Card */}
              <div className='report-card glass'>
                <span className='card-label'>Org. Carbon (OC)</span>
                <h3>{reportData.oc}</h3>
              </div>
            </div>

            <div className='report-summary-card staggered-2'>
              <div className='summary-header'>
                <span className='ai-star'>✨</span>
                <h3>AI Field Strategy</h3>
              </div>
              <p className='strategy-text'>{reportData.recommendation}</p>
            </div>

            <div className='crop-suggestion-card glass staggered-3'>
              <div className='crop-info'>
                <span className='badge-neon'>High Yield Prediction</span>
                <h2 className='suggested-crop-name'>{reportData.suggestedCrop}</h2>
                <div className='yield-match'>
                  <div className='match-bar'>
                    <div className='match-fill' style={{ width: reportData.confidence }}></div>
                  </div>
                  <span>{reportData.confidence} Match</span>
                </div>
              </div>
              <div className='crop-icon-large'>🌾</div>
            </div>

            <button className='btn-detail-analysis staggered-4' onClick={() => navigate('/crop-yield')}>
              Go to Detailed Yield Analysis <span>&rarr;</span>
            </button>
          </div>
        )}

        <div className={`pre-upload-content ${status === 'result' ? 'exit-animation' : ''}`}>
          <div className='info-grid'>
            <div className='info-item-premium'><div className='info-icon'>⚡</div><h4>Instant Analysis</h4></div>
            <div className='info-item-premium'><div className='info-icon'>🌱</div><h4>Crop Matching</h4></div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default SoilAnalysis