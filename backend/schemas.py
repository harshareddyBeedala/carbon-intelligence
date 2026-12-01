"""Pydantic schemas for CARBON INTELLIGENCE API endpoints."""

from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class CalculationRequest(BaseModel):
    """Input activity data for deterministic carbon footprint calculation."""

    electricity_kwh: float = Field(250.0, ge=0, le=100000, description="Monthly electricity consumption in kWh")
    grid_region: Literal[
        "india_cea_2023_24",
        "india_cea_2024_25",
        "india_cea_2025_26",
    ] = Field("india_cea_2023_24", description="Electricity grid emission factor dataset")

    petrol_litres: float = Field(35.0, ge=0, le=10000, description="Monthly petrol consumption in litres")
    diesel_litres: float = Field(0.0, ge=0, le=10000, description="Monthly diesel consumption in litres")
    vehicle_km: float = Field(0.0, ge=0, le=50000, description="Monthly private vehicle distance in km")
    vehicle_type: Literal["petrol_car", "diesel_car", "average_car", "small_petrol", "large_petrol"] = Field(
        "petrol_car", description="Vehicle category when distance-based estimation is used"
    )
    public_transport_km: float = Field(180.0, ge=0, le=50000, description="Monthly public transport distance in passenger-km")
    public_transport_mode: Literal["bus", "rail", "mixed_50_50"] = Field(
        "mixed_50_50", description="Public transit mode"
    )

    lpg_kg: float = Field(14.2, ge=0, le=5000, description="Monthly LPG consumption in kg (14.2 kg = 1 standard domestic cylinder)")
    waste_kg: float = Field(25.0, ge=0, le=10000, description="Monthly household solid waste generated in kg")


class MLPredictionRequest(BaseModel):
    """Activity and lifestyle features matching the Individual Carbon Footprint dataset."""

    model_name: Literal["random_forest", "gradient_boosting", "ridge"] = Field(
        "random_forest", description="Trained Scikit-learn model identifier"
    )
    body_type: Literal["underweight", "normal", "overweight", "obese"] = "normal"
    sex: Literal["female", "male"] = "male"
    diet: Literal["vegan", "vegetarian", "pescatarian", "omnivore"] = "omnivore"
    how_often_shower: Literal["less frequently", "daily", "twice a day", "more frequently"] = "daily"
    heating_energy_source: Literal["electricity", "natural gas", "wood", "coal"] = "electricity"
    transport: Literal["walk/bicycle", "public", "private"] = "private"
    vehicle_type: Literal["none", "electric", "hybrid", "lpg", "petrol", "diesel"] = "petrol"
    social_activity: Literal["never", "sometimes", "often"] = "sometimes"
    monthly_grocery_bill: float = Field(175.0, ge=0, le=2000)
    frequency_of_traveling_by_air: Literal["never", "rarely", "frequently", "very frequently"] = "rarely"
    vehicle_monthly_distance_km: float = Field(600.0, ge=0, le=20000)
    waste_bag_size: Literal["small", "medium", "large", "extra large"] = "medium"
    waste_bag_weekly_count: int = Field(3, ge=0, le=30)
    how_long_tv_pc_daily_hour: float = Field(6.0, ge=0, le=24)
    how_many_new_clothes_monthly: int = Field(4, ge=0, le=100)
    how_long_internet_daily_hour: float = Field(6.0, ge=0, le=24)
    energy_efficiency: Literal["Yes", "Sometimes", "No"] = "Sometimes"
    recycling: List[Literal["Paper", "Plastic", "Glass", "Metal"]] = Field(default_factory=lambda: ["Paper", "Plastic"])
    cooking_with: List[Literal["Stove", "Oven", "Microwave", "Grill", "Airfryer"]] = Field(
        default_factory=lambda: ["Stove", "Microwave"]
    )
    deterministic_monthly_kg: Optional[float] = Field(
        None, description="Optional Module 2 deterministic estimate for side-by-side comparison"
    )


class ReportRequest(BaseModel):
    """Payload used to generate a downloadable scientific PDF report."""

    calculation_input: CalculationRequest
    ml_input: Optional[MLPredictionRequest] = None
    selected_recommendations: List[str] = Field(default_factory=list)
    notes: str = ""


class HistoryCreateRequest(BaseModel):
    """Payload to save a carbon calculation snapshot into persistent history."""

    label: str = Field("", max_length=120, description="Optional descriptive label for this assessment")
    calculation_input: CalculationRequest


class WhatIfRequest(BaseModel):
    """Parameters for interactive What-If Carbon Reduction simulation."""

    calculation_input: CalculationRequest
    solar_offset_pct: float = Field(0.0, ge=0, le=100, description="Percentage of electricity offset by solar/renewables")
    fuel_reduction_pct: float = Field(0.0, ge=0, le=100, description="Percentage reduction in petrol/diesel fuel use")
    transit_shift_pct: float = Field(0.0, ge=0, le=100, description="Percentage of private vehicle km shifted to rail/metro")
    lpg_efficiency_pct: float = Field(0.0, ge=0, le=100, description="Percentage reduction in LPG via induction/pressure cooking")
    waste_recycling_pct: float = Field(0.0, ge=0, le=100, description="Percentage of landfill waste diverted to composting/recycling")


class CombustionLabRequest(BaseModel):
    """Input for interactive stoichiometric combustion calculation."""

    fuel_id: Literal["octane", "hexadecane", "propane", "methane", "coal_carbon"] = "octane"
    amount: float = Field(10.0, gt=0, le=100000, description="Fuel quantity (litres for liquid fuels, kg for gas/solid)")
