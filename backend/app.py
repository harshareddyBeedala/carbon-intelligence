"""FastAPI server for CARBON INTELLIGENCE (API + React SPA static serving)."""

import os
from pathlib import Path
from typing import Any, Dict

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles

from .database import delete_history_record, init_db, list_history, save_history_record
from .emission_engine import (
    BENCHMARKS_ANNUAL_TONNES,
    COMBUSTION_SPECIES,
    FUEL_FACTORS,
    GRID_FACTORS,
    PUBLIC_TRANSIT_FACTORS,
    VEHICLE_KM_FACTORS,
    WASTE_LANDFILL_FACTOR,
    calculate_carbon_footprint,
    calculate_combustion_stoichiometry,
    simulate_what_if,
)
from .ml_engine import get_model_summary, predict_footprint
from .pdf_report import build_pdf_report
from .recommendations import generate_recommendations
from .schemas import (
    CalculationRequest,
    CombustionLabRequest,
    HistoryCreateRequest,
    MLPredictionRequest,
    ReportRequest,
    WhatIfRequest,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = ROOT_DIR / "frontend"
DIST_DIR = FRONTEND_DIR / "dist"

app = FastAPI(
    title="CARBON INTELLIGENCE API",
    description="AI-Powered Carbon Footprint Analysis, Prediction and Reduction Platform",
    version="2.0.0",
)

raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
allow_origins = [o.strip() for o in raw_origins.split(",") if o.strip()] if raw_origins != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup() -> None:
    """Warm Scikit-learn pipelines and initialize SQLite database on boot."""
    init_db()
    get_model_summary()


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    summary = get_model_summary()
    return {
        "status": "ok",
        "service": "CARBON INTELLIGENCE",
        "version": "2.0.0",
        "models_loaded": list(summary["models"].keys()),
        "dataset_rows": summary["dataset"]["total_rows"],
    }


@app.get("/api/metadata")
def get_metadata() -> Dict[str, Any]:
    """Return documented emission factors, benchmarks, combustion species, and ML evaluation summary."""
    return {
        "grid_factors": GRID_FACTORS,
        "fuel_factors": FUEL_FACTORS,
        "vehicle_km_factors": VEHICLE_KM_FACTORS,
        "public_transit_factors": PUBLIC_TRANSIT_FACTORS,
        "waste_factor": WASTE_LANDFILL_FACTOR,
        "benchmarks_annual_tonnes": BENCHMARKS_ANNUAL_TONNES,
        "combustion_species": COMBUSTION_SPECIES,
        "ml_summary": get_model_summary(),
    }


@app.post("/api/calculate")
def calculate_endpoint(req: CalculationRequest) -> Dict[str, Any]:
    """Calculate deterministic emissions, category breakdown, and prioritized recommendations."""
    calc_result = calculate_carbon_footprint(req)
    recommendations = generate_recommendations(calc_result)
    return {
        "calculation": calc_result,
        "recommendations": recommendations,
    }


@app.post("/api/simulate")
def simulate_endpoint(req: WhatIfRequest) -> Dict[str, Any]:
    """Run interactive What-If Carbon Reduction simulation."""
    return simulate_what_if(req)


@app.post("/api/chemistry/combustion")
def combustion_lab_endpoint(req: CombustionLabRequest) -> Dict[str, Any]:
    """Compute stoichiometric O2 consumption, CO2 output, and energy for hydrocarbon combustion."""
    return calculate_combustion_stoichiometry(req)


@app.post("/api/predict")
def predict_endpoint(req: MLPredictionRequest) -> Dict[str, Any]:
    """Run trained Scikit-learn regression prediction and 12-month trajectory forecast."""
    return predict_footprint(req)


@app.get("/api/history")
def get_history_endpoint(limit: int = 50) -> Dict[str, Any]:
    """List saved carbon footprint assessments from SQLite."""
    records = list_history(limit=min(max(limit, 1), 200))
    return {"records": records, "count": len(records)}


@app.post("/api/history")
def create_history_endpoint(req: HistoryCreateRequest) -> Dict[str, Any]:
    """Calculate and persist an emission assessment to SQLite."""
    calc_result = calculate_carbon_footprint(req.calculation_input)
    saved = save_history_record(req.label, calc_result)
    return {"record": saved, "calculation": calc_result}


@app.delete("/api/history/{record_id}")
def delete_history_endpoint(record_id: int) -> Dict[str, Any]:
    """Delete a saved emission assessment by ID."""
    deleted = delete_history_record(record_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="History record not found")
    return {"deleted": True, "id": record_id}


@app.post("/api/report/pdf")
def generate_pdf_endpoint(req: ReportRequest) -> Response:
    """Generate and stream a downloadable scientific PDF report without registration."""
    calc_result = calculate_carbon_footprint(req.calculation_input)
    recommendations = generate_recommendations(calc_result)
    ml_result = predict_footprint(req.ml_input) if req.ml_input else None
    pdf_bytes = build_pdf_report(
        calc_result=calc_result,
        recommendations=recommendations,
        ml_result=ml_result,
        notes=req.notes,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="Carbon_Intelligence_Report.pdf"'
        },
    )


if DIST_DIR.exists() and (DIST_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(DIST_DIR / "assets")), name="assets")
elif FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")


@app.get("/")
def serve_home() -> FileResponse:
    if DIST_DIR.exists() and (DIST_DIR / "index.html").exists():
        return FileResponse(DIST_DIR / "index.html")
    return FileResponse(FRONTEND_DIR / "index.html")
