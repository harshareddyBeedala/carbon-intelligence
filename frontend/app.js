/* CARBON INTELLIGENCE — Interactive Scientific Frontend */

const STATE = {
  metadata: null,
  calcPayload: null,
  calcResponse: null,
  mlPayload: null,
  mlResponse: null,
  selectedRecIds: new Set(),
  charts: {},
};

const MODULE_TITLES = {
  home: "Module 01 · Home Dashboard",
  calculator: "Module 02 · Footprint Calculator",
  analysis: "Module 03 · Emission Analysis",
  ml: "Module 04 · AI / ML Prediction",
  recommendations: "Module 05 · Reduction Plan",
  chemistry: "Module 06 · Chemistry & Impact",
  report: "Module 07 · Scientific Report & PDF",
};

const PRESETS = {
  urban: {
    electricity_kwh: 250,
    grid_region: "india_cea_2023_24",
    petrol_litres: 35,
    diesel_litres: 0,
    vehicle_km: 0,
    vehicle_type: "petrol_car",
    public_transport_km: 180,
    public_transport_mode: "mixed_50_50",
    lpg_kg: 14.2,
    waste_kg: 25,
  },
  eco: {
    electricity_kwh: 110,
    grid_region: "india_cea_2024_25",
    petrol_litres: 0,
    diesel_litres: 0,
    vehicle_km: 0,
    vehicle_type: "petrol_car",
    public_transport_km: 260,
    public_transport_mode: "rail",
    lpg_kg: 7.1,
    waste_kg: 10,
  },
  high: {
    electricity_kwh: 620,
    grid_region: "india_cea_2023_24",
    petrol_litres: 95,
    diesel_litres: 25,
    vehicle_km: 0,
    vehicle_type: "large_petrol",
    public_transport_km: 40,
    public_transport_mode: "bus",
    lpg_kg: 28.4,
    waste_kg: 55,
  },
};

const STOICH_FUELS = {
  ch4: { name: "Methane (CH₄)", molarMass: 16.04, cAtoms: 1, o2Ratio: 2.0, co2Ratio: 1.0, eq: "CH₄ + 2 O₂ → CO₂ + 2 H₂O" },
  c3h8: { name: "Propane / LPG (C₃H₈)", molarMass: 44.10, cAtoms: 3, o2Ratio: 5.0, co2Ratio: 3.0, eq: "C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O" },
  c8h18: { name: "Octane / Petrol (C₈H₁₈)", molarMass: 114.23, cAtoms: 8, o2Ratio: 12.5, co2Ratio: 8.0, eq: "2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O" },
  c16h34: { name: "Hexadecane / Diesel (C₁₆H₃₄)", molarMass: 226.45, cAtoms: 16, o2Ratio: 24.5, co2Ratio: 16.0, eq: "2 C₁₆H₃₄ + 49 O₂ → 32 CO₂ + 34 H₂O" },
  carbon: { name: "Carbon / Coal (C)", molarMass: 12.011, cAtoms: 1, o2Ratio: 1.0, co2Ratio: 1.0, eq: "C + O₂ → CO₂" },
};

const CHART_COLORS = ["#0B281B", "#194A33", "#10B981", "#34D399", "#6EE7B7"];

function switchTab(tabId) {
  document.querySelectorAll(".tab-panel").forEach((el) => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((el) => el.classList.remove("active"));

  const targetPanel = document.getElementById(`tab-${tabId}`);
  const targetNav = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
  if (targetPanel) targetPanel.classList.add("active");
  if (targetNav) targetNav.classList.add("active");

  document.getElementById("current-module-badge").textContent = MODULE_TITLES[tabId] || tabId;
  closeMobileSidebar();

  if (tabId === "report") renderReportPreview();
}

function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-backdrop").classList.remove("open");
  document.getElementById("mobile-menu-btn")?.setAttribute("aria-expanded", "false");
}

function upsertChart(id, config) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  if (STATE.charts[id]) {
    STATE.charts[id].destroy();
  }
  STATE.charts[id] = new Chart(ctx, config);
}

function readCalcForm() {
  const form = document.getElementById("calc-form");
  const fd = new FormData(form);
  return {
    electricity_kwh: parseFloat(fd.get("electricity_kwh")) || 0,
    grid_region: fd.get("grid_region"),
    petrol_litres: parseFloat(fd.get("petrol_litres")) || 0,
    diesel_litres: parseFloat(fd.get("diesel_litres")) || 0,
    vehicle_km: parseFloat(fd.get("vehicle_km")) || 0,
    vehicle_type: fd.get("vehicle_type"),
    public_transport_km: parseFloat(fd.get("public_transport_km")) || 0,
    public_transport_mode: fd.get("public_transport_mode"),
    lpg_kg: parseFloat(fd.get("lpg_kg")) || 0,
    waste_kg: parseFloat(fd.get("waste_kg")) || 0,
  };
}

function applyCalcPreset(presetObj) {
  const form = document.getElementById("calc-form");
  Object.entries(presetObj).forEach(([k, v]) => {
    const el = form.elements.namedItem(k);
    if (el) el.value = v;
  });
}

function readMLForm() {
  const form = document.getElementById("ml-form");
  const fd = new FormData(form);
  return {
    model_name: fd.get("model_name"),
    body_type: fd.get("body_type"),
    sex: fd.get("sex"),
    diet: fd.get("diet"),
    how_often_shower: fd.get("how_often_shower"),
    heating_energy_source: fd.get("heating_energy_source"),
    transport: fd.get("transport"),
    vehicle_type: fd.get("vehicle_type"),
    social_activity: fd.get("social_activity"),
    monthly_grocery_bill: parseFloat(fd.get("monthly_grocery_bill")) || 0,
    frequency_of_traveling_by_air: fd.get("frequency_of_traveling_by_air"),
    vehicle_monthly_distance_km: parseFloat(fd.get("vehicle_monthly_distance_km")) || 0,
    waste_bag_size: fd.get("waste_bag_size"),
    waste_bag_weekly_count: parseInt(fd.get("waste_bag_weekly_count"), 10) || 0,
    how_long_tv_pc_daily_hour: parseFloat(fd.get("how_long_tv_pc_daily_hour")) || 0,
    how_many_new_clothes_monthly: parseInt(fd.get("how_many_new_clothes_monthly"), 10) || 0,
    how_long_internet_daily_hour: parseFloat(fd.get("how_long_internet_daily_hour")) || 0,
    energy_efficiency: fd.get("energy_efficiency"),
    recycling: fd.getAll("recycling"),
    cooking_with: fd.getAll("cooking_with"),
    deterministic_monthly_kg: STATE.calcResponse?.calculation?.totals?.monthly_kg_co2e ?? null,
  };
}

async function runCalculation() {
  const payload = readCalcForm();
  STATE.calcPayload = payload;
  localStorage.setItem("ci_calc_inputs", JSON.stringify(payload));

  const res = await fetch("/api/calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  STATE.calcResponse = data;

  // Auto-select top 2 recommendations on first run
  if (STATE.selectedRecIds.size === 0 && data.recommendations.length > 0) {
    STATE.selectedRecIds.add(data.recommendations[0].id);
    if (data.recommendations[1]) STATE.selectedRecIds.add(data.recommendations[1].id);
  }

  renderHomeDashboard();
  renderCalculatorResults();
  renderAnalysisModule();
  renderRecommendations();
  renderReportPreview();
}

async function runMLPrediction() {
  const payload = readMLForm();
  STATE.mlPayload = payload;

  const res = await fetch("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  STATE.mlResponse = data;

  renderMLModule();
  renderReportPreview();
}

function renderHomeDashboard() {
  const calc = STATE.calcResponse.calculation;
  const recs = STATE.calcResponse.recommendations;
  const t = calc.totals;
  const largest = calc.analysis.largest_source;

  document.getElementById("home-monthly-kg").textContent = `${t.monthly_kg_co2e.toFixed(1)} kg`;
  document.getElementById("home-annual-tonnes").textContent = `${t.annual_tonnes_co2e.toFixed(2)} tCO₂e`;
  document.getElementById("home-annual-kg").textContent = `${t.annual_kg_co2e.toFixed(0)} kg CO₂e / year`;
  document.getElementById("home-largest-source").textContent = largest.label.split("(")[0].trim();
  document.getElementById("home-largest-pct").textContent = `${largest.percentage.toFixed(1)}% (${largest.kg_co2e_month.toFixed(1)} kg/mo)`;
  document.getElementById("home-rating").textContent = t.intensity_rating;
  document.getElementById("home-trees").textContent = `~${t.trees_needed_annual.toFixed(1)} mature trees/yr to offset`;

  const cats = calc.analysis.categories;
  upsertChart("homeDonutChart", {
    type: "doughnut",
    data: {
      labels: cats.map((c) => c.label.split("(")[0].trim()),
      datasets: [{
        data: cats.map((c) => c.kg_co2e_month),
        backgroundColor: CHART_COLORS,
        borderColor: "#FFFFFF",
        borderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
      },
    },
  });

  const bm = calc.benchmarks_annual_tonnes;
  upsertChart("homeBenchmarkChart", {
    type: "bar",
    data: {
      labels: ["Your Footprint", "1.5°C Target", "India Avg (2024)", "World Avg (2024)"],
      datasets: [{
        label: "tCO₂e / year",
        data: [t.annual_tonnes_co2e, bm.sustainable_target_1_5c, bm.india_per_capita_2024, bm.global_per_capita_2024],
        backgroundColor: ["#10B981", "#34D399", "#194A33", "#0B281B"],
        borderRadius: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, title: { display: true, text: "Tonnes CO₂e / year" } } },
    },
  });

  const top = recs[0];
  document.getElementById("home-top-rec").innerHTML = top
    ? `<strong>Priority #1 (${top.category}): ${top.title}</strong><br/>${top.action} <strong>Estimated abatement: −${top.monthly_savings_kg.toFixed(1)} kg CO₂e/month (−${top.annual_savings_kg.toFixed(0)} kg/yr).</strong>`
    : "Enter your activity data to view tailored reduction actions.";
}

function renderCalculatorResults() {
  const calc = STATE.calcResponse.calculation;
  const t = calc.totals;
  const cats = calc.analysis.categories;

  document.getElementById("calc-total-monthly").textContent = `${t.monthly_kg_co2e.toFixed(2)} kg CO₂e`;
  document.getElementById("calc-total-annual").textContent = `${t.annual_kg_co2e.toFixed(1)} kg CO₂e/yr`;
  document.getElementById("calc-total-tonnes").textContent = `${t.annual_tonnes_co2e.toFixed(3)} tCO₂e/yr`;

  const alertBox = document.getElementById("double-count-alert");
  alertBox.classList.toggle("hidden", !calc.analysis.double_count_warning);

  const catList = document.getElementById("calc-category-list");
  catList.innerHTML = cats.map((c) => `
    <div class="cat-bar-item">
      <div class="cat-bar-top">
        <span>${c.label}</span>
        <span>${c.kg_co2e_month.toFixed(2)} kg (${c.percentage.toFixed(1)}%)</span>
      </div>
      <div class="cat-bar-track">
        <div class="cat-bar-fill" style="width: ${Math.min(100, c.percentage)}%"></div>
      </div>
    </div>
  `).join("");

  const tbody = document.querySelector("#assumptions-table tbody");
  tbody.innerHTML = calc.assumptions.map((a) => `
    <tr>
      <td title="${a.source}"><strong>${a.parameter}</strong></td>
      <td>${a.input}</td>
      <td><code>${a.factor}</code></td>
      <td><strong>${a.result}</strong></td>
    </tr>
  `).join("");
}

function renderAnalysisModule() {
  const calc = STATE.calcResponse.calculation;
  const cats = calc.analysis.categories;
  const largest = calc.analysis.largest_source;
  const bm = calc.benchmarks_annual_tonnes;

  document.getElementById("analysis-largest-banner").innerHTML = `
    <strong>Primary Emission Hotspot Identified: ${largest.label}</strong> —
    Contributing <strong>${largest.kg_co2e_month.toFixed(2)} kg CO₂e/month</strong>
    (<strong>${largest.percentage.toFixed(1)}%</strong> of your total footprint, or
    <strong>${largest.kg_co2e_year.toFixed(1)} kg CO₂e/year</strong>).
  `;

  upsertChart("analysisPieChart", {
    type: "pie",
    data: {
      labels: cats.map((c) => c.label),
      datasets: [{
        data: cats.map((c) => c.kg_co2e_month),
        backgroundColor: CHART_COLORS,
        borderColor: "#FFFFFF",
        borderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
    },
  });

  upsertChart("analysisBarChart", {
    type: "bar",
    data: {
      labels: cats.map((c) => c.label.split("(")[0].trim()),
      datasets: [{
        label: "Monthly Emissions (kg CO₂e)",
        data: cats.map((c) => c.kg_co2e_month),
        backgroundColor: CHART_COLORS,
        borderRadius: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, title: { display: true, text: "kg CO₂e / month" } } },
    },
  });

  upsertChart("analysisCompareChart", {
    type: "bar",
    data: {
      labels: ["Your Profile", "1.5°C Paris Target", "India Avg (2024)", "UK Avg (2024)", "World Avg (2024)", "US Avg (2024)"],
      datasets: [{
        label: "Annual Per-Capita Emissions (tCO₂e/year)",
        data: [
          calc.totals.annual_tonnes_co2e,
          bm.sustainable_target_1_5c,
          bm.india_per_capita_2024,
          bm.uk_per_capita_2024,
          bm.global_per_capita_2024,
          bm.us_per_capita_2024,
        ],
        backgroundColor: ["#10B981", "#34D399", "#194A33", "#123726", "#0B281B", "#64748B"],
        borderRadius: 8,
      }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, title: { display: true, text: "Tonnes CO₂e / year" } } },
    },
  });
}

function renderMLModule() {
  const summary = STATE.metadata?.ml_summary;
  const pred = STATE.mlResponse;
  if (!summary || !pred) return;

  const m = pred.model_metrics;
  const p = pred.prediction;

  document.getElementById("ml-active-name").textContent = m.label.split("(")[0].trim();
  document.getElementById("ml-metric-r2").textContent = m.r2.toFixed(4);
  document.getElementById("ml-metric-mae").textContent = `${m.mae.toFixed(1)} kg`;
  document.getElementById("ml-metric-rmse").textContent = `${m.rmse.toFixed(1)} kg`;

  document.getElementById("ml-pred-monthly").textContent = `${p.monthly_kg_co2e.toFixed(1)} kg CO₂e`;
  document.getElementById("ml-pred-annual").textContent = `${p.annual_tonnes_co2e.toFixed(3)} tCO₂e/yr`;
  document.getElementById("ml-pred-opt").textContent = `${p.optimized_monthly_kg_co2e.toFixed(1)} kg/mo`;

  const cmp = pred.comparison_with_calculator;
  if (cmp) {
    document.getElementById("ml-comparison-text").textContent = cmp.explanation;
    document.getElementById("cmp-det-val").textContent = `${cmp.deterministic_monthly_kg.toFixed(1)} kg/mo`;
    document.getElementById("cmp-ml-val").textContent = `${cmp.ml_predicted_monthly_kg.toFixed(1)} kg/mo`;
  }

  // Benchmark Table
  const tbody = document.querySelector("#ml-benchmark-table tbody");
  tbody.innerHTML = Object.entries(summary.models).map(([key, row]) => `
    <tr>
      <td><strong>${row.label}</strong>${key === pred.model_used ? " ✓" : ""}</td>
      <td>${row.mae.toFixed(2)}</td>
      <td>${row.rmse.toFixed(2)}</td>
      <td><strong>${row.r2.toFixed(4)}</strong></td>
    </tr>
  `).join("");

  // Predicted vs Actual Scatter Chart
  const points = summary.predicted_vs_actual_sample.map((pt) => ({
    x: pt.actual,
    y: pt[pred.model_used],
  }));
  const maxVal = Math.max(...points.map((pt) => Math.max(pt.x, pt.y)), 6000);

  upsertChart("mlScatterChart", {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Test Samples (Predicted vs Actual)",
          data: points,
          backgroundColor: "rgba(16, 185, 129, 0.72)",
          borderColor: "#0B281B",
          pointRadius: 4,
        },
        {
          label: "Ideal Fit (y = x)",
          data: [{ x: 0, y: 0 }, { x: maxVal, y: maxVal }],
          type: "line",
          borderColor: "#0B281B",
          borderDash: [6, 4],
          borderWidth: 2,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { title: { display: true, text: "Actual Monthly Emissions (kg CO₂e)" } },
        y: { title: { display: true, text: "ML Predicted Emissions (kg CO₂e)" } },
      },
    },
  });

  // 12-Month Cumulative Trajectory Chart
  const traj = pred.trajectory_12m;
  upsertChart("mlTrajectoryChart", {
    type: "line",
    data: {
      labels: traj.months,
      datasets: [
        {
          label: "Current Profile Trajectory (kg CO₂e)",
          data: traj.baseline_cumulative_kg,
          borderColor: "#0B281B",
          backgroundColor: "rgba(11, 40, 27, 0.1)",
          tension: 0.28,
          fill: true,
        },
        {
          label: "ML-Simulated Eco Transition (kg CO₂e)",
          data: traj.optimized_cumulative_kg,
          borderColor: "#10B981",
          backgroundColor: "rgba(16, 185, 129, 0.16)",
          tension: 0.28,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, title: { display: true, text: "Cumulative kg CO₂e" } } },
    },
  });

  // Feature Importance Chart (fallback to random_forest if ridge selected)
  const impKey = summary.feature_importances[pred.model_used]?.length ? pred.model_used : "random_forest";
  const imps = summary.feature_importances[impKey] || [];
  upsertChart("mlImportanceChart", {
    type: "bar",
    data: {
      labels: imps.map((i) => i.feature),
      datasets: [{
        label: `Feature Importance (%) — ${summary.models[impKey].label}`,
        data: imps.map((i) => i.importance_pct),
        backgroundColor: "#194A33",
        borderRadius: 6,
      }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      scales: { x: { beginAtZero: true, title: { display: true, text: "Relative Importance (%)" } } },
    },
  });
}

function renderRecommendations() {
  const recs = STATE.calcResponse.recommendations;
  const total = STATE.calcResponse.calculation.totals.monthly_kg_co2e;
  const container = document.getElementById("recommendations-list");

  container.innerHTML = recs.map((r) => {
    const isChecked = STATE.selectedRecIds.has(r.id);
    return `
      <div class="rec-card ${isChecked ? "checked" : ""}" data-rec-card="${r.id}">
        <div class="rec-top">
          <span class="rec-badge">Priority #${r.priority} · ${r.category}</span>
          <span class="rec-savings">−${r.monthly_savings_kg.toFixed(1)} kg/mo</span>
        </div>
        <h4>${r.title}</h4>
        <p class="card-sub">${r.action}</p>
        <div class="rec-chem"><strong>Chemistry Link:</strong> ${r.chemistry_note}</div>
        <label class="rec-toggle">
          <input type="checkbox" class="rec-checkbox" value="${r.id}" ${isChecked ? "checked" : ""} />
          <span>Include in Simulator (−${r.annual_savings_kg.toFixed(0)} kg/yr · Effort: ${r.effort})</span>
        </label>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".rec-checkbox").forEach((cb) => {
    cb.addEventListener("change", (e) => {
      if (e.target.checked) STATE.selectedRecIds.add(e.target.value);
      else STATE.selectedRecIds.delete(e.target.value);
      updateSimSummary(recs, total);
      renderRecommendations();
    });
  });

  updateSimSummary(recs, total);
}

function updateSimSummary(recs, total) {
  let saved = 0;
  recs.forEach((r) => {
    if (STATE.selectedRecIds.has(r.id)) saved += r.monthly_savings_kg;
  });
  saved = Math.min(saved, total * 0.92);
  const projected = Math.max(0, total - saved);
  document.getElementById("sim-current").textContent = `${total.toFixed(1)} kg CO₂e`;
  document.getElementById("sim-saved").textContent = `−${saved.toFixed(1)} kg CO₂e`;
  document.getElementById("sim-projected").textContent = `${projected.toFixed(1)} kg CO₂e`;
  document.getElementById("sim-annual-saved").textContent = `−${(saved * 12).toFixed(0)} kg CO₂e/yr`;
}

function renderChemistryModule() {
  upsertChart("gwpChart", {
    type: "bar",
    data: {
      labels: ["CO₂ (Carbon Dioxide)", "CH₄ (Biogenic Methane)", "CH₄ (Fossil Methane)", "N₂O (Nitrous Oxide)"],
      datasets: [{
        label: "IPCC AR6 GWP₁₀₀ (CO₂ = 1)",
        data: [1, 27.0, 29.8, 273],
        backgroundColor: ["#34D399", "#10B981", "#194A33", "#0B281B"],
        borderRadius: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, title: { display: true, text: "100-Year Warming Potential (GWP₁₀₀)" } } },
    },
  });
  updateStoichiometry();
}

function updateStoichiometry() {
  const fuelKey = document.getElementById("stoich-fuel").value;
  const massKg = Math.max(0.01, parseFloat(document.getElementById("stoich-mass").value) || 10);
  const f = STOICH_FUELS[fuelKey];
  const molesFuel = (massKg * 1000.0) / f.molarMass;
  const molesO2 = molesFuel * f.o2Ratio;
  const molesCO2 = molesFuel * f.co2Ratio;
  const massCO2Kg = (molesCO2 * 44.01) / 1000.0;

  document.getElementById("stoich-output").innerHTML = `
    <div class="stoich-cell"><span>Balanced Equation</span><strong>${f.eq}</strong></div>
    <div class="stoich-cell"><span>Moles of Fuel Burned</span><strong>${molesFuel.toFixed(2)} mol</strong></div>
    <div class="stoich-cell"><span>Oxygen (O₂) Consumed</span><strong>${molesO2.toFixed(2)} mol</strong></div>
    <div class="stoich-cell"><span>Stoichiometric CO₂ Emitted</span><strong>${massCO2Kg.toFixed(2)} kg CO₂</strong></div>
  `;
}

function renderReportPreview() {
  if (!STATE.calcResponse) return;
  const c = STATE.calcResponse.calculation;
  const recs = STATE.calcResponse.recommendations;
  const ml = STATE.mlResponse;

  const mlHtml = ml
    ? `<p><strong>Model:</strong> ${ml.model_metrics.label} (R² = ${ml.model_metrics.r2}, MAE = ${ml.model_metrics.mae} kg, RMSE = ${ml.model_metrics.rmse} kg)<br/>
       <strong>ML Predicted Footprint:</strong> ${ml.prediction.monthly_kg_co2e.toFixed(2)} kg CO₂e/month (${ml.prediction.annual_tonnes_co2e.toFixed(3)} tCO₂e/year) &nbsp;|&nbsp;
       <strong>Eco-Optimized Potential:</strong> ${ml.prediction.optimized_monthly_kg_co2e.toFixed(2)} kg CO₂e/month</p>`
    : `<p>AI/ML prediction will be included automatically when downloading PDF.</p>`;

  document.getElementById("report-preview-box").innerHTML = `
    <h3>Executive Summary</h3>
    <p><strong>Monthly Emissions:</strong> ${c.totals.monthly_kg_co2e.toFixed(2)} kg CO₂e &nbsp;|&nbsp;
       <strong>Annual Emissions:</strong> ${c.totals.annual_kg_co2e.toFixed(1)} kg CO₂e (${c.totals.annual_tonnes_co2e.toFixed(3)} tCO₂e/yr) &nbsp;|&nbsp;
       <strong>Largest Source:</strong> ${c.analysis.largest_source.label} (${c.analysis.largest_source.percentage.toFixed(1)}%)</p>

    <h3>Category Breakdown</h3>
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>Category</th><th>Monthly (kg CO₂e)</th><th>Annual (kg CO₂e)</th><th>Share</th></tr></thead>
        <tbody>
          ${c.analysis.categories.map((cat) => `
            <tr><td>${cat.label}</td><td>${cat.kg_co2e_month.toFixed(2)}</td><td>${cat.kg_co2e_year.toFixed(1)}</td><td>${cat.percentage.toFixed(1)}%</td></tr>
          `).join("")}
        </tbody>
      </table>
    </div>

    <h3>AI / Machine Learning Prediction</h3>
    ${mlHtml}

    <h3>Top Prioritized Reduction Actions</h3>
    <ul>
      ${recs.slice(0, 5).map((r) => `<li><strong>P${r.priority} (${r.category}):</strong> ${r.title} — saves <strong>${r.monthly_savings_kg.toFixed(1)} kg CO₂e/month</strong>.</li>`).join("")}
    </ul>
  `;
}

async function downloadPDFReport() {
  const payload = {
    calculation_input: STATE.calcPayload || readCalcForm(),
    ml_input: STATE.mlPayload || readMLForm(),
    selected_recommendations: Array.from(STATE.selectedRecIds),
    notes: document.getElementById("report-notes")?.value || "",
  };

  const btn = document.getElementById("btn-download-pdf");
  const prevText = btn.textContent;
  btn.textContent = "Generating PDF...";
  btn.disabled = true;
  try {
    const res = await fetch("/api/report/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("PDF generation failed");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Carbon_Intelligence_Report.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } finally {
    btn.textContent = prevText;
    btn.disabled = false;
  }
}

async function initApp() {
  // Restore temporary browser-local inputs if present
  const savedCalc = localStorage.getItem("ci_calc_inputs");
  if (savedCalc) {
    try {
      applyCalcPreset(JSON.parse(savedCalc));
    } catch (_) {}
  }

  // Wire navigation
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.goto));
  });
  document.getElementById("cta-calculate").addEventListener("click", () => switchTab("calculator"));

  // Mobile sidebar
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    const open = sb.classList.toggle("open");
    document.getElementById("sidebar-backdrop").classList.toggle("open", open);
    document.getElementById("mobile-menu-btn").setAttribute("aria-expanded", String(open));
  });
  document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileSidebar);

  // Presets
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyCalcPreset(PRESETS[btn.dataset.preset]);
      await runCalculation();
    });
  });

  // Calculator form
  document.getElementById("calc-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await runCalculation();
    await runMLPrediction();
  });
  document.getElementById("btn-reset-calc").addEventListener("click", async () => {
    applyCalcPreset(PRESETS.urban);
    await runCalculation();
  });

  // Sync calculator mobility/waste to ML form
  document.getElementById("btn-sync-to-ml").addEventListener("click", async () => {
    const calcIn = readCalcForm();
    const mlForm = document.getElementById("ml-form");
    const estimatedKm = calcIn.vehicle_km > 0
      ? calcIn.vehicle_km
      : Math.round((calcIn.petrol_litres + calcIn.diesel_litres) * 14);
    if (estimatedKm > 0) {
      mlForm.elements.namedItem("transport").value = "private";
      mlForm.elements.namedItem("vehicle_type").value = calcIn.diesel_litres > calcIn.petrol_litres ? "diesel" : "petrol";
      mlForm.elements.namedItem("vehicle_monthly_distance_km").value = estimatedKm;
    } else if (calcIn.public_transport_km > 0) {
      mlForm.elements.namedItem("transport").value = "public";
      mlForm.elements.namedItem("vehicle_type").value = "none";
      mlForm.elements.namedItem("vehicle_monthly_distance_km").value = 0;
    }
    switchTab("ml");
    await runMLPrediction();
  });

  // ML form & model switch
  document.getElementById("ml-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await runMLPrediction();
  });
  document.getElementById("ml-model-select").addEventListener("change", runMLPrediction);

  // Stoichiometry lab
  document.getElementById("stoich-fuel").addEventListener("change", updateStoichiometry);
  document.getElementById("stoich-mass").addEventListener("input", updateStoichiometry);

  // PDF buttons
  document.getElementById("btn-download-pdf").addEventListener("click", downloadPDFReport);
  document.getElementById("btn-top-pdf").addEventListener("click", downloadPDFReport);

  // Load metadata & run initial calculation + ML prediction
  const metaRes = await fetch("/api/metadata");
  STATE.metadata = await metaRes.json();

  await runCalculation();
  await runMLPrediction();
  renderChemistryModule();
}

document.addEventListener("DOMContentLoaded", initApp);
