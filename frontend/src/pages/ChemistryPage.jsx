import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { FlaskConical, Atom } from 'lucide-react';
import { api } from '../api';

const GWP_DATA = [
  { gas: 'CO₂ (Reference)', gwp100: 1 },
  { gas: 'CH₄ (Biogenic)', gwp100: 27.0 },
  { gas: 'CH₄ (Fossil)', gwp100: 29.8 },
  { gas: 'N₂O (Nitrous Oxide)', gwp100: 273 },
];

export default function ChemistryPage() {
  const [fuelId, setFuelId] = useState('octane');
  const [amount, setAmount] = useState(10);
  const [labResult, setLabResult] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .combustionLab({ fuel_id: fuelId, amount: Math.max(0.1, Number(amount) || 1) })
      .then((res) => {
        if (active) setLabResult(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [fuelId, amount]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">Chemistry Learning Centre</h2>
        <p className="mt-1 text-xs text-slate-500">
          Stoichiometric hydrocarbon combustion, CO₂ infrared vibrational physics, and IPCC AR6 GWP₁₀₀ metrics.
        </p>
      </div>

      {/* Interactive Stoichiometric Combustion Lab */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-emerald-700" />
            <h3 className="text-base font-bold text-[#0B192C]">
              Interactive Stoichiometric Combustion Lab
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Hydrocarbon / Fuel Species</span>
              <select
                value={fuelId}
                onChange={(e) => setFuelId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="octane">Octane — Petrol (C₈H₁₈, Litres)</option>
                <option value="hexadecane">Hexadecane — Diesel (C₁₆H₃₄, Litres)</option>
                <option value="propane">Propane — LPG (C₃H₈, kg)</option>
                <option value="methane">Methane — Natural Gas (CH₄, kg)</option>
                <option value="coal_carbon">Bituminous Coal (C, kg)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Quantity ({labResult?.input_unit || 'units'})
              </span>
              <input
                type="number"
                min="0.1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>

          {labResult && (
            <div className="space-y-3 rounded-xl bg-[#0B281B] p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Balanced Chemical Equation
              </p>
              <p className="font-mono text-base font-bold text-white">{labResult.equation}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="rounded-lg bg-white/10 p-3">
                  <span className="text-emerald-200">Moles of Fuel</span>
                  <p className="mt-0.5 font-mono text-base font-bold">{labResult.moles_fuel} mol</p>
                </div>
                <div className="rounded-lg bg-white/10 p-3">
                  <span className="text-emerald-200">O₂ Consumed</span>
                  <p className="mt-0.5 font-mono text-base font-bold">
                    {labResult.moles_o2} mol ({labResult.o2_mass_kg} kg)
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-500/20 p-3 ring-1 ring-emerald-400/40">
                  <span className="text-emerald-200">CO₂ Produced</span>
                  <p className="mt-0.5 font-mono text-base font-bold text-emerald-300">
                    {labResult.co2_mass_kg} kg ({labResult.moles_co2} mol)
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 p-3">
                  <span className="text-emerald-200">Thermal Energy (LHV)</span>
                  <p className="mt-0.5 font-mono text-base font-bold">{labResult.energy_mj} MJ</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* IPCC AR6 GWP100 Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Atom className="h-5 w-5 text-emerald-700" />
            <h3 className="text-base font-bold text-[#0B192C]">
              IPCC AR6 100-Year Global Warming Potential (GWP₁₀₀)
            </h3>
          </div>
          <p className="mt-1 mb-4 text-xs text-slate-500">
            Relative radiative forcing over 100 years compared to 1 kg of CO₂.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={GWP_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="gas" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `${v}× CO₂e`} />
                <Bar dataKey="gwp100" fill="#0B192C" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Molecular Physics & Radiative Forcing */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="text-sm font-bold text-[#0B192C]">Linear CO₂ Geometry (O=C=O)</h4>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Carbon dioxide has sp hybridization with a 180° bond angle. While symmetric stretching is
            IR-inactive, its <strong>asymmetric stretch (2349 cm⁻¹)</strong> and{' '}
            <strong>degenerate bending mode (667 cm⁻¹ / 15 µm)</strong> strongly absorb outgoing
            terrestrial infrared radiation.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="text-sm font-bold text-[#0B192C]">Why Mass Increases on Combustion</h4>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            1 litre of petrol weighs ~0.74 kg, yet produces ~2.27 kg of CO₂. Why? Each carbon atom
            (12 g/mol) bonds with two atmospheric oxygen atoms (2 × 16 g/mol = 32 g/mol), multiplying
            carbon mass by 44/12 = <strong>3.67×</strong>.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="text-sm font-bold text-[#0B192C]">Ocean Acidification Chemistry</h4>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Dissolved CO₂ reacts with seawater: <code className="font-mono">CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻</code>,
            releasing hydrogen ions that lower ocean pH and reduce carbonate ion availability for marine shells.
          </p>
        </div>
      </div>
    </div>
  );
}
