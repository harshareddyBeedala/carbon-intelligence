# CARBON INTELLIGENCE
### *Measure. Analyse. Predict. Reduce.*

**AI-Powered Carbon Footprint Analysis, Prediction and Reduction Platform**

CARBON INTELLIGENCE is an open-access **Chemistry + Artificial Intelligence & Machine Learning + Full-Stack Web** platform. Visitors can immediately calculate their carbon footprint using documented IPCC/CEA/DESNZ emission factors, explore sector deep dives (Transportation, Electricity, Fuel, Waste), run genuine Scikit-learn regression models (`RandomForestRegressor`, `GradientBoostingRegressor`, `Ridge`) trained on 10,000 activity profiles, simulate reductions with an interactive What-If simulator, persist assessments in SQLite Emission History, explore stoichiometric combustion chemistry, and download ReportLab PDF scientific reports — **with zero login, signup, or personal data collection**.

---

## 1. Functional Sections (12 Modules)

1. **Dashboard:** Monthly & annual CO₂e KPIs, quick activity presets, Recharts emission-share donut, and Paris 1.5°C / OWID 2024 benchmark comparison.
2. **Carbon Footprint Calculator:** Inputs for electricity (kWh + CEA grid selector), petrol (L), diesel (L), private vehicle distance (km), public transit (pkm), household LPG (kg), and landfill waste (kg) with transparent calculation audit table.
3. **Transportation Analysis:** Private vehicle vs public transit intensity comparison (UK DESNZ 2024).
4. **Electricity Analysis:** CEA Grid Baseline comparison (FY 2023–24, 2024–25, 2025–26) and rooftop solar PV offset estimation.
5. **Fuel Emissions:** Petrol, Diesel, and LPG combustion breakdown.
6. **Waste Analysis:** Landfill methane ($\text{CH}_4$) impact and waste-diversion scenarios.
7. **AI Intelligence:** Trained Scikit-learn regression models (`RandomForestRegressor`, `GradientBoostingRegressor`, `Ridge`) with MAE, RMSE, R², feature importances, 12-month trajectory forecast, and prioritized reduction recommendations.
8. **What-If Carbon Reduction Simulator:** 5 interactive reduction sliders with real-time baseline vs simulated comparison.
9. **Emission History:** Persistent SQLite database (`POST/GET/DELETE /api/history`) with trend chart and profile reload.
10. **PDF Reports:** Live report preview and instant server-side ReportLab PDF download (`/api/report/pdf`).
11. **Chemistry Learning Centre:** Interactive Stoichiometric Combustion Lab (`/api/chemistry/combustion`), CO₂ IR vibrational modes, and IPCC AR6 $\text{GWP}_{100}$ comparisons.
12. **About Project:** Architecture, documented scientific references, and FastAPI Swagger `/docs` link.

---

## 2. Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4, Recharts, Lucide Icons
- **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic, SQLite
- **Machine Learning:** Scikit-learn, Pandas, NumPy, Joblib
- **PDF Reporting:** ReportLab

---

## 3. Local Running Instructions

```bash
# 1. Install Python dependencies
pip install -r requirements.txt

# 2. (Optional) Retrain ML models
python train_model.py

# 3. Run automated backend tests
python -m unittest discover -s tests -v

# 4. Build the React + Vite frontend
cd frontend
npm install
npm run build
cd ..

# 5. Start the FastAPI server (serves both API and built React frontend)
uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000` in your browser (Swagger API docs at `http://127.0.0.1:8000/docs`).

For frontend hot-reload during development, run `npm run dev` inside `frontend/` (proxies `/api` to `127.0.0.1:8000`).

---

## 4. Public Deployment Configurations Included

- **Option A — Render (FastAPI) + Vercel (React Frontend):**
  - `render.yaml` configures the free Python FastAPI web service.
  - `frontend/vercel.json` configures the React + Vite SPA; set `VITE_API_BASE_URL` in Vercel to your Render backend HTTPS URL.
- **Option B — Single-Container Docker (Hugging Face Spaces / Render Docker / Railway):**
  - `Dockerfile` builds the React frontend and serves both the UI and FastAPI backend on port `7860` (or `$PORT`) with zero CORS issues.
