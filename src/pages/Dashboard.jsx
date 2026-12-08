
import { useState } from "react";
import {
  Sprout,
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

const recommendations = [
  {
    name: "Wheat",
    season: "Rabi",
    yield: "18–22 quintals/acre",
    investment: "₹18,000–₹24,000",
    profit: "₹12,000–₹20,000",
    reason: "A suitable option to evaluate for the Rabi season.",
    score: "92%",
    duration: "110–130 days",
    soil: "Loamy and well-drained soil",
    water: "Moderate irrigation",
    revenue: "₹30,000–₹44,000 per acre",
    overview:
      "Wheat is an important Rabi cereal crop. It generally performs best in cool growing conditions and well-drained soil.",
  },
  {
    name: "Mustard",
    season: "Rabi",
    yield: "7–10 quintals/acre",
    investment: "₹12,000–₹17,000",
    profit: "₹10,000–₹18,000",
    reason: "An alternative crop worth comparing for profitability.",
    score: "87%",
    duration: "110–140 days",
    soil: "Loamy or sandy loam soil",
    water: "Low to moderate water requirement",
    revenue: "₹22,000–₹35,000 per acre",
    overview:
      "Mustard is an oilseed crop commonly grown in the Rabi season. It can be considered where water availability is limited.",
  },
  {
    name: "Chickpea",
    season: "Rabi",
    yield: "5–8 quintals/acre",
    investment: "₹10,000–₹15,000",
    profit: "₹9,000–₹16,000",
    reason: "A pulse crop to consider based on soil suitability.",
    score: "83%",
    duration: "90–120 days",
    soil: "Well-drained loamy soil",
    water: "Low water requirement",
    revenue: "₹19,000–₹31,000 per acre",
    overview:
      "Chickpea, also known as gram, is a pulse crop grown during the Rabi season. It is relatively suited to lower-water conditions.",
  },
];

const soilTypes = [
  {
    name: "Black Soil",
    description:
      "Clay-rich soil that can retain substantial moisture.",
    crops: "Cotton, soybean and some cereals",
    water: "Good moisture retention",
  },
  {
    name: "Alluvial Soil",
    description:
      "Soil formed by deposits carried by rivers. Its properties vary by location.",
    crops: "Wheat, rice and sugarcane",
    water: "Varies with texture and drainage",
  },
  {
    name: "Red Soil",
    description:
      "Often iron-rich soil that may need careful nutrient management.",
    crops: "Millets, pulses and groundnut",
    water: "Often lower moisture retention",
  },
  {
    name: "Sandy Soil",
    description:
      "Coarse soil with relatively quick drainage.",
    crops: "Groundnut and some millets",
    water: "Drains quickly; irrigation may be frequent",
  },
  {
    name: "Clay Soil",
    description:
      "Fine-textured soil that can hold water and nutrients.",
    crops: "Rice and selected field crops",
    water: "Can retain substantial moisture",
  },
  {
    name: "Loamy Soil",
    description:
      "A balanced mixture of sand, silt and clay.",
    crops: "Many vegetables, cereals and pulses",
    water: "Generally balanced drainage and retention",
  },
];

function Dashboard({ onBack }) {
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
    setActiveSection(section);
    setSelectedCrop(null);
    setShowComparison(false);
    window.scrollTo(0, 0);
  };

  const nextStep = () => {
    if (step === 0 && (!form.farmerName.trim() || !form.landArea)) {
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

    if (step === 3 && !form.budget) {
      alert("Please enter your farming budget.");
      return;
    }

    if (step < 3) {
      setStep((current) => current + 1);
    } else {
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
        type={type}
        value={form[field]}
        onChange={(e) => updateForm(field, e.target.value)}
        placeholder={placeholder}
        min={type === "number" ? "0" : undefined}
        step={type === "number" ? "any" : undefined}
      />
    </div>
  );

  const selectField = (label, field, options) => (
    <div className="field" key={field}>
      <label>{label}</label>
      <select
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
    ["Illustrative profit", "profit"],
    ["Growing duration", "duration"],
    ["Soil requirement", "soil"],
    ["Water requirement", "water"],
    ["Estimated revenue", "revenue"],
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

        {/* MARKET INSIGHTS */}
        {activeSection === "market" && <MarketInsights />}

        {/* CROP RECOMMENDATIONS LIBRARY */}
        {activeSection === "crops" && (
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
              {recommendations.map((crop, index) => (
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
                      OPTION 0{index + 1}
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
                      <strong>{crop.yield}</strong>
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
                      {selectField("State", "state", [
                        "Madhya Pradesh",
                        "Maharashtra",
                        "Rajasthan",
                        "Uttar Pradesh",
                        "Gujarat",
                        "Punjab",
                      ])}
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
                      {selectField("Soil type *", "soilType", [
                        "Black soil",
                        "Alluvial soil",
                        "Red soil",
                        "Sandy soil",
                        "Clay soil",
                        "Loamy soil",
                      ])}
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
                      them blank for now.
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
                      {selectField(
                        "Available budget *",
                        "budget",
                        [
                          "Below ₹10,000",
                          "₹10,000 – ₹25,000",
                          "₹25,000 – ₹50,000",
                          "₹50,000 – ₹1,00,000",
                          "Above ₹1,00,000",
                        ]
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

              <div className="form-footer">
                <button
                  className="back-button"
                  onClick={previousStep}
                >
                  <ArrowLeft size={17} />
                  {step === 0 ? "Back to home" : "Previous"}
                </button>

                <button
                  className="next-button"
                  onClick={nextStep}
                >
                  {step === 3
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
                      {comparisonRows.map(([label, field]) => (
                        <tr key={field}>
                          <th>{label}</th>
                          {selectedForComparison.map((crop) => (
                            <td key={crop.name}>{crop[field]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="results-disclaimer">
                  All figures are illustrative demonstration
                  values, not verified local estimates or AI
                  predictions.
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

                <div className="crop-details-grid">
                  <div className="crop-detail-box">
                    <span>Growing duration</span>
                    <strong>{selectedCrop.duration}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Estimated yield</span>
                    <strong>{selectedCrop.yield}</strong>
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
                    <strong>{selectedCrop.investment}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Estimated revenue</span>
                    <strong>{selectedCrop.revenue}</strong>
                  </div>
                  <div className="crop-detail-box">
                    <span>Illustrative profit</span>
                    <strong>{selectedCrop.profit}</strong>
                  </div>
                </div>

                <p className="results-disclaimer">
                  All figures are illustrative demonstration
                  values per acre, not verified local estimates
                  or AI predictions.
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
                      YOUR FARM PROFILE IS READY
                    </span>
                    <h2>
                      Here are your crop options, {form.farmerName}.
                    </h2>
                    <p>
                      These are illustrative sample
                      recommendations, not an actual AI prediction.
                    </p>
                  </div>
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

                <div className="recommendation-title-row">
                  <h3 className="recommendation-heading">
                    Suggested crops to explore
                  </h3>
                  <span className="comparison-count">
                    {selectedForComparison.length} of 3 crops selected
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

                <div className="recommendation-grid">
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
                            OPTION 0{index + 1}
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
                            <strong>{crop.yield}</strong>
                          </div>
                          <div>
                            <span>Estimated investment</span>
                            <strong>{crop.investment}</strong>
                          </div>
                          <div>
                            <span>Illustrative profit</span>
                            <strong>{crop.profit}</strong>
                          </div>
                        </div>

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

                <p className="results-disclaimer">
                  Estimates are demonstration values only.
                  Actual crop suitability, yield, costs and
                  returns depend on local conditions, soil tests,
                  market prices and farming practices.
                </p>

                <button
                  className="back-button"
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
