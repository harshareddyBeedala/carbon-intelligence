"""Prioritized carbon footprint reduction recommendation engine."""

from typing import Any, Dict, List


def generate_recommendations(calc_result: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Return practical reduction actions sorted by the user's highest-emitting sources."""
    b = calc_result["breakdown"]
    inputs = calc_result["inputs"]
    total = max(calc_result["totals"]["monthly_kg_co2e"], 0.001)

    candidates: List[Dict[str, Any]] = []

    if b["electricity_kg"] > 0:
        savings_led = round(b["electricity_kg"] * 0.22, 2)
        candidates.append({
            "id": "elec_efficiency",
            "category": "Electricity",
            "source_kg": b["electricity_kg"],
            "title": "Upgrade to BEE 5-Star Appliances, BLDC Fans & LED Lighting",
            "action": (
                "Replace incandescent/CFL bulbs with LEDs, switch ceiling fans to 28W BLDC motors, "
                "set AC thermostats to 24–26 °C, and eliminate standby phantom loads."
            ),
            "monthly_savings_kg": savings_led,
            "annual_savings_kg": round(savings_led * 12, 1),
            "reduction_pct_of_total": round(savings_led / total * 100, 1),
            "effort": "Low–Medium",
            "chemistry_note": "Reduces coal-dominated thermal power generation demand (C + O₂ → CO₂).",
        })
        if inputs["electricity_kwh"] >= 150:
            savings_solar = round(b["electricity_kg"] * 0.65, 2)
            candidates.append({
                "id": "rooftop_solar",
                "category": "Electricity",
                "source_kg": b["electricity_kg"],
                "title": "Adopt Rooftop Solar PV or Green Grid Tariff",
                "action": (
                    "Installing a 1–3 kW grid-tied rooftop solar PV system offsets ~65% of typical daytime residential "
                    "coal/gas grid electricity."
                ),
                "monthly_savings_kg": savings_solar,
                "annual_savings_kg": round(savings_solar * 12, 1),
                "reduction_pct_of_total": round(savings_solar / total * 100, 1),
                "effort": "High (High Impact)",
                "chemistry_note": "Photovoltaic conversion generates electrons without hydrocarbon combustion.",
            })

    if b["fuel_kg"] > 0:
        savings_fuel = round(b["fuel_kg"] * 0.35, 2)
        candidates.append({
            "id": "reduce_fossil_fuel",
            "category": "Direct Fuel (Petrol & Diesel)",
            "source_kg": b["fuel_kg"],
            "title": "Replace 35% of Private Fuel Trips with Public Transit or Carpooling",
            "action": (
                "Shifting 1–2 weekly commutes to metro/rail or shared rides immediately lowers direct tailpipe "
                "hydrocarbon combustion, maintains tyre pressure, and cuts idling."
            ),
            "monthly_savings_kg": savings_fuel,
            "annual_savings_kg": round(savings_fuel * 12, 1),
            "reduction_pct_of_total": round(savings_fuel / total * 100, 1),
            "effort": "Medium",
            "chemistry_note": "Every 1 litre of petrol saved prevents ~2.27 kg of stoichiometric CO₂ formation.",
        })

    if b["transportation_kg"] > 0:
        # Shifting private vehicle distance to rail or active mobility
        veh_kg = b["vehicle_distance_kg"]
        pub_kg = b["public_transport_kg"]
        savings_trans = round(veh_kg * 0.50 + pub_kg * 0.15, 2)
        if savings_trans > 0:
            candidates.append({
                "id": "modal_shift_transit",
                "category": "Transportation",
                "source_kg": b["transportation_kg"],
                "title": "Modal Shift: Active Mobility (<3 km) & Electrified Rail/Metro",
                "action": (
                    "Walk or cycle trips under 3 km and shift half of personal vehicle km to rail/metro "
                    "(0.0355 kg CO₂e/pkm vs 0.170 kg CO₂e/km for a petrol car)."
                ),
                "monthly_savings_kg": savings_trans,
                "annual_savings_kg": round(savings_trans * 12, 1),
                "reduction_pct_of_total": round(savings_trans / total * 100, 1),
                "effort": "Medium",
                "chemistry_note": "High passenger occupancy lowers energy & CO₂e per passenger-kilometre by >75%.",
            })

    if b["household_lpg_kg"] > 0:
        savings_lpg = round(b["household_lpg_kg"] * 0.25, 2)
        candidates.append({
            "id": "clean_cooking_efficiency",
            "category": "Household Cooking (LPG)",
            "source_kg": b["household_lpg_kg"],
            "title": "Pressure Cooking, Lids & Hybrid Induction Cooking",
            "action": (
                "Use pressure cookers and covered pans (cuts LPG gas burn by 20–30%), clean burner jets for "
                "complete blue-flame combustion, and shift boiling tasks to electric induction."
            ),
            "monthly_savings_kg": savings_lpg,
            "annual_savings_kg": round(savings_lpg * 12, 1),
            "reduction_pct_of_total": round(savings_lpg / total * 100, 1),
            "effort": "Low",
            "chemistry_note": "Cuts propane/butane combustion (C₃H₈ + 5O₂ → 3CO₂ + 4H₂O) & indoor NOₓ.",
        })

    if b["waste_kg"] > 0:
        savings_waste = round(b["waste_kg"] * 0.60, 2)
        candidates.append({
            "id": "waste_compost_recycle",
            "category": "Solid Waste (Landfill)",
            "source_kg": b["waste_kg"],
            "title": "Segregate Organics for Composting & Recycle Paper/Metal/Plastic",
            "action": (
                "Diverting kitchen organics (~50% of household waste) to aerobic composting and recycling dry "
                "fractions prevents anaerobic landfill methane generation."
            ),
            "monthly_savings_kg": savings_waste,
            "annual_savings_kg": round(savings_waste * 12, 1),
            "reduction_pct_of_total": round(savings_waste / total * 100, 1),
            "effort": "Low",
            "chemistry_note": "Aerobic composting avoids anaerobic methanogenesis (CH₄ has GWP₁₀₀ = 27–29.8).",
        })

    # Always include a general circular-economy lifestyle recommendation
    candidates.append({
        "id": "circular_consumption",
        "category": "Lifecycle & Materials",
        "source_kg": 0.0,
        "title": "Reuse Packaging, Repair Electronics & Choose Local Seasonal Food",
        "action": (
            "Extending device and clothing lifespans and prioritising plant-forward meals curbs upstream "
            "Scope 3 manufacturing, fertiliser (N₂O), and cold-chain logistics emissions."
        ),
        "monthly_savings_kg": round(total * 0.08, 2),
        "annual_savings_kg": round(total * 0.08 * 12, 1),
        "reduction_pct_of_total": 8.0,
        "effort": "Low",
        "chemistry_note": "Lowers embodied industrial emissions and agricultural N₂O (GWP₁₀₀ = 273).",
    })

    # Prioritize strictly by largest user emission source first, then highest savings
    candidates.sort(key=lambda r: (r["source_kg"], r["monthly_savings_kg"]), reverse=True)
    for idx, rec in enumerate(candidates, start=1):
        rec["priority"] = idx
    return candidates
