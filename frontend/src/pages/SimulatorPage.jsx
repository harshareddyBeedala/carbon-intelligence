import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { SlidersHorizontal, Trees, TrendingDown } from 'lucide-react';
import { api } from '../api';
import StatCard from '../components/StatCard';

export default function SimulatorPage({ inputs }) {
  const [sliders, setSliders] = useState({
    solar_offset_pct: 40,
    fuel_reduction_pct: 25,
    transit_shift_pct: 30,
    lpg_efficiency_pct: 20,
    waste_recycling_pct: 50,
  });
  const [simData, setSimData] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .simulate({ calculation_input: inputs, ...sliders })
      .then((res) => {
        if (active) setSimData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [inputs, sliders]);

  const sliderConfigs = [
    { key: 'solar_offset_pct', label: 'Rooftop Solar / Green Grid Offset', desc: 'Reduces grid electricity CO₂e' },
    { key: 'fuel_reduction_pct', label: 'Direct Petrol/Diesel Reduction', desc: 'Eco-driving, carpooling, or EV shift' },
    { key: 'transit_shift_pct', label: 'Private Car → Rail/Metro Shift', desc: 'Shifts private vehicle km to rail' },
    { key: 'lpg_efficiency_pct', label: 'Clean Cooking / Induction Shift', desc: 'Pressure cooking & induction boiling' },
    { key: 'waste_recycling_pct', label: 'Waste Composting & Recycling', desc: 'Diverts organic waste from landfill' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">What-If Carbon Reduction Simulator</h2>
        <p className="mt-1 text-xs text-slate-500">
          Adjust reduction levers in real time to model your future carbon footprint against your current baseline.
        </p>
      </div>

      {simData && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Monthly Savings"
            value={`-${simData.savings.monthly_kg_co2e.toFixed(1)} kg`}
            subtitle={`${simData.savings.percentage_reduction}% total reduction`}
            icon={TrendingDown}
            accent="emerald"
          />
          <StatCard
            title="New Annual Footprint"
            value={`${simData.simulated.totals.annual_tonnes_co2e.toFixed(2)} tCO₂e`}
            subtitle={`Down from ${simData.baseline.totals.annual_tonnes_co2e.toFixed(2)} tCO₂e`}
            icon={SlidersHorizontal}
            accent="navy"
          />
          <StatCard
            title="Trees Equivalent Saved"
            value={`${simData.savings.trees_equivalent_saved}`}
            subtitle="Annual mature tree sequestration equivalent"
            icon={Trees}
            accent="teal"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800">
            Reduction Levers
          </h3>
          {sliderConfigs.map((cfg) => (
            <div key={cfg.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B192C]">{cfg.label}</span>
                <span className="font-mono font-bold text-emerald-700">{sliders[cfg.key]}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={sliders[cfg.key]}
                onChange={(e) => setSliders({ ...sliders, [cfg.key]: Number(e.target.value) })}
                className="w-full accent-emerald-600"
              />
              <p className="text-[11px] text-slate-500">{cfg.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3">
          <h3 className="mb-4 text-base font-bold text-[#0B192C]">
            Baseline vs. Simulated Monthly Emissions (kg CO₂e)
          </h3>
          <div className="h-80">
            {simData && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={simData.category_comparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `${v} kg CO₂e`} />
                  <Legend />
                  <Bar dataKey="baseline_kg" name="Baseline" fill="#0B192C" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="simulated_kg" name="Simulated" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
