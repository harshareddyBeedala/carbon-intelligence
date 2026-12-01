import React, { useState } from 'react';
import { AlertTriangle, BookmarkPlus, Calculator, CheckCircle2 } from 'lucide-react';

export default function CalculatorPage({
  inputs,
  onChangeInputs,
  onRecalculate,
  calcData,
  onSaveHistory,
  loading,
}) {
  const [label, setLabel] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const updateField = (key, val) => {
    onChangeInputs({ ...inputs, [key]: val });
  };

  const handleSave = async () => {
    await onSaveHistory(label);
    setLabel('');
    setSavedMsg('Saved to Emission History database!');
    setTimeout(() => setSavedMsg(''), 3500);
  };

  const calculation = calcData?.calculation;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B192C]">Carbon Footprint Calculator</h2>
          <p className="text-xs text-slate-500">
            Enter monthly activity data. Calculations use documented CEA, IPCC 2006, and UK DESNZ 2024 factors.
          </p>
        </div>
        <button
          onClick={() => onRecalculate(inputs)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B281B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          <Calculator className="h-4 w-4" />
          {loading ? 'Calculating...' : 'Calculate Footprint'}
        </button>
      </div>

      {calculation?.analysis?.double_count_warning && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <strong>Double-Counting Advisory:</strong> You entered both fuel litres (petrol/diesel) and private
            vehicle distance (km). To avoid counting the same commute twice, use either fuel volume OR vehicle km.
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form Inputs */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800">
            1. Electricity &amp; Grid
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Monthly Electricity (kWh)</span>
              <input
                type="number"
                min="0"
                max="100000"
                value={inputs.electricity_kwh}
                onChange={(e) => updateField('electricity_kwh', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Grid Emission Factor (CEA)</span>
              <select
                value={inputs.grid_region}
                onChange={(e) => updateField('grid_region', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value="india_cea_2023_24">India CEA FY 2023–24 (0.727 kg/kWh)</option>
                <option value="india_cea_2024_25">India CEA FY 2024–25 (0.710 kg/kWh)</option>
                <option value="india_cea_2025_26">India CEA FY 2025–26 (0.675 kg/kWh)</option>
              </select>
            </label>
          </div>

          <h3 className="pt-2 text-sm font-bold uppercase tracking-wider text-emerald-800">
            2. Direct Fuel &amp; Private Vehicle
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Petrol (Litres / month)</span>
              <input
                type="number"
                min="0"
                max="10000"
                value={inputs.petrol_litres}
                onChange={(e) => updateField('petrol_litres', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Diesel (Litres / month)</span>
              <input
                type="number"
                min="0"
                max="10000"
                value={inputs.diesel_litres}
                onChange={(e) => updateField('diesel_litres', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Private Vehicle Distance (km / month)</span>
              <input
                type="number"
                min="0"
                max="50000"
                value={inputs.vehicle_km}
                onChange={(e) => updateField('vehicle_km', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Vehicle Category</span>
              <select
                value={inputs.vehicle_type}
                onChange={(e) => updateField('vehicle_type', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value="petrol_car">Average Petrol Car (0.170 kg/km)</option>
                <option value="diesel_car">Average Diesel Car (0.126 kg/km)</option>
                <option value="small_petrol">Small Petrol Car (0.143 kg/km)</option>
                <option value="large_petrol">Large Petrol Car (0.208 kg/km)</option>
                <option value="average_car">Average Car Unknown Fuel (0.210 kg/km)</option>
              </select>
            </label>
          </div>

          <h3 className="pt-2 text-sm font-bold uppercase tracking-wider text-emerald-800">
            3. Public Transit, LPG &amp; Waste
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Public Transit (pkm / month)</span>
              <input
                type="number"
                min="0"
                max="50000"
                value={inputs.public_transport_km}
                onChange={(e) => updateField('public_transport_km', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Transit Mode</span>
              <select
                value={inputs.public_transport_mode}
                onChange={(e) => updateField('public_transport_mode', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value="mixed_50_50">Mixed Bus &amp; Rail (0.0688 kg/pkm)</option>
                <option value="rail">National Rail / Metro (0.0355 kg/pkm)</option>
                <option value="bus">Local Bus (0.102 kg/pkm)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Household LPG (kg / month)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5000"
                value={inputs.lpg_kg}
                onChange={(e) => updateField('lpg_kg', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Landfill Solid Waste (kg / month)</span>
              <input
                type="number"
                min="0"
                max="10000"
                value={inputs.waste_kg}
                onChange={(e) => updateField('waste_kg', Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Live Summary + Save to DB */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#0B192C] p-6 text-white shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Calculated Total
            </p>
            <p className="mt-2 text-4xl font-extrabold">
              {calculation ? calculation.totals.monthly_kg_co2e.toFixed(1) : '—'}{' '}
              <span className="text-base font-medium text-slate-300">kg CO₂e/mo</span>
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Annual:{' '}
              <strong className="text-white">
                {calculation ? calculation.totals.annual_tonnes_co2e.toFixed(3) : '—'} tCO₂e/yr
              </strong>
            </p>

            <div className="mt-5 space-y-2 border-t border-slate-700 pt-4 text-xs">
              {calculation?.analysis.categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between">
                  <span className="text-slate-300">{cat.label}</span>
                  <span className="font-mono font-semibold text-emerald-300">
                    {cat.kg_co2e_month.toFixed(1)} kg ({cat.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h4 className="text-sm font-bold text-[#0B192C]">Save to Emission History</h4>
            <p className="mt-1 text-xs text-slate-500">
              Persist this calculation in the SQLite database to track trends over time.
            </p>
            <input
              type="text"
              placeholder="Label e.g. March Home Baseline"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <button
              onClick={handleSave}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <BookmarkPlus className="h-4 w-4" />
              Save Snapshot
            </button>
            {savedMsg && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> {savedMsg}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Transparent Assumptions Table */}
      {calculation && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-sm font-bold text-[#0B192C]">
              Documented Emission Factors &amp; Calculation Audit
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Parameter</th>
                  <th className="px-4 py-3 font-semibold">Input</th>
                  <th className="px-4 py-3 font-semibold">Emission Factor</th>
                  <th className="px-4 py-3 font-semibold">Result</th>
                  <th className="px-4 py-3 font-semibold">Scientific Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calculation.assumptions.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-[#0B192C]">{row.parameter}</td>
                    <td className="px-4 py-3 font-mono">{row.input}</td>
                    <td className="px-4 py-3 font-mono text-emerald-800">{row.factor}</td>
                    <td className="px-4 py-3 font-mono font-bold">{row.result}</td>
                    <td className="px-4 py-3 text-slate-500">{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
