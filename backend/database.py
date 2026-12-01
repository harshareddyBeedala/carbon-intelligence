"""SQLite persistence layer for CARBON INTELLIGENCE Emission History."""

import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "carbon_intelligence.db"


def get_db_path() -> Path:
    env_path = os.getenv("DATABASE_PATH")
    path = Path(env_path) if env_path else DEFAULT_DB_PATH
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(str(get_db_path()), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create tables if they do not exist."""
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS emission_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                label TEXT NOT NULL,
                inputs_json TEXT NOT NULL,
                breakdown_json TEXT NOT NULL,
                total_monthly_kg REAL NOT NULL,
                total_annual_tonnes REAL NOT NULL,
                largest_source TEXT NOT NULL
            )
            """
        )
        conn.commit()


def list_history(limit: int = 50) -> List[Dict[str, Any]]:
    """Return saved emission calculations ordered newest first."""
    init_db()
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT id, created_at, label, inputs_json, breakdown_json,
                   total_monthly_kg, total_annual_tonnes, largest_source
            FROM emission_history
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    results: List[Dict[str, Any]] = []
    for r in rows:
        results.append(
            {
                "id": r["id"],
                "created_at": r["created_at"],
                "label": r["label"],
                "inputs": json.loads(r["inputs_json"]),
                "breakdown": json.loads(r["breakdown_json"]),
                "total_monthly_kg": r["total_monthly_kg"],
                "total_annual_tonnes": r["total_annual_tonnes"],
                "largest_source": r["largest_source"],
            }
        )
    return results


def save_history_record(label: str, calc_result: Dict[str, Any]) -> Dict[str, Any]:
    """Persist a calculation snapshot to SQLite and return the saved row."""
    init_db()
    created_at = datetime.now(timezone.utc).isoformat()
    clean_label = (label or "").strip() or f"Assessment {created_at[:10]}"
    inputs_json = json.dumps(calc_result["inputs"])
    breakdown_json = json.dumps(calc_result["breakdown"])
    total_monthly_kg = float(calc_result["totals"]["monthly_kg_co2e"])
    total_annual_tonnes = float(calc_result["totals"]["annual_tonnes_co2e"])
    largest_source = str(calc_result["analysis"]["largest_source"]["label"])

    with _connect() as conn:
        cur = conn.execute(
            """
            INSERT INTO emission_history (
                created_at, label, inputs_json, breakdown_json,
                total_monthly_kg, total_annual_tonnes, largest_source
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                created_at,
                clean_label,
                inputs_json,
                breakdown_json,
                total_monthly_kg,
                total_annual_tonnes,
                largest_source,
            ),
        )
        conn.commit()
        new_id = cur.lastrowid

    return {
        "id": new_id,
        "created_at": created_at,
        "label": clean_label,
        "inputs": calc_result["inputs"],
        "breakdown": calc_result["breakdown"],
        "total_monthly_kg": total_monthly_kg,
        "total_annual_tonnes": total_annual_tonnes,
        "largest_source": largest_source,
    }


def delete_history_record(record_id: int) -> bool:
    """Delete a single history record by ID. Returns True if deleted."""
    init_db()
    with _connect() as conn:
        cur = conn.execute("DELETE FROM emission_history WHERE id = ?", (record_id,))
        conn.commit()
        return cur.rowcount > 0
