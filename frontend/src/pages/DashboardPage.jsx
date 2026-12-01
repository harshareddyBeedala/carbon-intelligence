import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Activity, Trees, Globe2, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import StatCard from '../components/StatCard';

const COLORS = ['#0B281B', '#059669', '#0B192C', '#0D9488', '#D97706'];

export const PRESETS = [
  {
    id: 'low_carbon',
    name: 'Low-Carbon Urban',
    desc: 'Solar-assisted flat, metro commute, low waste',
    values: {
      electricity_kwh: 110,
      grid_region: 'india_cea_2025_26',
      petrol_litres: 0,
      diesel_litres: 0,
      vehicle_km: 0,
      vehicle_type: 'petrol_car',
      public_transport_km: 260,
      public_transport_mode: 'rail',
      lpg_kg: 10,
      waste_kg: 12,
    },
  },
  {
    id: 'average',
    name: 'Average Urban Household',
    desc: 'Standard 250 kWh grid, 35 L petrol, 1 LPG cylinder',
    values: {
      electricity_kwh: 250,
      grid_region: 'india_cea_2023_24',
      petrol_litres: 35,
      diesel_litres: 0,
      vehicle_km: 0,
      vehicle_type: 'petrol_car',
      public_transport_km: 180,
      public_transport_mode: 'mixed_50_50',
      lpg_kg: 14.2,
      waste_kg: 25,
    },
  },
  {
    id: 'high_commute',
    name: 'High-Commute Profile',
    desc: 'Heavy AC usage, daily petrol car + diesel SUV',
    values: {
      electricity_kwh: 540,
      grid_region: 'india_cea_2023_24',
      petrol_litres: 75,
      diesel_litres: 30,
      vehicle_km: 0,
      vehicle_type: 'large_petrol',
      public_transport_km: 40,
      public_transport_mode: 'bus',
      lpg_kg: 18,
      waste_kg: 45,
    },
  },
];

export default function DashboardPage({ calcData, onApplyPreset, onNavigate }) {
  if (!calcData) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
        Loading carbon intelligence metrics...
      </div>
    );
  }

  const { calculation, recommendations } = calcData;
  const { totals, analysis, benchmarks_annual_tonnes: bench } = calculation;

  const pieData = analysis.categories.map((c) => ({
    name: c.label,
    value: Number(c.kg_co2e_month.toFixed(2)),
    pct: c.percentage,
  }));

  const benchmarkData = [
    { name: 'Your Footprint', tonnes: totals.annual_tonnes_co2e },
    { name: 'Paris 1.5°C Target', tonnes: bench.sustainable_target_1_5c },
    { name: 'India Avg (2024)', tonnes: bench.india_per_capita_2024 },
    { name: 'UK Avg (2024)', tonnes: bench.uk_per_capita_2024 },
    { name: 'Global Avg (2024)', tonnes: bench.global_per_capita_2024 },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B281B] via-[#123D2A] to-[#0B192C] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              IPCC · CEA · UK DESNZ · Scikit-learn ML
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Environmental Carbon Intelligence Dashboard
            </h2>
            <p className="mt-2 text-sm text-slate-200/90">
              Real-time deterministic CO₂e accounting, trained machine learning footprint prediction,
              combustion stoichiometry, and interactive reduction modelling.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-400"
            >
              Open Calculator <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
            >
              What-If Simulator
            </button>
          </div>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="grid gap-3 md:grid-cols-3">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => onApplyPreset(p.values)}
            className="group rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-500 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0B192C] group-hover:text-emerald-700">
                {p.name}
              </span>
              <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                Apply Preset
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{p.desc}</p>
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Monthly Emissions"
          value={`${totals.monthly_kg_co2e.toFixed(1)} kg`}
          subtitle="CO₂e across all 5 sources"
          icon={Activity}
          accent="emerald"
        />
        <StatCard
          title="Annual Footprint"
          value={`${totals.annual_tonnes_co2e.toFixed(2)} tCO₂e`}
          subtitle={`${totals.annual_kg_co2e.toFixed(0)} kg CO₂e / year`}
          icon={Globe2}
          accent="navy"
        />
        <StatCard
          title="Trees Required"
          value={`${totals.trees_needed_annual}`}
          subtitle="Mature trees (@ 21.77 kg CO₂/yr)"
          icon={Trees}
          accent="teal"
        />
        <StatCard
          title="Climate Budget Status"
          value={totals.intensity_rating.split(' ')[0]}
          subtitle={totals.intensity_rating}
          icon={ShieldCheck}
          accent={totals.annual_tonnes_co2e <= 2.0 ? 'emerald' : 'amber'}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0B192C]">Emission Share by Source</h3>
              <p className="text-xs text-slate-500">
                Largest hotspot: <strong className="text-emerald-700">{analysis.largest_source.label}</strong> ({analysis.largest_source.percentage}%)
              </p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {pieData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v} kg CO₂e/mo`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0B192C]">Annual Benchmark Comparison (tCO₂e/yr)</h3>
            <p className="text-xs text-slate-500">
              Compared against Paris 1.5°C target &amp; Our World in Data 2024 per-capita averages
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benchmarkData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `${v} tCO₂e/yr`} />
                <Bar dataKey="tonnes" fill="#059669" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Recommendations Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0B192C]">Priority Reduction Actions</h3>
            <p className="text-xs text-slate-500">Automatically ranked by your highest-emitting sources</p>
          </div>
          <button
            onClick={() => onNavigate('reports')}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Export Full PDF Report →
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {recommendations.slice(0, 3).map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  {rec.category}
                </span>
                <span className="text-xs font-bold text-emerald-800">
                  -{rec.monthly_savings_kg} kg/mo
                </span>
              </div>
              <h4 className="mt-2 text-sm font-bold text-[#0B192C]">{rec.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{rec.action}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
