"""Documented emission factor engine and stoichiometric carbon calculations.

All factors are traceable to IPCC 2006/AR6, Central Electricity Authority (India),
UK DESNZ/DEFRA 2024 Conversion Factors, and Our World in Data benchmarks.
"""

from typing import Any, Dict, List
from .schemas import CalculationRequest, CombustionLabRequest, WhatIfRequest

GRID_FACTORS: Dict[str, Dict[str, Any]] = {
    "india_cea_2023_24": {
        "label": "India Grid — CEA FY 2023–24 (v20.0)",
        "factor_kg_per_kwh": 0.727,
        "source": "Central Electricity Authority (CEA), Ministry of Power, Govt. of India — CO₂ Baseline Database v20.0 (0.727 tCO₂/MWh)",
    },
    "india_cea_2024_25": {
        "label": "India Grid — CEA FY 2024–25 (v21.0)",
        "factor_kg_per_kwh": 0.710,
        "source": "Central Electricity Authority (CEA), Ministry of Power, Govt. of India — CO₂ Baseline Database v21.0 (0.710 tCO₂/MWh)",
    },
    "india_cea_2025_26": {
        "label": "India Grid — CEA FY 2025–26 (v22.0)",
        "factor_kg_per_kwh": 0.675,
        "source": "Central Electricity Authority (CEA), Ministry of Power, Govt. of India — CO₂ Baseline Database v22.0 (0.675 tCO₂/MWh)",
    },
}

FUEL_FACTORS: Dict[str, Dict[str, Any]] = {
    "petrol": {
        "label": "Motor Gasoline (Petrol)",
        "factor": 2.27,
        "unit": "kg CO₂ / litre",
        "equation": "2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O",
        "source": "IPCC 2006 Guidelines Vol. 2 (69,300 kg CO₂/TJ, NCV 44.3 TJ/Gg, density 0.740 kg/L)",
    },
    "diesel": {
        "label": "Gas/Diesel Oil",
        "factor": 2.68,
        "unit": "kg CO₂ / litre",
        "equation": "2 C₁₆H₃₄ + 49 O₂ → 32 CO₂ + 34 H₂O",
        "source": "IPCC 2006 Guidelines Vol. 2 (74,100 kg CO₂/TJ, NCV 43.0 TJ/Gg, density 0.840 kg/L)",
    },
    "lpg": {
        "label": "Liquefied Petroleum Gas (LPG)",
        "factor": 2.939,
        "unit": "kg CO₂e / kg",
        "equation": "C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O  |  2 C₄H₁₀ + 13 O₂ → 8 CO₂ + 10 H₂O",
        "source": "UK DESNZ / DEFRA 2024 Conversion Factors (2,939.36 kg CO₂e/tonne; aligned with IPCC 2006 63,100 kg CO₂/TJ)",
    },
}

VEHICLE_KM_FACTORS: Dict[str, Dict[str, Any]] = {
    "petrol_car": {"label": "Average Petrol Passenger Car", "factor": 0.170, "source": "UK DESNZ / DEFRA 2024"},
    "diesel_car": {"label": "Average Diesel Passenger Car", "factor": 0.126, "source": "UK DESNZ / DEFRA 2024"},
    "average_car": {"label": "Average Car (Unknown Fuel)", "factor": 0.210, "source": "UK DESNZ / DEFRA 2024"},
    "small_petrol": {"label": "Small Petrol Car", "factor": 0.143, "source": "UK DESNZ / DEFRA 2024"},
    "large_petrol": {"label": "Large Petrol Car", "factor": 0.208, "source": "UK DESNZ / DEFRA 2024"},
}

PUBLIC_TRANSIT_FACTORS: Dict[str, Dict[str, Any]] = {
    "bus": {"label": "Local Bus", "factor": 0.102, "source": "UK DESNZ / DEFRA 2024 (0.102 kg CO₂e/pkm)"},
    "rail": {"label": "National Rail / Metro", "factor": 0.0355, "source": "UK DESNZ / DEFRA 2024 (0.03546 kg CO₂e/pkm)"},
    "mixed_50_50": {"label": "Mixed Bus & Rail (50/50)", "factor": 0.0688, "source": "Mean of DESNZ 2024 Bus (0.102) & Rail (0.0355)"},
}

WASTE_LANDFILL_FACTOR = {
    "label": "Household Solid Waste (Landfill)",
    "factor": 0.497,
    "unit": "kg CO₂e / kg",
    "source": "UK DESNZ / DEFRA 2024 Household Waste Landfill (497.0 kg CO₂e/tonne)",
}

# Paris 1.5°C per-capita annual target (~2.0 tCO2e/yr) and OWID 2024 benchmarks (tCO2/capita/yr)
BENCHMARKS_ANNUAL_TONNES = {
    "sustainable_target_1_5c": 2.0,
    "india_per_capita_2024": 2.19,
    "global_per_capita_2024": 4.74,
    "uk_per_capita_2024": 4.59,
    "us_per_capita_2024": 14.22,
}


def calculate_carbon_footprint(req: CalculationRequest) -> Dict[str, Any]:
    """Compute monthly and annual CO2e emissions with full scientific breakdown."""
    grid = GRID_FACTORS[req.grid_region]
    veh_meta = VEHICLE_KM_FACTORS[req.vehicle_type]
    pub_meta = PUBLIC_TRANSIT_FACTORS[req.public_transport_mode]

    electricity_kg = round(req.electricity_kwh * grid["factor_kg_per_kwh"], 3)
    petrol_kg = round(req.petrol_litres * FUEL_FACTORS["petrol"]["factor"], 3)
    diesel_kg = round(req.diesel_litres * FUEL_FACTORS["diesel"]["factor"], 3)
    fuel_kg = round(petrol_kg + diesel_kg, 3)

    vehicle_distance_kg = round(req.vehicle_km * veh_meta["factor"], 3)
    public_transport_kg = round(req.public_transport_km * pub_meta["factor"], 3)
    transportation_kg = round(vehicle_distance_kg + public_transport_kg, 3)

    lpg_kg_co2e = round(req.lpg_kg * FUEL_FACTORS["lpg"]["factor"], 3)
    waste_kg_co2e = round(req.waste_kg * WASTE_LANDFILL_FACTOR["factor"], 3)

    total_monthly_kg = round(
        electricity_kg + fuel_kg + transportation_kg + lpg_kg_co2e + waste_kg_co2e, 3
    )
    total_annual_kg = round(total_monthly_kg * 12.0, 2)
    total_annual_tonnes = round(total_annual_kg / 1000.0, 3)

    # 5 analytical categories required in Module 3
    analysis_categories = [
        {"id": "electricity", "label": "Electricity", "kg_co2e_month": electricity_kg},
        {"id": "fuel", "label": "Direct Fuel (Petrol & Diesel)", "kg_co2e_month": fuel_kg},
        {"id": "transportation", "label": "Transportation (Vehicle km & Transit)", "kg_co2e_month": transportation_kg},
        {"id": "household", "label": "Household Cooking (LPG)", "kg_co2e_month": lpg_kg_co2e},
        {"id": "waste", "label": "Solid Waste (Landfill)", "kg_co2e_month": waste_kg_co2e},
    ]

    for item in analysis_categories:
        pct = (item["kg_co2e_month"] / total_monthly_kg * 100.0) if total_monthly_kg > 0 else 0.0
        item["percentage"] = round(pct, 2)
        item["kg_co2e_year"] = round(item["kg_co2e_month"] * 12.0, 2)

    largest_source = max(analysis_categories, key=lambda c: c["kg_co2e_month"])

    # Mature tree absorbs ~21.77 kg CO2/year (EPA/Arbor Day standard reference ~21-22 kg/yr)
    trees_needed_annual = round(total_annual_kg / 21.77, 1) if total_annual_kg > 0 else 0.0

    double_count_warning = (
        (req.petrol_litres > 0 or req.diesel_litres > 0) and req.vehicle_km > 0
    )

    assumptions: List[Dict[str, str]] = [
        {
            "parameter": "Electricity",
            "input": f"{req.electricity_kwh:.1f} kWh/month",
            "factor": f"{grid['factor_kg_per_kwh']:.3f} kg CO₂/kWh",
            "result": f"{electricity_kg:.2f} kg CO₂e/month",
            "source": grid["source"],
        },
        {
            "parameter": "Petrol Combustion",
            "input": f"{req.petrol_litres:.1f} L/month",
            "factor": f"{FUEL_FACTORS['petrol']['factor']:.2f} kg CO₂/L",
            "result": f"{petrol_kg:.2f} kg CO₂e/month",
            "source": FUEL_FACTORS["petrol"]["source"],
        },
        {
            "parameter": "Diesel Combustion",
            "input": f"{req.diesel_litres:.1f} L/month",
            "factor": f"{FUEL_FACTORS['diesel']['factor']:.2f} kg CO₂/L",
            "result": f"{diesel_kg:.2f} kg CO₂e/month",
            "source": FUEL_FACTORS["diesel"]["source"],
        },
        {
            "parameter": f"Private Vehicle Distance ({veh_meta['label']})",
            "input": f"{req.vehicle_km:.1f} km/month",
            "factor": f"{veh_meta['factor']:.3f} kg CO₂e/km",
            "result": f"{vehicle_distance_kg:.2f} kg CO₂e/month",
            "source": veh_meta["source"],
        },
        {
            "parameter": f"Public Transport ({pub_meta['label']})",
            "input": f"{req.public_transport_km:.1f} pkm/month",
            "factor": f"{pub_meta['factor']:.4f} kg CO₂e/pkm",
            "result": f"{public_transport_kg:.2f} kg CO₂e/month",
            "source": pub_meta["source"],
        },
        {
            "parameter": "Household LPG",
            "input": f"{req.lpg_kg:.2f} kg/month",
            "factor": f"{FUEL_FACTORS['lpg']['factor']:.3f} kg CO₂e/kg",
            "result": f"{lpg_kg_co2e:.2f} kg CO₂e/month",
            "source": FUEL_FACTORS["lpg"]["source"],
        },
        {
            "parameter": "Household Solid Waste",
            "input": f"{req.waste_kg:.1f} kg/month",
            "factor": f"{WASTE_LANDFILL_FACTOR['factor']:.3f} kg CO₂e/kg",
            "result": f"{waste_kg_co2e:.2f} kg CO₂e/month",
            "source": WASTE_LANDFILL_FACTOR["source"],
        },
    ]

    intensity_rating = (
        "Low (Within 1.5°C Budget)"
        if total_annual_tonnes <= 2.0
        else "Moderate (Near National Avg)"
        if total_annual_tonnes <= 4.7
        else "Elevated (Above Global Avg)"
    )

    return {
        "inputs": req.model_dump(),
        "breakdown": {
            "electricity_kg": electricity_kg,
            "petrol_kg": petrol_kg,
            "diesel_kg": diesel_kg,
            "fuel_kg": fuel_kg,
            "vehicle_distance_kg": vehicle_distance_kg,
            "public_transport_kg": public_transport_kg,
            "transportation_kg": transportation_kg,
            "household_lpg_kg": lpg_kg_co2e,
            "waste_kg": waste_kg_co2e,
        },
        "totals": {
            "monthly_kg_co2e": total_monthly_kg,
            "annual_kg_co2e": total_annual_kg,
            "annual_tonnes_co2e": total_annual_tonnes,
            "trees_needed_annual": trees_needed_annual,
            "intensity_rating": intensity_rating,
        },
        "analysis": {
            "categories": analysis_categories,
            "largest_source": largest_source,
            "double_count_warning": double_count_warning,
        },
        "benchmarks_annual_tonnes": BENCHMARKS_ANNUAL_TONNES,
        "assumptions": assumptions,
    }


COMBUSTION_SPECIES: Dict[str, Dict[str, Any]] = {
    "octane": {
        "name": "Octane (Petrol / Gasoline surrogate)",
        "formula": "C₈H₁₈",
        "equation": "2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O",
        "molar_mass_g": 114.23,
        "density_kg_per_unit": 0.740,
        "unit": "litres",
        "co2_moles_per_mole_fuel": 8.0,
        "o2_moles_per_mole_fuel": 12.5,
        "h2o_moles_per_mole_fuel": 9.0,
        "lhv_mj_per_kg": 44.3,
    },
    "hexadecane": {
        "name": "Hexadecane (Diesel surrogate)",
        "formula": "C₁₆H₃₄",
        "equation": "2 C₁₆H₃₄ + 49 O₂ → 32 CO₂ + 34 H₂O",
        "molar_mass_g": 226.44,
        "density_kg_per_unit": 0.840,
        "unit": "litres",
        "co2_moles_per_mole_fuel": 16.0,
        "o2_moles_per_mole_fuel": 24.5,
        "h2o_moles_per_mole_fuel": 17.0,
        "lhv_mj_per_kg": 43.0,
    },
    "propane": {
        "name": "Propane (LPG primary component)",
        "formula": "C₃H₈",
        "equation": "C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O",
        "molar_mass_g": 44.10,
        "density_kg_per_unit": 1.0,
        "unit": "kg",
        "co2_moles_per_mole_fuel": 3.0,
        "o2_moles_per_mole_fuel": 5.0,
        "h2o_moles_per_mole_fuel": 4.0,
        "lhv_mj_per_kg": 46.3,
    },
    "methane": {
        "name": "Methane (Natural Gas / CNG)",
        "formula": "CH₄",
        "equation": "CH₄ + 2 O₂ → CO₂ + 2 H₂O",
        "molar_mass_g": 16.04,
        "density_kg_per_unit": 1.0,
        "unit": "kg",
        "co2_moles_per_mole_fuel": 1.0,
        "o2_moles_per_mole_fuel": 2.0,
        "h2o_moles_per_mole_fuel": 2.0,
        "lhv_mj_per_kg": 50.0,
    },
    "coal_carbon": {
        "name": "Bituminous Coal (Carbon-equivalent)",
        "formula": "C",
        "equation": "C + O₂ → CO₂",
        "molar_mass_g": 12.011,
        "density_kg_per_unit": 1.0,
        "unit": "kg",
        "co2_moles_per_mole_fuel": 1.0,
        "o2_moles_per_mole_fuel": 1.0,
        "h2o_moles_per_mole_fuel": 0.0,
        "lhv_mj_per_kg": 25.8,
    },
}


def calculate_combustion_stoichiometry(req: CombustionLabRequest) -> Dict[str, Any]:
    """Compute stoichiometric O2 demand, CO2 output, and energy released for hydrocarbon combustion."""
    spec = COMBUSTION_SPECIES[req.fuel_id]
    mass_kg = req.amount * spec["density_kg_per_unit"]
    mass_g = mass_kg * 1000.0
    moles_fuel = mass_g / spec["molar_mass_g"]
    moles_o2 = moles_fuel * spec["o2_moles_per_mole_fuel"]
    moles_co2 = moles_fuel * spec["co2_moles_per_mole_fuel"]
    moles_h2o = moles_fuel * spec["h2o_moles_per_mole_fuel"]

    co2_mass_kg = (moles_co2 * 44.01) / 1000.0
    o2_mass_kg = (moles_o2 * 32.00) / 1000.0
    h2o_mass_kg = (moles_h2o * 18.015) / 1000.0
    energy_mj = mass_kg * spec["lhv_mj_per_kg"]

    return {
        "fuel_id": req.fuel_id,
        "name": spec["name"],
        "formula": spec["formula"],
        "equation": spec["equation"],
        "input_amount": req.amount,
        "input_unit": spec["unit"],
        "fuel_mass_kg": round(mass_kg, 3),
        "moles_fuel": round(moles_fuel, 2),
        "moles_o2": round(moles_o2, 2),
        "moles_co2": round(moles_co2, 2),
        "moles_h2o": round(moles_h2o, 2),
        "o2_mass_kg": round(o2_mass_kg, 3),
        "co2_mass_kg": round(co2_mass_kg, 3),
        "h2o_mass_kg": round(h2o_mass_kg, 3),
        "energy_mj": round(energy_mj, 2),
    }


def simulate_what_if(req: WhatIfRequest) -> Dict[str, Any]:
    """Compare baseline emissions against a user-defined What-If reduction scenario."""
    base = calculate_carbon_footprint(req.calculation_input)
    inp = req.calculation_input

    # Shift private vehicle_km to electrified rail/metro
    shifted_km = inp.vehicle_km * (req.transit_shift_pct / 100.0)
    new_vehicle_km = round(inp.vehicle_km - shifted_km, 2)
    new_public_km = round(inp.public_transport_km + shifted_km, 2)

    sim_input = CalculationRequest(
        electricity_kwh=round(inp.electricity_kwh * (1.0 - req.solar_offset_pct / 100.0), 2),
        grid_region=inp.grid_region,
        petrol_litres=round(inp.petrol_litres * (1.0 - req.fuel_reduction_pct / 100.0), 2),
        diesel_litres=round(inp.diesel_litres * (1.0 - req.fuel_reduction_pct / 100.0), 2),
        vehicle_km=new_vehicle_km,
        vehicle_type=inp.vehicle_type,
        public_transport_km=new_public_km,
        public_transport_mode="rail" if req.transit_shift_pct > 0 else inp.public_transport_mode,
        lpg_kg=round(inp.lpg_kg * (1.0 - req.lpg_efficiency_pct / 100.0), 2),
        waste_kg=round(inp.waste_kg * (1.0 - req.waste_recycling_pct / 100.0), 2),
    )
    sim = calculate_carbon_footprint(sim_input)

    monthly_saved_kg = round(base["totals"]["monthly_kg_co2e"] - sim["totals"]["monthly_kg_co2e"], 2)
    annual_saved_kg = round(monthly_saved_kg * 12.0, 2)
    annual_saved_tonnes = round(annual_saved_kg / 1000.0, 3)
    pct_reduction = round(
        (monthly_saved_kg / base["totals"]["monthly_kg_co2e"] * 100.0)
        if base["totals"]["monthly_kg_co2e"] > 0
        else 0.0,
        2,
    )
    trees_equivalent_saved = round(annual_saved_kg / 21.77, 1) if annual_saved_kg > 0 else 0.0

    category_comparison = []
    for base_cat, sim_cat in zip(base["analysis"]["categories"], sim["analysis"]["categories"]):
        category_comparison.append(
            {
                "id": base_cat["id"],
                "label": base_cat["label"],
                "baseline_kg": base_cat["kg_co2e_month"],
                "simulated_kg": sim_cat["kg_co2e_month"],
                "saved_kg": round(base_cat["kg_co2e_month"] - sim_cat["kg_co2e_month"], 2),
            }
        )

    return {
        "baseline": base,
        "simulated": sim,
        "savings": {
            "monthly_kg_co2e": monthly_saved_kg,
            "annual_kg_co2e": annual_saved_kg,
            "annual_tonnes_co2e": annual_saved_tonnes,
            "percentage_reduction": pct_reduction,
            "trees_equivalent_saved": trees_equivalent_saved,
        },
        "category_comparison": category_comparison,
    }
