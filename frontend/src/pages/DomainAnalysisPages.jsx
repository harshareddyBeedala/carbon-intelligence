import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Car, Zap, Flame, Trash2 } from 'lucide-react';
import StatCard from '../components/StatCard';

export function TransportationPage({ calcData }) {
  const b = calcData?.calculation?.breakdown;
  const inputs = calcData?.calculation?.inputs;
  if (!b) return null;

  const modeComparison = [
    { mode: 'Rail / Metro', factor: 0.0355 },
    { mode: 'Mixed Transit', factor: 0.0688 },
    { mode: 'Local Bus', factor: 0.102 },
    { mode: 'Diesel Car', factor: 0.126 },
    { mode: 'Small Petrol', factor: 0.143 },
    { mode: 'Petrol Car', factor: 0.170 },
    { mode: 'Large Petrol', factor: 0.208 },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">Transportation Emissions Analysis</h2>
        <p className="mt-1 text-xs text-slate-500">
          UK DESNZ / DEFRA 2024 passenger-km and vehicle-km intensity comparison.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Private Vehicle (km)"
          value={`${b.vehicle_distance_kg.toFixed(1)} kg`}
          subtitle={`${inputs.vehicle_km} km/mo (${inputs.vehicle_type})`}
          icon={Car}
          accent="navy"
        />
        <StatCard
          title="Public Transit (pkm)"
          value={`${b.public_transport_kg.toFixed(1)} kg`}
          subtitle={`${inputs.public_transport_km} pkm/mo (${inputs.public_transport_mode})`}
          icon={Car}
          accent="emerald"
        />
        <StatCard
          title="Total Transport"
          value={`${b.transportation_kg.toFixed(1)} kg`}
          subtitle={`${(b.transportation_kg * 12).toFixed(0)} kg CO₂e / year`}
          icon={Car}
          accent="teal"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-[#0B192C]">
          Emission Intensity by Mode (kg CO₂e per km / pkm)
        </h3>
        <p className="mb-4 text-xs text-slate-500">
          Shifting from a petrol car (0.170 kg/km) to rail/metro (0.0355 kg/pkm) cuts per-km emissions by 79%.
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={modeComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mode" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => `${v} kg CO₂e/km`} />
              <Bar dataKey="factor" radius={[8, 8, 0, 0]}>
                {modeComparison.map((_, i) => (
                  <Cell key={i} fill={i < 3 ? '#059669' : '#0B192C'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function ElectricityPage({ calcData }) {
  const b = calcData?.calculation?.breakdown;
  const inputs = calcData?.calculation?.inputs;
  if (!b) return null;

  const gridData = [
    { year: 'CEA FY 2023–24', factor: 0.727, monthly: Number((inputs.electricity_kwh * 0.727).toFixed(1)) },
    { year: 'CEA FY 2024–25', factor: 0.710, monthly: Number((inputs.electricity_kwh * 0.710).toFixed(1)) },
    { year: 'CEA FY 2025–26', factor: 0.675, monthly: Number((inputs.electricity_kwh * 0.675).toFixed(1)) },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">Electricity &amp; Grid Intensity Analysis</h2>
        <p className="mt-1 text-xs text-slate-500">
          Central Electricity Authority (CEA), Ministry of Power, Govt. of India CO₂ Baseline Database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Monthly Consumption"
          value={`${inputs.electricity_kwh} kWh`}
          subtitle={`Grid: ${inputs.grid_region}`}
          icon={Zap}
          accent="amber"
        />
        <StatCard
          title="Monthly Grid CO₂e"
          value={`${b.electricity_kg.toFixed(1)} kg`}
          subtitle={`${(b.electricity_kg * 12).toFixed(0)} kg CO₂e / year`}
          icon={Zap}
          accent="navy"
        />
        <StatCard
          title="Rooftop Solar Potential"
          value={`-${(b.electricity_kg * 0.65).toFixed(1)} kg`}
          subtitle="Estimated 65% daytime solar PV offset"
          icon={Zap}
          accent="emerald"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-[#0B192C]">
          Monthly Emissions Across CEA Grid Baseline Versions ({inputs.electricity_kwh} kWh)
        </h3>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={gridData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v} kg CO₂e/mo`} />
              <Bar dataKey="monthly" fill="#0B281B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function FuelPage({ calcData }) {
  const b = calcData?.calculation?.breakdown;
  const inputs = calcData?.calculation?.inputs;
  if (!b) return null;

  const fuelData = [
    { name: 'Petrol (2.27 kg/L)', kg: b.petrol_kg },
    { name: 'Diesel (2.68 kg/L)', kg: b.diesel_kg },
    { name: 'Household LPG (2.939 kg/kg)', kg: b.household_lpg_kg },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">Direct Fuel &amp; LPG Combustion Analysis</h2>
        <p className="mt-1 text-xs text-slate-500">
          IPCC 2006 Vol. 2 hydrocarbon stoichiometry and UK DESNZ 2024 LPG conversion factors.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Petrol Emissions"
          value={`${b.petrol_kg.toFixed(1)} kg`}
          subtitle={`${inputs.petrol_litres} L/mo × 2.27 kg CO₂/L`}
          icon={Flame}
          accent="amber"
        />
        <StatCard
          title="Diesel Emissions"
          value={`${b.diesel_kg.toFixed(1)} kg`}
          subtitle={`${inputs.diesel_litres} L/mo × 2.68 kg CO₂/L`}
          icon={Flame}
          accent="navy"
        />
        <StatCard
          title="Household LPG"
          value={`${b.household_lpg_kg.toFixed(1)} kg`}
          subtitle={`${inputs.lpg_kg} kg/mo × 2.939 kg CO₂e/kg`}
          icon={Flame}
          accent="emerald"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 text-base font-bold text-[#0B192C]">Monthly Fuel Combustion Breakdown (kg CO₂e)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fuelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v} kg CO₂e/mo`} />
              <Bar dataKey="kg" fill="#D97706" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function WastePage({ calcData }) {
  const b = calcData?.calculation?.breakdown;
  const inputs = calcData?.calculation?.inputs;
  if (!b) return null;

  const scenarios = [
    { scenario: '100% Landfill (Current)', kg: b.waste_kg },
    { scenario: '30% Recycled / Composted', kg: Number((b.waste_kg * 0.7).toFixed(2)) },
    { scenario: '60% Zero-Waste Diversion', kg: Number((b.waste_kg * 0.4).toFixed(2)) },
    { scenario: '85% Circular Recovery', kg: Number((b.waste_kg * 0.15).toFixed(2)) },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">Solid Waste &amp; Methane Impact Analysis</h2>
        <p className="mt-1 text-xs text-slate-500">
          Anaerobic decomposition of organic landfill waste releases CH₄ (IPCC AR6 GWP₁₀₀ = 27.0 biogenic).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Monthly Solid Waste"
          value={`${inputs.waste_kg} kg`}
          subtitle="Factor: 0.497 kg CO₂e / kg"
          icon={Trash2}
          accent="navy"
        />
        <StatCard
          title="Landfill Emissions"
          value={`${b.waste_kg.toFixed(2)} kg`}
          subtitle={`${(b.waste_kg * 12).toFixed(1)} kg CO₂e / year`}
          icon={Trash2}
          accent="amber"
        />
        <StatCard
          title="60% Composting Savings"
          value={`-${(b.waste_kg * 0.6).toFixed(2)} kg`}
          subtitle="Prevents anaerobic CH₄ generation"
          icon={Trash2}
          accent="emerald"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 text-base font-bold text-[#0B192C]">Waste Diversion Scenarios (kg CO₂e/mo)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scenarios}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="scenario" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => `${v} kg CO₂e/mo`} />
              <Bar dataKey="kg" fill="#0D9488" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
