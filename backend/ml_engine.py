"""Scikit-learn ML training, evaluation, and inference engine for CARBON INTELLIGENCE.

Trains Random Forest, Gradient Boosting, and Ridge Regression pipelines on the
10,000-row Individual Carbon Footprint dataset using strict train/test splitting
and leak-free ColumnTransformer preprocessing.
"""

import ast
import json
from pathlib import Path
from typing import Any, Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from .schemas import MLPredictionRequest

ROOT_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = ROOT_DIR / "datasets" / "individual_carbon_footprint.csv"
ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
SUMMARY_PATH = ARTIFACTS_DIR / "evaluation_summary.json"

RECYCLE_ITEMS = ["Paper", "Plastic", "Glass", "Metal"]
COOKING_ITEMS = ["Stove", "Oven", "Microwave", "Grill", "Airfryer"]

MODEL_LABELS = {
    "random_forest": "Random Forest Regressor (150 trees)",
    "gradient_boosting": "Gradient Boosting Regressor (200 estimators)",
    "ridge": "Ridge Regression (L2 Linear Baseline)",
}

_LOADED_MODELS: Dict[str, Pipeline] = {}
_EVAL_SUMMARY: Dict[str, Any] = {}


def _safe_parse_list(val: Any) -> List[str]:
    if isinstance(val, list):
        return val
    if pd.isna(val):
        return []
    try:
        parsed = ast.literal_eval(str(val))
        return parsed if isinstance(parsed, list) else []
    except (ValueError, SyntaxError):
        return []


def prepare_dataframe(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    """Clean raw dataset and expand multi-label list columns without target leakage."""
    data = df.copy()
    data["Vehicle Type"] = data["Vehicle Type"].fillna("none")

    rec_lists = data["Recycling"].apply(_safe_parse_list)
    for item in RECYCLE_ITEMS:
        data[f"recycle_{item.lower()}"] = rec_lists.apply(lambda items: int(item in items))

    cook_lists = data["Cooking_With"].apply(_safe_parse_list)
    for item in COOKING_ITEMS:
        data[f"cook_{item.lower()}"] = cook_lists.apply(lambda items: int(item in items))

    X = data.drop(columns=["CarbonEmission", "Recycling", "Cooking_With"])
    y = data["CarbonEmission"].astype(float)
    return X, y


def _build_preprocessor(X: pd.DataFrame) -> ColumnTransformer:
    num_cols = X.select_dtypes(include=[np.number]).columns.tolist()
    cat_cols = [c for c in X.columns if c not in num_cols]
    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), num_cols),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_cols),
        ]
    )


def _extract_feature_importances(pipe: Pipeline) -> List[Dict[str, Any]]:
    reg = pipe.named_steps["reg"]
    if not hasattr(reg, "feature_importances_"):
        return []
    pre: ColumnTransformer = pipe.named_steps["pre"]
    names = pre.get_feature_names_out()
    importances = reg.feature_importances_

    grouped: Dict[str, float] = {}
    for raw_name, imp in zip(names, importances):
        clean = raw_name.replace("num__", "").replace("cat__", "")
        # Aggregate one-hot encoded categorical levels back to base feature name
        base = clean.split("_")[0] if clean.startswith(("Body Type_", "Sex_", "Diet_", "How Often Shower_", "Heating Energy Source_", "Transport_", "Vehicle Type_", "Social Activity_", "Frequency of Traveling by Air_", "Waste Bag Size_", "Energy efficiency_")) else clean
        grouped[base] = grouped.get(base, 0.0) + float(imp)

    ranked = sorted(grouped.items(), key=lambda kv: kv[1], reverse=True)[:10]
    return [{"feature": k, "importance_pct": round(v * 100.0, 2)} for k, v in ranked]


def train_and_save_models(force: bool = False) -> Dict[str, Any]:
    """Train Random Forest, Gradient Boosting, and Ridge models and persist artifacts."""
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    if not force and SUMMARY_PATH.exists() and all((ARTIFACTS_DIR / f"{k}.joblib").exists() for k in MODEL_LABELS):
        with open(SUMMARY_PATH, "r", encoding="utf-8") as f:
            return json.load(f)

    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Training dataset not found at {DATASET_PATH}")

    raw_df = pd.read_csv(DATASET_PATH)
    X, y = prepare_dataframe(raw_df)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)

    estimators = {
        "random_forest": RandomForestRegressor(n_estimators=150, max_depth=22, min_samples_leaf=2, random_state=42, n_jobs=-1),
        "gradient_boosting": GradientBoostingRegressor(n_estimators=200, learning_rate=0.08, max_depth=4, random_state=42),
        "ridge": Ridge(alpha=1.0),
    }

    metrics: Dict[str, Dict[str, Any]] = {}
    feature_importances: Dict[str, List[Dict[str, Any]]] = {}
    test_predictions: Dict[str, np.ndarray] = {}

    for key, reg in estimators.items():
        pipe = Pipeline([("pre", _build_preprocessor(X_train)), ("reg", reg)])
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        test_predictions[key] = preds

        mae = float(mean_absolute_error(y_test, preds))
        rmse = float(root_mean_squared_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))
        mape = float(np.mean(np.abs((y_test.values - preds) / np.maximum(y_test.values, 1e-6))) * 100.0)

        metrics[key] = {
            "label": MODEL_LABELS[key],
            "mae": round(mae, 2),
            "rmse": round(rmse, 2),
            "r2": round(r2, 4),
            "mape_pct": round(mape, 2),
        }
        feature_importances[key] = _extract_feature_importances(pipe)
        joblib.dump(pipe, ARTIFACTS_DIR / f"{key}.joblib", compress=3)
        _LOADED_MODELS[key] = pipe

    # Deterministically sample 150 test points across the emission range for scatter plot
    sample_idx = np.linspace(0, len(y_test) - 1, min(150, len(y_test)), dtype=int)
    sorted_order = np.argsort(y_test.values)
    chosen_idx = sorted_order[sample_idx]
    scatter_points = []
    for idx in chosen_idx:
        scatter_points.append({
            "actual": round(float(y_test.values[idx]), 1),
            "random_forest": round(float(test_predictions["random_forest"][idx]), 1),
            "gradient_boosting": round(float(test_predictions["gradient_boosting"][idx]), 1),
            "ridge": round(float(test_predictions["ridge"][idx]), 1),
        })

    summary = {
        "dataset": {
            "name": "Individual Carbon Footprint Calculation Dataset",
            "file": "datasets/individual_carbon_footprint.csv",
            "total_rows": int(len(raw_df)),
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "feature_count": int(X.shape[1]),
            "target_column": "CarbonEmission (kg CO₂e/month)",
            "target_mean": round(float(y.mean()), 2),
            "target_min": round(float(y.min()), 2),
            "target_max": round(float(y.max()), 2),
        },
        "models": metrics,
        "feature_importances": feature_importances,
        "predicted_vs_actual_sample": scatter_points,
    }

    with open(SUMMARY_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    _EVAL_SUMMARY.clear()
    _EVAL_SUMMARY.update(summary)
    return summary


def get_model_summary() -> Dict[str, Any]:
    """Load persisted evaluation metrics, training models if artifacts do not yet exist."""
    if _EVAL_SUMMARY:
        return _EVAL_SUMMARY
    summary = train_and_save_models(force=False)
    _EVAL_SUMMARY.update(summary)
    return summary


def _get_pipeline(model_name: str) -> Pipeline:
    if model_name not in _LOADED_MODELS:
        artifact = ARTIFACTS_DIR / f"{model_name}.joblib"
        if not artifact.exists():
            train_and_save_models(force=False)
        _LOADED_MODELS[model_name] = joblib.load(artifact)
    return _LOADED_MODELS[model_name]


def _request_to_dataframe(req: MLPredictionRequest) -> pd.DataFrame:
    vehicle_type = "none" if req.transport != "private" else req.vehicle_type
    row: Dict[str, Any] = {
        "Body Type": req.body_type,
        "Sex": req.sex,
        "Diet": req.diet,
        "How Often Shower": req.how_often_shower,
        "Heating Energy Source": req.heating_energy_source,
        "Transport": req.transport,
        "Vehicle Type": vehicle_type,
        "Social Activity": req.social_activity,
        "Monthly Grocery Bill": req.monthly_grocery_bill,
        "Frequency of Traveling by Air": req.frequency_of_traveling_by_air,
        "Vehicle Monthly Distance Km": req.vehicle_monthly_distance_km if req.transport == "private" else 0.0,
        "Waste Bag Size": req.waste_bag_size,
        "Waste Bag Weekly Count": req.waste_bag_weekly_count,
        "How Long TV PC Daily Hour": req.how_long_tv_pc_daily_hour,
        "How Many New Clothes Monthly": req.how_many_new_clothes_monthly,
        "How Long Internet Daily Hour": req.how_long_internet_daily_hour,
        "Energy efficiency": req.energy_efficiency,
    }
    for item in RECYCLE_ITEMS:
        row[f"recycle_{item.lower()}"] = int(item in req.recycling)
    for item in COOKING_ITEMS:
        row[f"cook_{item.lower()}"] = int(item in req.cooking_with)
    return pd.DataFrame([row])


def predict_footprint(req: MLPredictionRequest) -> Dict[str, Any]:
    """Run trained Scikit-learn prediction and counterfactual reduction trajectory."""
    summary = get_model_summary()
    pipe = _get_pipeline(req.model_name)

    X_user = _request_to_dataframe(req)
    pred_monthly = max(0.0, float(pipe.predict(X_user)[0]))

    # Counterfactual optimized scenario evaluated through the exact same trained ML model
    opt_req = req.model_copy(deep=True)
    opt_req.energy_efficiency = "Yes"
    opt_req.recycling = ["Paper", "Plastic", "Glass", "Metal"]
    if opt_req.transport == "private":
        opt_req.vehicle_monthly_distance_km = round(opt_req.vehicle_monthly_distance_km * 0.6, 1)
    if opt_req.heating_energy_source == "coal":
        opt_req.heating_energy_source = "electricity"
    opt_req.waste_bag_weekly_count = max(1, int(round(opt_req.waste_bag_weekly_count * 0.65)))

    X_opt = _request_to_dataframe(opt_req)
    opt_monthly = max(0.0, float(pipe.predict(X_opt)[0]))
    if opt_monthly > pred_monthly:
        opt_monthly = pred_monthly

    # 12-month cumulative forecast comparing current profile vs gradual ML-optimized adoption
    months = [f"M{i}" for i in range(1, 13)]
    bau_cumulative = [round(pred_monthly * i, 1) for i in range(1, 13)]
    reduced_cumulative = []
    running = 0.0
    for i in range(1, 13):
        adoption = min(1.0, i / 6.0)
        monthly_val = pred_monthly * (1.0 - adoption) + opt_monthly * adoption
        running += monthly_val
        reduced_cumulative.append(round(running, 1))

    comparison = None
    if req.deterministic_monthly_kg is not None:
        diff = round(pred_monthly - req.deterministic_monthly_kg, 2)
        comparison = {
            "deterministic_monthly_kg": round(req.deterministic_monthly_kg, 2),
            "ml_predicted_monthly_kg": round(pred_monthly, 2),
            "difference_kg": diff,
            "explanation": (
                "Module 2 computes direct Tier-1 emissions strictly from entered energy, fuel, and waste quantities "
                "using stoichiometric/IPCC/CEA factors. Module 4's ML model predicts holistic lifestyle carbon footprint "
                "from 19 behavioral and activity features learned across 10,000 empirical profiles (including diet, "
                "air travel, shopping, heating fuel, and appliance usage)."
            ),
        }

    return {
        "model_used": req.model_name,
        "model_metrics": summary["models"][req.model_name],
        "prediction": {
            "monthly_kg_co2e": round(pred_monthly, 2),
            "annual_kg_co2e": round(pred_monthly * 12.0, 2),
            "annual_tonnes_co2e": round(pred_monthly * 12.0 / 1000.0, 3),
            "optimized_monthly_kg_co2e": round(opt_monthly, 2),
            "ml_simulated_savings_monthly_kg": round(pred_monthly - opt_monthly, 2),
        },
        "trajectory_12m": {
            "months": months,
            "baseline_cumulative_kg": bau_cumulative,
            "optimized_cumulative_kg": reduced_cumulative,
        },
        "comparison_with_calculator": comparison,
    }
