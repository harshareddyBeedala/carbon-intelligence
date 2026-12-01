"""Automated test suite for CARBON INTELLIGENCE backend, ML pipeline, and PDF export."""

import unittest
from fastapi.testclient import TestClient

from backend.app import app


class CarbonIntelligenceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def test_homepage_and_health_no_auth_required(self) -> None:
        home = self.client.get("/")
        self.assertEqual(home.status_code, 200)
        self.assertIn("CARBON INTELLIGENCE", home.text)
        self.assertNotIn("Sign Up", home.text)

        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        payload = health.json()
        self.assertEqual(payload["status"], "ok")
        self.assertEqual(payload["dataset_rows"], 10000)
        self.assertIn("random_forest", payload["models_loaded"])

    def test_calculator_deterministic_math(self) -> None:
        resp = self.client.post(
            "/api/calculate",
            json={
                "electricity_kwh": 200,
                "grid_region": "india_cea_2023_24",
                "petrol_litres": 20,
                "diesel_litres": 10,
                "vehicle_km": 0,
                "vehicle_type": "petrol_car",
                "public_transport_km": 100,
                "public_transport_mode": "bus",
                "lpg_kg": 14.2,
                "waste_kg": 20,
            },
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        b = data["calculation"]["breakdown"]
        self.assertAlmostEqual(b["electricity_kg"], 200 * 0.727, places=2)
        self.assertAlmostEqual(b["petrol_kg"], 20 * 2.27, places=2)
        self.assertAlmostEqual(b["diesel_kg"], 10 * 2.68, places=2)
        self.assertAlmostEqual(b["public_transport_kg"], 100 * 0.102, places=2)
        self.assertAlmostEqual(b["household_lpg_kg"], 14.2 * 2.939, places=2)
        self.assertAlmostEqual(b["waste_kg"], 20 * 0.497, places=2)
        self.assertGreater(len(data["recommendations"]), 3)
        self.assertEqual(data["recommendations"][0]["priority"], 1)

    def test_ml_prediction_and_metrics(self) -> None:
        for model_name in ["random_forest", "gradient_boosting", "ridge"]:
            resp = self.client.post(
                "/api/predict",
                json={
                    "model_name": model_name,
                    "transport": "private",
                    "vehicle_type": "petrol",
                    "vehicle_monthly_distance_km": 800,
                    "diet": "omnivore",
                    "energy_efficiency": "No",
                },
            )
            self.assertEqual(resp.status_code, 200)
            body = resp.json()
            self.assertGreater(body["model_metrics"]["r2"], 0.90)
            self.assertGreater(body["prediction"]["monthly_kg_co2e"], 200)
            self.assertEqual(len(body["trajectory_12m"]["months"]), 12)

    def test_pdf_report_download(self) -> None:
        resp = self.client.post(
            "/api/report/pdf",
            json={
                "calculation_input": {"electricity_kwh": 250, "petrol_litres": 35, "lpg_kg": 14.2, "waste_kg": 25},
                "ml_input": {"model_name": "random_forest"},
                "notes": "Automated test verification",
            },
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.headers["content-type"], "application/pdf")
        self.assertTrue(resp.content.startswith(b"%PDF"))
        self.assertGreater(len(resp.content), 2000)

    def test_what_if_simulator_and_chemistry_lab(self) -> None:
        sim = self.client.post(
            "/api/simulate",
            json={
                "calculation_input": {"electricity_kwh": 300, "petrol_litres": 40, "waste_kg": 30},
                "solar_offset_pct": 50,
                "fuel_reduction_pct": 25,
                "transit_shift_pct": 0,
                "lpg_efficiency_pct": 20,
                "waste_recycling_pct": 50,
            },
        )
        self.assertEqual(sim.status_code, 200)
        self.assertGreater(sim.json()["savings"]["monthly_kg_co2e"], 0)

        chem = self.client.post(
            "/api/chemistry/combustion",
            json={"fuel_id": "octane", "amount": 10},
        )
        self.assertEqual(chem.status_code, 200)
        self.assertIn("CO₂", chem.json()["equation"])
        self.assertGreater(chem.json()["co2_mass_kg"], 20)

    def test_history_crud(self) -> None:
        created = self.client.post(
            "/api/history",
            json={"label": "UnitTest Snapshot", "calculation_input": {"electricity_kwh": 150}},
        )
        self.assertEqual(created.status_code, 200)
        rec_id = created.json()["record"]["id"]

        listed = self.client.get("/api/history")
        self.assertEqual(listed.status_code, 200)
        ids = [r["id"] for r in listed.json()["records"]]
        self.assertIn(rec_id, ids)

        deleted = self.client.delete(f"/api/history/{rec_id}")
        self.assertEqual(deleted.status_code, 200)


if __name__ == "__main__":
    unittest.main()
