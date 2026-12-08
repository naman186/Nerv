
import { useState, useEffect, useRef } from "react";
import {
  Sprout,
  Brain,
  LoaderCircle,
  ShieldAlert,
  LayoutDashboard,
  MapPin,
  Mountain,
  CloudSun,
  Wallet,
  ArrowLeft,
  ArrowRight,
  Leaf,
  TrendingUp,
  LogOut,
  CheckCircle2,
  GitCompareArrows,
} from "lucide-react";

import "./Dashboard.css";
import { getCrops, getSoils, getRecommendations } from "../api";
import MarketInsights from "./MarketInsights";

const steps = [
  { title: "Farm Details", icon: MapPin },
  { title: "Soil Details", icon: Mountain },
  { title: "Growing Conditions", icon: CloudSun },
  { title: "Financial Preferences", icon: Wallet },
];

const initialForm = {
  farmerName: "",
  state: "Madhya Pradesh",
  district: "Indore",
  landArea: "",
  soilType: "",
  soilPH: "",
  nitrogen: "",
  phosphorus: "",
  potassium: "",
  month: "December",
  irrigation: "",
  waterAvailability: "",
  budget: "",
  farmingGoal: "Balanced growth and profit",
};

const financialNotice = "Financial scenarios use government-reported wholesale reference prices and unvalidated yield and cultivation cost assumptions. Yield is per acre; recommendation costs, revenue and margins are for the entire farm. Margin excludes additional expenses and is not net profit or a harvest-price forecast. Consult local agricultural experts before making decisions.";

function displayValue(crop, field) {
  const f = crop.financials;
  if (field === "marketPrice") return Number.isFinite(f?.pricePerQuintal) ? `₹${f.pricePerQuintal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}/q` : "Unavailable";
  if (field === "marketLocation") return f?.scope === "district" ? `${f.location || "Local district"} (district)` : f?.scope === "state" ? "Madhya Pradesh (state reference)" : "Unavailable";
  if (field === "marketDate") return f?.date || "Unavailable";
  if (field === "marketSource") return f?.source || "Unavailable";
  const value = crop[field];
  return typeof value === "string" ? value.replace(/\s*\(demo\)/gi, "").trim() : value ?? "Unavailable";
}

function Dashboard({ onBack }) {
  const [analysis, setAnalysis] = useState(null);
  const aiUsed = analysis?.selectionMethod === "ai" && ["live", "cached"].includes(analysis?.aiStatus);
  const statusLabel = aiUsed ? (analysis.aiStatus === "cached" ? "Cached AI analysis" : "Live AI analysis") : analysis?.aiStatus === "not-needed" ? "No eligible crops" : "Rule-based results";
  const [recommendations, setRecommendations] = useState([]);
  const [cropLibrary, setCropLibrary] = useState([]);
  const [soilTypes, setSoilTypes] = useState([]);
  const [libraryError, setLibraryError] = useState("");
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const pending = useRef(false);
  useEffect(() => {
    let active = true;
    Promise.all([getCrops(), getSoils()]).then(([crops, soils]) => {
      if (active) { setCropLibrary(crops); setSoilTypes(soils); }
    }).catch(e => { if (active) setLibraryError(e.message); })
      .finally(() => { if (active) setLoadingLibrary(false); });
    return () => { active = false; };
  }, []);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [showResults, setShowResults] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const goToSection = (section) => {
    if (pending.current) return;
    setActiveSection(section);
    setSelectedCrop(null);
    setShowComparison(false);
    window.scrollTo(0, 0);
  };

  const nextStep = async () => {
    if (pending.current) return;
    setSubmitError("");
    if (step === 0 && (!form.farmerName.trim() || !form.district.trim() || !Number.isFinite(Number(form.landArea)) || Number(form.landArea) <= 0)) {
      alert("Please enter your name and land area.");
      return;
    }

    if (step === 1 && !form.soilType) {
      alert("Please select your soil type.");
      return;
    }

    if (
      step === 2 &&
      (!form.irrigation || !form.waterAvailability)
    ) {
      alert("Please complete the growing conditions.");
      return;
    }

    if (step === 3 && (!/^\d+$/.test(form.budget) || !Number.isSafeInteger(Number(form.budget)) || Number(form.budget) <= 0)) {
      alert("Please enter a positive whole-rupee budget.");
      return;
    }

    if (step < 3) {
      setStep((current) => current + 1);
    } else {
      pending.current = true;
      setSubmitting(true);
      try {
        const data = await getRecommendations({ ...form, budget: Number(form.budget) });
        if (!Array.isArray(data.results)) throw new Error("Invalid recommendation response");
        setRecommendations(data.results);
        setAnalysis(data);
      } catch (e) {
        setSubmitError(e.message);
        return;
      } finally {
        pending.current = false;
        setSubmitting(false);
      }
      setSelectedCrop(null);
      setSelectedForComparison([]);
      setShowComparison(false);
      setShowResults(true);
      setActiveSection("dashboard");
      window.scrollTo(0, 0);
    }
  };

  const previousStep = () => {
    if (step > 0) {
      setStep((current) => current - 1);
    } else {
      onBack();
    }
  };

  const inputField = (label, field, placeholder, type = "text") => (
    <div className="field" key={field}>
      <label>{label}</label>
      <input
        disabled={submitting}
        type={type}
        value={form[field]}
        onChange={(e) => updateForm(field, e.target.value)}
        placeholder={placeholder}
        min={type === "number" ? "0" : undefined}
        step={field === "budget" ? "1" : type === "number" ? "any" : undefined}
      />
    </div>
  );

  const selectField = (label, field, options) => (
    <div className="field" key={field}>
      <label>{label}</label>
      <select
        disabled={submitting}
        value={form[field]}
        onChange={(e) => updateForm(field, e.target.value)}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  const openCrop = (crop) => {
    if (activeSection === "crops") { setSelectedCrop(crop); return; }
    setSelectedCrop(crop);
    setShowComparison(false);
    window.scrollTo(0, 0);
  };

  const toggleComparison = (crop) => {
    setSelectedForComparison((previous) => {
      const alreadySelected = previous.some(
        (item) => item.name === crop.name
      );

      if (alreadySelected) {
        return previous.filter((item) => item.name !== crop.name);
      }

      if (previous.length >= 3) {
        alert("You can compare a maximum of 3 crops.");
        return previous;
      }

      return [...previous, crop];
    });
  };

  const openComparison = () => {
    if (selectedForComparison.length < 2) {
      alert("Please select at least 2 crops to compare.");
      return;
    }

    setSelectedCrop(null);
    setShowComparison(true);
    window.scrollTo(0, 0);
  };

  const startAgain = () => {
    setAnalysis(null);
    setRecommendations([]);
    setSubmitError("");
    setShowResults(false);
    setSelectedCrop(null);
    setSelectedForComparison([]);
    setShowComparison(false);
    setStep(0);
    setForm(initialForm);
    goToSection("dashboard");
  };

  const comparisonRows = [
    ["Season", "season"],
    ["Estimated yield", "yield"],
    ["Estimated investment", "investment"],
    ["Estimated cultivation margin", "profit"],
    ["Growing duration", "duration"],
    ["Soil requirement", "soil"],
    ["Water requirement", "water"],
    ["Estimated gross revenue", "revenue"],
  ];

  const resultComparisonRows = [
    ["Rank", "rank"],
    ["AI suitability", "aiSuitability"],
    ["AI risk level", "riskLevel"],
    ["Market reference price", "marketPrice"],
    ["Price reference area", "marketLocation"],
    ["Observation date", "marketDate"],
    ["Price source", "marketSource"],
    ...comparisonRows
  ];

  const pageTitle = {
    dashboard: selectedCrop
      ? `${selectedCrop.name} details`
      : showComparison
        ? "Crop comparison"
        : showResults
          ? "Your crop recommendations"
          : "Farmer Dashboard",
    crops: "Crop Recommendations",
    market: "Market Insights",
    soil: "Soil Information",
  };

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <a
          href="#home"
          className="dashboard-brand"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
        >
          <div className="dashboard-brand-icon">
            <Sprout />
          </div>
          NERV <span>AI</span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>

        <button
          type="button"
          className={`sidebar-link ${
            activeSection === "dashboard" ? "active" : ""
          }`}
          onClick={() => goToSection("dashboard")}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          type="button"
          className={`sidebar-link ${
            activeSection === "crops" ? "active" : ""
          }`}
          onClick={() => goToSection("crops")}
        >
          <Leaf size={19} />
          Crop recommendations
        </button>

        <button
          type="button"
          className={`sidebar-link ${
            activeSection === "market" ? "active" : ""
          }`}
          onClick={() => goToSection("market")}
        >
          <TrendingUp size={19} />
          Market insights
        </button>

        <button
          type="button"
          className={`sidebar-link ${
            activeSection === "soil" ? "active" : ""
          }`}
          onClick={() => goToSection("soil")}
        >
          <Mountain size={19} />
          Soil information
        </button>

        <div className="sidebar-bottom">
          <div className="profile-avatar">
            {form.farmerName
              ? form.farmerName[0].toUpperCase()
              : "F"}
          </div>

          <div className="profile-info">
            <strong>{form.farmerName || "Farmer"}</strong>
            <span>Farm account</span>
          </div>

          <button
            onClick={onBack}
            className="logout-button"
            title="Back to home"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-breadcrumb">
              WORKSPACE / {activeSection.toUpperCase()}
            </span>
            <h1>{pageTitle[activeSection]}</h1>
          </div>

          <div className="location-chip">
            <MapPin size={16} />
            {form.district}, {form.state}
          </div>
        </header>

        {activeSection !== "market" && loadingLibrary && <p role="status">Loading crop and soil data…</p>}
        {activeSection !== "market" && libraryError && <p role="alert">Could not load library: {libraryError}. Refresh to retry.</p>}
        {/* MARKET INSIGHTS */}
        {activeSection === "market" && <MarketInsights />}

        {/* CROP RECOMMENDATIONS LIBRARY */}
        {activeSection === "crops" && selectedCrop && (
          <section className="results-section">
            <button className="back-button" onClick={() => setSelectedCrop(null)}>Back to crop library</button>
            <h2>{selectedCrop.name}</h2><p>{selectedCrop.overview}</p>
            <div className="crop-data">{comparisonRows.map(([label, field]) => <div key={field}><span>{label}</span><strong>{displayValue(selectedCrop, field)}</strong></div>)}</div>
          </section>
        )}
        {activeSection === "crops" && !selectedCrop && (
          <section className="results-section">
            <div className="results-intro">
              <div className="result-success">
                <Leaf />
              </div>
              <div>
                <span className="section-tag">CROP LIBRARY</span>
                <h2>Explore recommended crops</h2>
                <p>
                  Review growing duration, soil needs, water
                  requirements and sample estimates.
                </p>
              </div>
            </div>

            <div className="recommendation-grid">
              {cropLibrary.map((crop, index) => (
                <article
                  className="crop-card"
                  key={crop.name}
                  onClick={() => openCrop(crop)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openCrop(crop);
                    }
                  }}
                >
                  <div className="crop-card-top">
                    <span className="crop-rank">
                      CROP {String(index + 1).padStart(2, "0")}
                    </span>
                    <Leaf size={22} />
                  </div>

                  <h3>{crop.name}</h3>
                  <span className="crop-season">
                    {crop.season} season
                  </span>

                  <p>{crop.reason}</p>

                  <div className="crop-data">
                    <div>
                      <span>Estimated yield</span>
                      <strong>{displayValue(crop, "yield")}</strong>
                    </div>
                    <div>
                      <span>Growing duration</span>
                      <strong>{crop.duration}</strong>
                    </div>
                    <div>
                      <span>Soil requirement</span>
                      <strong>{crop.soil}</strong>
                    </div>
                    <div>
                      <span>Water requirement</span>
                      <strong>{crop.water}</strong>
                    </div>
                  </div>

                  <span className="crop-view-details">
                    View crop details
                    <ArrowRight size={15} />
                  </span>
                </article>
              ))}
            </div>

            <p className="results-disclaimer">
              These are demonstration crop profiles, not live AI
              recommendations. Actual suitability depends on local
              conditions and expert assessment.
            </p>
          </section>
        )}

        {/* SOIL INFORMATION */}
        {activeSection === "soil" && (
          <section className="results-section">
            <div className="results-intro">
              <div className="result-success">
                <Mountain />
              </div>
              <div>
                <span className="section-tag">SOIL KNOWLEDGE</span>
                <h2>Know your soil before choosing a crop.</h2>
                <p>
                  Explore common soil types and their general
                  agricultural characteristics.
                </p>
              </div>
            </div>

            <div className="recommendation-grid">
              {soilTypes.map((soil) => (
                <article
                  className="crop-card soil-card"
                  key={soil.name}
                >
                  <div className="crop-card-top">
                    <span className="crop-rank">SOIL TYPE</span>
                    <Mountain size={22} />
                  </div>

                  <h3>{soil.name}</h3>
                  <p>{soil.description}</p>

                  <div className="crop-data">
                    <div>
                      <span>Common crop examples</span>
                      <strong>{soil.crops}</strong>
                    </div>
                    <div>
                      <span>Water characteristics</span>
                      <strong>{soil.water}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="results-disclaimer">
              Soil properties vary within a region and even within
              one farm. Use a laboratory soil test before making
              fertilizer or crop decisions.
            </p>
          </section>
        )}

        {/* DASHBOARD AND FARM QUESTIONNAIRE */}
        {activeSection === "dashboard" && !showResults && (
          <>
            <section className="welcome-banner">
              <div>
                <span>WELCOME TO NERV AI</span>
                <h2>Let's make your next harvest smarter.</h2>
                <p>
                  Share some details about your farm to discover
                  crops suited to your growing conditions.
                </p>
              </div>
              <Sprout size={100} strokeWidth={1} />
            </section>

            <section className="dashboard-stats">
              <div className="dashboard-stat">
                <div className="stat-icon">
                  <Leaf />
                </div>
                <div>
                  <span>Platform</span>
                  <strong>Crop Intelligence</strong>
                </div>
              </div>

              <div className="dashboard-stat">
                <div className="stat-icon">
                  <CloudSun />
                </div>
                <div>
                  <span>Planning</span>
                  <strong>Season-based</strong>
                </div>
              </div>

              <div className="dashboard-stat">
                <div className="stat-icon">
                  <TrendingUp />
                </div>
                <div>
                  <span>Focus</span>
                  <strong>Yield + Profit</strong>
                </div>
              </div>
            </section>

            <section className="questionnaire-card">
              <div className="questionnaire-top">
                <div>
                  <span className="section-tag">
                    PERSONALISED CROP PLANNING
                  </span>
                  <h2>Tell us about your farm</h2>
                  <p>
                    Complete these four simple steps to explore
                    crop options.
                  </p>
                </div>
                <span className="step-count">
                  STEP {step + 1} OF 4
                </span>
              </div>

              <div className="progress-track">
                <div
                  style={{
                    width: `${((step + 1) / 4) * 100}%`,
                  }}
                />
              </div>

              <div className="step-navigation">
                {steps.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className={`step-item ${
                        index === step ? "current" : ""
                      } ${index < step ? "completed" : ""}`}
                    >
                      <div className="step-circle">
                        {index < step ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <Icon size={18} />
                        )}
                      </div>
                      <span>{item.title}</span>
                    </div>
                  );
                })}
              </div>

              <div className="form-content">
                {step === 0 && (
                  <>
                    <h3>First, tell us about your farm.</h3>
                    <p className="form-subtitle">
                      We use your location and land area to
                      understand your farm.
                    </p>

                    <div className="form-grid">
                      {inputField(
                        "Farmer's name *",
                        "farmerName",
                        "Enter your name"
                      )}
                      {inputField(
                        "Land area (acres) *",
                        "landArea",
                        "e.g. 5",
                        "number"
                      )}
                      {selectField("State", "state", ["Madhya Pradesh"])}
                      {inputField(
                        "District",
                        "district",
                        "Enter your district"
                      )}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <h3>Let's understand your soil.</h3>
                    <p className="form-subtitle">
                      Soil characteristics help us identify
                      suitable crops.
                    </p>

                    <div className="form-grid">
                      {selectField("Soil type *", "soilType", soilTypes.map(soil => soil.name))}
                      {inputField(
                        "Soil pH (optional)",
                        "soilPH",
                        "e.g. 6.5",
                        "number"
                      )}
                      {inputField(
                        "Nitrogen (N) - kg/ha",
                        "nitrogen",
                        "Enter value",
                        "number"
                      )}
                      {inputField(
                        "Phosphorus (P) - kg/ha",
                        "phosphorus",
                        "Enter value",
                        "number"
                      )}
                      {inputField(
                        "Potassium (K) - kg/ha",
                        "potassium",
                        "Enter value",
                        "number"
                      )}
                    </div>

                    <p className="input-note">
                      Don't know your NPK values? You can leave
                      them blank for now. AI may consider pH cautiously. NPK units and interpretation are not validated.
                    </p>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h3>What are your growing conditions?</h3>
                    <p className="form-subtitle">
                      Tell us about your planting time and water
                      availability.
                    </p>

                    <div className="form-grid">
                      {selectField("Planting month", "month", [
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ])}
                      {selectField(
                        "Irrigation method *",
                        "irrigation",
                        [
                          "Rainfed",
                          "Drip irrigation",
                          "Sprinkler",
                          "Canal irrigation",
                          "Borewell",
                        ]
                      )}
                      {selectField(
                        "Water availability *",
                        "waterAvailability",
                        ["Low", "Moderate", "High"]
                      )}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h3>What matters most to you?</h3>
                    <p className="form-subtitle">
                      Help us understand your investment capacity
                      and farming goals.
                    </p>

                    <div className="form-grid">
                      {inputField(
                        "Total cultivation budget (₹) *",
                        "budget",
                        "e.g. 150000",
                        "number"
                      )}
                      {selectField(
                        "Your farming goal",
                        "farmingGoal",
                        [
                          "Maximum profit",
                          "High crop yield",
                          "Low investment",
                          "Balanced growth and profit",
                        ]
                      )}
                    </div>
                  </>
                )}
              </div>

              {submitting && <div className="ai-loading" role="status"><LoaderCircle className="ai-spinner" size={26} /><div><strong>Analysing your farm</strong><p>Evaluating the crop catalog and preparing recommendations. Local rules are available if AI is unavailable.</p></div></div>}
              {submitError && <p className="ai-error" role="alert">{submitError}</p>}
              <div className="form-footer">
                <button
                  className="back-button"
                  onClick={previousStep}
                  disabled={submitting}
                >
                  <ArrowLeft size={17} />
                  {step === 0 ? "Back to home" : "Previous"}
                </button>

                <button
                  className="next-button"
                  onClick={nextStep}
                  disabled={submitting || (step === 1 && loadingLibrary)}
                >
                  {submitting ? "Analysing farm…" : step === 3
                    ? "Get recommendations"
                    : "Continue"}
                  <ArrowRight size={17} />
                </button>
              </div>
            </section>
          </>
        )}

        {/* FARMER'S CROP RESULTS */}
        {activeSection === "dashboard" && showResults && (
          <section className="results-section">
            {showComparison ? (
              <div className="crop-details">
                <button
                  className="back-button"
                  onClick={() => setShowComparison(false)}
                >
                  <ArrowLeft size={17} />
                  Back to recommendations
                </button>

                <div className="crop-details-header">
                  <span className="section-tag">
                    SIDE-BY-SIDE ANALYSIS
                  </span>
                  <h2>Compare your crops</h2>
                  <p>
                    Review growing requirements, estimated
                    investment and illustrative returns.
                  </p>
                </div>

                <div className="comparison-table-wrap">
                  <table className="comparison-table">
                    <thead>
                      <tr>
                        <th>Features</th>
                        {selectedForComparison.map((crop) => (
                          <th key={crop.name}>{crop.name}</th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {resultComparisonRows.map(([label, field]) => (
                        <tr key={field}>
                          <th>{label}</th>
                          {selectedForComparison.map((crop) => (
                            <td key={crop.name}>{["aiSuitability", "riskLevel", "rank"].includes(field) ? crop[field] ?? "Not assessed" : displayValue(crop, field)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="results-disclaimer">
                  {financialNotice}
                </p>
              </div>
            ) : selectedCrop ? (
              <div className="crop-details">
                <button
                  className="back-button"
                  onClick={() => setSelectedCrop(null)}
                >
                  <ArrowLeft size={17} />
                  Back to recommendations
                </button>

                <div className="crop-details-header">
                  <span className="section-tag">
                    CROP INFORMATION
                  </span>
                  <h2>{selectedCrop.name}</h2>
                  <span className="crop-season">
                    {selectedCrop.season} season
                  </span>
                  <p>{selectedCrop.overview}</p>
                </div>

                <div className="ai-assessment">
                  <strong>{aiUsed ? "AI decision" : "Local rule assessment"}</strong>
                  <p>{selectedCrop.reason}</p>
                  <div className="ai-metrics"><span>Rank: {selectedCrop.rank ?? "Unavailable"}</span><span>AI suitability: {selectedCrop.aiSuitability ?? "Not assessed"}</span><span>AI risk: {selectedCrop.riskLevel ?? "Not assessed"}</span></div>
                </div>
                <div className="crop-details-grid">
                  {[["Market reference price", "marketPrice"], ["Price reference area", "marketLocation"], ["Observation date", "marketDate"], ["Price source", "marketSource"]].map(([label, field]) => <div className="crop-detail-box" key={field}><span>{label}</span><strong>{displayValue(selectedCrop, field)}</strong></div>)}
                  <div className="crop-detail-box">
                    <span>Growing duration</span>
                    <strong>{selectedCrop.duration}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Estimated yield</span>
                    <strong>{displayValue(selectedCrop, "yield")}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Soil requirement</span>
                    <strong>{selectedCrop.soil}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Water requirement</span>
                    <strong>{selectedCrop.water}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Estimated investment</span>
                    <strong>{displayValue(selectedCrop, "investment")}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Estimated gross revenue</span>
                    <strong>{displayValue(selectedCrop, "revenue")}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Estimated cultivation margin</span>
                    <strong>{displayValue(selectedCrop, "profit")}</strong>
                  </div>
                </div>

                <p className="results-disclaimer">
                  {financialNotice}
                </p>
              </div>
            ) : (
              <>
                <div className="results-intro">
                  <div className="result-success">
                    <CheckCircle2 />
                  </div>
                  <div>
                    <span className="section-tag">
                      {aiUsed ? "AI FARM ANALYSIS" : "FARM ANALYSIS"}
                    </span>
                    <h2>
                      Here are your crop options, {form.farmerName}.
                    </h2>
                    <p>
                      {aiUsed ? "AI-selected and ranked crop options, within catalog constraints." : "Local rule-based demonstration results; no AI decision was used."}
                    </p>
                  </div>
                </div>

                <div className="ai-assessment" aria-live="polite">
                  <div className="ai-assessment-top"><Brain size={24} /><strong>Farm assessment</strong><span className={`ai-status ${aiUsed ? "ai-active" : "ai-local"}`}>{statusLabel}</span></div>
                  {aiUsed && <small>{analysis.aiProvider || "Groq"} · {analysis.aiModel || "Model not reported"}</small>}
                  <p>{analysis?.aiSummary || "No overall assessment was returned."}</p>
                  <small>Based on {cropLibrary.length} catalog entries currently loaded. Demonstration data, not validated agricultural advice.</small>
                </div>
                <div className="result-summary">
                  <div>
                    <span>Location</span>
                    <strong>
                      {form.district}, {form.state}
                    </strong>
                  </div>
                  <div>
                    <span>Land area</span>
                    <strong>{form.landArea} acres</strong>
                  </div>
                  <div>
                    <span>Soil type</span>
                    <strong>{form.soilType}</strong>
                  </div>
                  <div>
                    <span>Planting month</span>
                    <strong>{form.month}</strong>
                  </div>
                </div>

                <p className="results-disclaimer financial-notice">{financialNotice}</p>
                <div className="recommendation-title-row">
                  <h3 className="recommendation-heading">
                    {aiUsed ? "AI-ranked crop recommendations" : "Suggested crops to explore"}
                  </h3>
                  <span className="comparison-count">
                    {selectedForComparison.length} of {recommendations.length} crops selected
                  </span>
                </div>

                <div className="comparison-action-row">
                  <p>
                    Select at least two crops to compare them
                    side by side.
                  </p>
                  <button
                    className="next-button"
                    onClick={openComparison}
                    disabled={selectedForComparison.length < 2}
                  >
                    <GitCompareArrows size={17} />
                    Compare selected crops
                  </button>
                </div>

                <div className="recommendation-grid financial-results">
                  {recommendations.length === 0 && <div className="ai-empty"><ShieldAlert size={24} /><h3>No crops recommended</h3><p>{analysis?.aiSummary || "No catalog crops were selected for these inputs."} Review your actual farm conditions before trying again.</p></div>}
                  {recommendations.map((crop, index) => {
                    const isSelected = selectedForComparison.some(
                      (item) => item.name === crop.name
                    );

                    return (
                      <article
                        className="crop-card"
                        key={crop.name}
                        onClick={() => openCrop(crop)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return;
                          if (
                            e.key === "Enter" ||
                            e.key === " "
                          ) {
                            e.preventDefault();
                            openCrop(crop);
                          }
                        }}
                      >
                        <div className="crop-card-top">
                          <span className="crop-rank">
                            {aiUsed ? "AI RANK" : "RULE RANK"} {String(crop.rank ?? index + 1).padStart(2, "0")}
                          </span>
                          <Leaf size={22} />
                        </div>

                        <h3>{crop.name}</h3>
                        <span className="crop-season">
                          {crop.season} season
                        </span>
                        <p>{crop.reason}</p>
                        <div className="ai-metrics">
                          <span>AI suitability: <strong>{crop.aiSuitability ?? "Not assessed"}</strong></span>
                          <span>AI risk: <strong>{crop.riskLevel ?? "Not assessed"}</strong></span>
                        </div>

                        <div className="crop-data">
                          <div>
                            <span>Estimated yield</span>
                            <strong>{displayValue(crop, "yield")}</strong>
                          </div>
                          <div>
                            <span>Estimated investment</span>
                            <strong>{displayValue(crop, "investment")}</strong>
                          </div>
                          <div><span>Market reference price</span><strong>{displayValue(crop, "marketPrice")}</strong></div>
                          <div><span>Estimated gross revenue</span><strong>{displayValue(crop, "revenue")}</strong></div>
                          <div className="margin-row">
                            <span>Estimated cultivation margin</span>
                            <strong>{displayValue(crop, "profit")}</strong>
                          </div>
                        </div>

                        <div className="market-reference-note">{crop.financials?.pricePerQuintal != null ? <>{displayValue(crop, "marketLocation")} · {displayValue(crop, "marketDate")}<br />{displayValue(crop, "marketSource")}</> : "No recent market reference available."}</div>
                        <span className="crop-view-details">
                          View crop details
                          <ArrowRight size={15} />
                        </span>

                        <button
                          className={`compare-select-button ${
                            isSelected ? "selected" : ""
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleComparison(crop);
                          }}
                        >
                          {isSelected
                            ? "✓ Added to comparison"
                            : "+ Add to comparison"}
                        </button>
                      </article>
                    );
                  })}
                </div>

                <button
                  className="back-button"
                  style={{ marginTop: 22 }}
                  onClick={startAgain}
                >
                  <ArrowLeft size={17} />
                  Start again
                </button>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
