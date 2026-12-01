"""Reproducible training entry point for CARBON INTELLIGENCE ML models."""

import json
from backend.ml_engine import train_and_save_models


def main() -> None:
    print("Training Scikit-learn carbon footprint regression models (80/20 split on 10,000 records)...")
    summary = train_and_save_models(force=True)
    print(json.dumps(summary["models"], indent=2))
    print("Saved trained pipelines and evaluation summary to backend/artifacts/")


if __name__ == "__main__":
    main()
