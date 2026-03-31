import React, { useState, useEffect } from "react";

function GovernmentSchemes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const allSchemes = [
    {
      id: 1,
      tag: "Financial Support",
      title: "PM-Kisan Samman Nidhi",
      desc: "Direct income support of ₹6,000 per year in three installments to all landholding farmer families.",
      benefit: "₹2,000 / Installment",
      icon: "💰",
      details: {
        eligibility: "All landholding farmer families with cultivable land in their names.",
        docs: "Aadhaar Card, Land Ownership Documents (7/12), Bank Account details.",
        process: "Apply via the official PM-Kisan portal, CSC centers, or Nodal Officers.",
        deadline: "Ongoing / Quarterly Disbursement"
      }
    },
    {
      id: 2,
      tag: "Insurance",
      title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
      desc: "Comprehensive insurance cover against crop failure due to natural calamities, pests, or diseases.",
      benefit: "Max 2% Premium for Kharif",
      icon: "🛡️",
      details: {
        eligibility: "All farmers including sharecroppers and tenant farmers growing notified crops.",
        docs: "Land records, Sowing certificate, ID proof (Aadhaar), Bank Passbook.",
        process: "Register via Banks, Insurance Agents, or the National Crop Insurance Portal.",
        deadline: "Varies by season (Kharif/Rabi cut-off dates)"
      }
    },
    {
      id: 3,
      tag: "Irrigation",
      title: "Pradhan Mantri Krishi Sinchai Yojana (PMKSY)",
      desc: "Focuses on 'Per Drop More Crop' by promoting micro-irrigation systems like Drip and Sprinklers.",
      benefit: "Up to 80% Subsidy",
      icon: "💧",
      details: {
        eligibility: "Farmers with valid land ownership and a sustainable water source.",
        docs: "Soil test report, Land map/records, Identity proof, Bank details.",
        process: "Submit application to the District Agriculture Office or Horticulture Dept.",
        deadline: "Annual (Best applied before monsoon)"
      }
    },
    {
      id: 4,
      tag: "Organic Farming",
      title: "Paramparagat Krishi Vikas Yojana (PKVY)",
      desc: "Promotes organic farming through a cluster-based approach and PGS certification.",
      benefit: "₹50,000 per Hectare / 3 yrs",
      icon: "🌿",
      details: {
        eligibility: "Groups of 20 or more farmers forming a cluster of 50 acres.",
        docs: "Cluster registration form, Group Bank Account, Aadhaar of all members.",
        process: "Form a cluster and register through the State Department of Agriculture.",
        deadline: "Rolling admissions based on cluster formation"
      }
    },
    {
      id: 5,
      tag: "Marketing",
      title: "e-NAM (National Agriculture Market)",
      desc: "A digital trading platform that connects APMC mandis to create a unified national market for commodities.",
      benefit: "Real-time Price Discovery",
      icon: "📱",
      details: {
        eligibility: "Individual farmers, FPOs, and registered traders.",
        docs: "Bank account details, Identity proof, Farmer Registration ID.",
        process: "Register on the e-NAM mobile app or at the nearest e-NAM integrated Mandi.",
        deadline: "Active Year-Round"
      }
    },
    {
      id: 6,
      tag: "Soil Health",
      title: "Soil Health Card Scheme",
      desc: "Provides crop-wise recommendations of nutrients and fertilizers to help farmers improve productivity.",
      benefit: "Free Soil Testing",
      icon: "🧪",
      details: {
        eligibility: "All farmers in India are eligible for a card every 2 years.",
        docs: "Soil samples from the field, Aadhaar Card for registration.",
        process: "Contact your local Agriculture Extension Officer for sample collection.",
        deadline: "Biennial cycle (Every 2 years)"
      }
    },
    {
      id: 7,
      tag: "Livestock",
      title: "Pashu Kisan Credit Card",
      desc: "Provides working capital for animal husbandry, including cattle, poultry, and fish farming.",
      benefit: "4% Effective Interest",
      icon: "🐄",
      details: {
        eligibility: "Owners of cows, buffaloes, goats, sheep, or pigs.",
        docs: "Animal Health Certificate, ID Proof, Bank Account, Land records (optional).",
        process: "Apply at any Public Sector Bank or Cooperative Bank.",
        deadline: "Ongoing"
      }
    },
    {
      id: 8,
      tag: "Energy",
      title: "PM-KUSUM Scheme",
      desc: "Provides subsidies for solar pumps and setting up solar power plants on barren lands.",
      benefit: "60% Solar Pump Subsidy",
      icon: "☀️",
      details: {
        eligibility: "Individual farmers, groups, cooperatives, and Panchayats.",
        docs: "Land documents, Bank details, Water source availability proof.",
        process: "Apply through State Renewable Energy Development Agencies.",
        deadline: "Annual targets based on state allocation"
      }
    },
    {
      id: 9,
      tag: "Machinery",
      title: "Sub-Mission on Agri-Mechanization (SMAM)",
      desc: "Financial assistance for purchasing tractors, tillers, and other farm machinery.",
      benefit: "40% to 50% Subsidy",
      icon: "🚜",
      details: {
        eligibility: "Small, marginal, and women farmers given priority.",
        docs: "Caste certificate (if applicable), Land records, Quotation of machinery.",
        process: "Apply via the Direct Benefit Transfer (DBT) portal for Agriculture Mechanization.",
        deadline: "Varies by state budget release"
      }
    },
    {
        id: 10,
        tag: "Credit",
        title: "Kisan Credit Card (KCC)",
        desc: "Timely credit support to farmers for their cultivation and other needs (post-harvest, consumption).",
        benefit: "Low Interest (approx 4%)",
        icon: "💳",
        details: {
          eligibility: "All farmers, owner-cultivators, tenant farmers, and SHGs.",
          docs: "Aadhaar, Land records, Passport photo, Bank declaration.",
          process: "Visit any commercial or rural bank to fill out the 1-page KCC form.",
          deadline: "Ongoing"
        }
      }
  ];

  const filteredSchemes = allSchemes.filter((scheme) =>
    scheme.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scheme.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scheme.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="analysis-page-container">
      {/* Sparkle Background */}
      <div className="analysis-bg-overlay">
        {[...Array(50)].map((_, i) => (
          <div key={i} className="sparkle-particle" style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 5 + 2}px`,
              height: `${Math.random() * 5 + 2}px`,
              animationDuration: `${Math.random() * 3 + 2}s`,
              animationDelay: `${Math.random() * 5}s`
          }} />
        ))}
      </div>

      <section className="content-wrap" style={{ position: 'relative', zIndex: 2 }}>
        {/* Header */}
        <div className="analysis-header" style={{ marginBottom: '50px' }}>
          <div className="id-badge-container">
            <span className="badge-ai dark-badge-premium">
              <span className="pulse-dot"></span>
              LIVE_VAULT_SYNC: 10_ACTIVE_SCHEMES
            </span>
          </div>
          <h1 className="dark-title">Government <span className="text-highlight-dark">Schemes Vault</span></h1>
          <p className="subtitle-dark">Comprehensive digital directory for agricultural aid and subsidies</p>
        </div>

        {/* Live Metrics */}
        <div className="stats-ribbon fade-in-up">
            <div className="stat-item">
                <span className="stat-val">{allSchemes.length}</span>
                <span className="stat-lbl">Verified Schemes</span>
            </div>
            <div className="stat-item">
                <span className="stat-val">₹2.4L Cr</span>
                <span className="stat-lbl">Budget Allocation</span>
            </div>
            <div className="stat-item">
                <span className="stat-val">9.2M</span>
                <span className="stat-lbl">Active Users</span>
            </div>
        </div>

        {/* Functional Search Bar */}
        <div className="upload-hub-premium fade-in-up" style={{padding: '25px', marginBottom: '40px', borderRadius: '30px'}}>
            <div style={{display: 'flex', gap: '20px', alignItems: 'center'}}>
                <span style={{fontSize: '1.2rem'}}>🔍</span>
                <input 
                    type="text" 
                    placeholder="Search for 'Solar', 'Credit', 'Insurance'..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{border: 'none', background: 'transparent', width: '100%', fontSize: '1.1rem', fontWeight: '600', outline: 'none', color: '#1a3c34'}}
                />
            </div>
        </div>

        {/* Scrollable Grid of Schemes */}
        <div className="schemes-grid">
            {filteredSchemes.map((s, idx) => (
                <div 
                  key={s.id} 
                  className={`scheme-card fade-in-up ${expandedId === s.id ? 'expanded' : ''}`}
                  onClick={() => toggleExpand(s.id)}
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                    <span className="scheme-tag">{s.tag}</span>
                    <h3 className="scheme-title">{s.title}</h3>
                    <p className="scheme-desc">{s.desc}</p>
                    
                    <div className="scheme-benefit-pill">
                        <span>{s.icon}</span>
                        <span>{s.benefit}</span>
                    </div>

                    {expandedId === s.id && (
                        <div className="scheme-details-expanded" style={{ marginTop: '25px', borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '20px' }}>
                            <div style={{ marginBottom: '15px' }}>
                                <strong style={{ color: '#1a3c34', fontSize: '0.75rem', letterSpacing: '0.5px' }}>ELIGIBILITY CRITERIA</strong>
                                <p style={{ fontSize: '0.9rem', color: '#555', marginTop: '5px' }}>{s.details.eligibility}</p>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <strong style={{ color: '#1a3c34', fontSize: '0.75rem', letterSpacing: '0.5px' }}>REQUIRED DOCUMENTS</strong>
                                <p style={{ fontSize: '0.9rem', color: '#555', marginTop: '5px' }}>{s.details.docs}</p>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <strong style={{ color: '#1a3c34', fontSize: '0.75rem', letterSpacing: '0.5px' }}>APPLICATION PROCESS</strong>
                                <p style={{ fontSize: '0.9rem', color: '#555', marginTop: '5px' }}>{s.details.process}</p>
                            </div>
                            <div className="security-tag" style={{ background: '#e8f5e9', color: '#1b5e20', border: '1px solid #c8e6c9' }}>
                                Timeline: {s.details.deadline}
                            </div>
                        </div>
                    )}

                    <button className="btn-apply-scheme" style={{ width: '100%', pointerEvents: 'none' }}>
                        {expandedId === s.id ? "Minimize Details ↑" : "Explore Details ↓"}
                    </button>
                </div>
            ))}
        </div>

        {/* Sticky Briefing at Bottom */}
        <div className="intelligence-briefing-vault fade-in-up" style={{marginTop: '100px', borderRadius: '40px'}}>
            <h3 className="dark-text">Global Application Protocol</h3>
            <p className="vault-subtitle">Standard documents needed for most government portals:</p>
            <div className="briefing-footer-highlights" style={{marginTop: '30px'}}>
                <div className="h-card">✓ Digital Signature / Aadhaar OTP</div>
                <div className="h-card">✓ GPS-tagged Land Photos</div>
                <div className="h-card">✓ Active PM-Kisan ID</div>
            </div>
        </div>
      </section>
    </div>
  );
}

export default GovernmentSchemes;