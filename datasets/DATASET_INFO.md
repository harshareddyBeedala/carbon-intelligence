# Dataset Documentation — CARBON INTELLIGENCE

## 1. Individual Carbon Footprint Dataset (ML Training & Evaluation)

- **File:** `datasets/individual_carbon_footprint.csv`
- **Records:** 10,000 individual activity profiles (20 columns: 19 input features + 1 continuous target `CarbonEmission`)
- **Target Variable:** `CarbonEmission` (range: `306` to `8,377` kg CO₂e/month; mean: `2,269.15` kg CO₂e/month; std: `1,017.68` kg CO₂e/month)
- **Provenance:** Public "Individual Carbon Footprint Calculation" dataset (originally published on Kaggle by Dilara Keles, mirrored via GitHub `CodebySiyam/Individual_Carbon_Footprints_Prediction`)
- **Features:**
  - **Demographics & Lifestyle:** `Body Type`, `Sex`, `Diet`, `Social Activity`, `Monthly Grocery Bill`, `How Many New Clothes Monthly`, `How Often Shower`
  - **Energy & Appliances:** `Heating Energy Source` (`coal`, `natural gas`, `wood`, `electricity`), `Energy efficiency` (`Yes`, `Sometimes`, `No`), `Cooking_With` (multi-label appliance list), `How Long TV PC Daily Hour`, `How Long Internet Daily Hour`
  - **Mobility:** `Transport` (`public`, `walk/bicycle`, `private`), `Vehicle Type` (`petrol`, `diesel`, `hybrid`, `lpg`, `electric`, or `none` when non-private), `Vehicle Monthly Distance Km`, `Frequency of Traveling by Air`
  - **Waste & Recycling:** `Waste Bag Size`, `Waste Bag Weekly Count`, `Recycling` (multi-label material list: `Paper`, `Plastic`, `Glass`, `Metal`)

### Preprocessing Pipeline
1. Missing `Vehicle Type` values (6,721 rows where `Transport` is `public` or `walk/bicycle`) are explicitly encoded as `'none'`.
2. Stringified Python lists in `Recycling` and `Cooking_With` are parsed with `ast.literal_eval` and multi-hot encoded into binary indicator columns.
3. Numerical columns are scaled with `StandardScaler` and categorical columns are encoded with `OneHotEncoder(handle_unknown='ignore')` inside a Scikit-learn `ColumnTransformer` + `Pipeline`, fitted strictly on the 80% training split (`8,000` rows) and evaluated on the held-out 20% test split (`2,000` rows) to prevent data leakage.

## 2. Emission Factors & Macro Benchmarks

- **Electricity Grid Factors:** Central Electricity Authority (CEA), Ministry of Power, Government of India — *CO₂ Baseline Database for the Indian Power Sector* (Version 20.0 FY 2023–24: `0.727 tCO₂/MWh`, Version 21.0 FY 2024–25: `0.710 tCO₂/MWh`, Version 22.0 FY 2025–26: `0.675 tCO₂/MWh`).
- **Fuel Combustion Factors:** 2006 IPCC Guidelines for National Greenhouse Gas Inventories, Vol. 2 (Energy) — Motor Gasoline (`69,300 kg CO₂/TJ`, density `0.740 kg/L`, NCV `44.3 TJ/Gg` -> `2.27 kg CO₂/L`), Diesel Oil (`74,100 kg CO₂/TJ` -> `2.68 kg CO₂/L`).
- **Distance, LPG & Waste Factors:** UK DESNZ / DEFRA GHG Conversion Factors (2024) — Petrol car `0.170 kg CO₂e/km`, Diesel car `0.126 kg CO₂e/km`, Average car `0.210 kg CO₂e/km`, Local Bus `0.102 kg CO₂e/pkm`, National Rail `0.0355 kg CO₂e/pkm`, LPG `2.939 kg CO₂e/kg`, Household landfill waste `0.497 kg CO₂e/kg`.
- **Global Warming Potentials ($\text{GWP}_{100}$):** IPCC AR6 — $\text{CO}_2 = 1$, Fossil $\text{CH}_4 = 29.8$, Biogenic $\text{CH}_4 = 27.0$, $\text{N}_2\text{O} = 273$.
- **Per-Capita National & Global Benchmarks:** Our World in Data (`owid-co2-data.csv`).
