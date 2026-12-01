import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import { BrainCircuit, Sparkles } from 'lucide-react';
import { api } from '../api';
import StatCard from '../components/StatCard';

const DEFAULT_ML_INPUT = {
  model_name: 'random_forest',
  body_type: 'normal',
  sex: 'male',
  diet: 'omnivore',
  how_often_shower: 'daily',
  heating_energy_source: 'electricity',
  transport: 'private',
  vehicle_type: 'petrol',
  social_activity: 'sometimes',
  monthly_grocery_bill: 175,
  frequency_of_traveling_by_air: 'rarely',
  vehicle_monthly_distance_km: 600,
  waste_bag_size: 'medium',
  waste_bag_weekly_count: 3,
  how_long_tv_pc_daily_hour: 6,
  how_many_new_clothes_monthly: 4,
  how_long_internet_daily_hour: 6,
  energy_efficiency: 'Sometimes',
  recycling: ['Paper', 'Plastic'],
  cooking_with: ['Stove', 'Microwave'],
};

export default function AIIntelligencePage({ calcData, mlResult, onUpdateMlResult }) {
  const [form, setForm] = useState(DEFAULT_ML_INPUT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runPrediction = async (nextForm = form) => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...nextForm,
        deterministic_monthly_kg: calcData?.calculation?.totals?.monthly_kg_co2e ?? null,
      };
      const res = await api.predict(payload);
      onUpdateMlResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const metrics = mlResult?.model_metrics;
  const featureImportance = (metrics?.feature_importances || []).map((f) => ({
    feature: f.feature,
    importance: Number((f.importance * 100).toFixed(1)),
  }));
  const traj = mlResult?.trajectory_12m;
  const forecast = (traj?.months || []).map((m, idx) => ({
    month: m,
    baseline_kg: traj.baseline_cumulative_kg[idx],
    optimized_kg: traj.optimized_cumulative_kg[idx],
  }));
  const recommendations = calcData?.recommendations || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B192C]">
            AI / Machine Learning Carbon Intelligence
          </h2>
          <p className="text-xs text-slate-500">
            Trained Scikit-learn pipelines (80/20 split on 10,000 lifestyle profiles) with real test metrics.
          </p>
        </div>
        <button
          onClick={() => runPrediction(form)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          <BrainCircuit className="h-4 w-4" />
          {loading ? 'Running Inference...' : 'Run ML Prediction'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      )}

      {/* ML Controls */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Trained ML Model</span>
          <select
            value={form.model_name}
            onChange={(e) => setForm({ ...form, model_name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="random_forest">Random Forest Regressor</option>
            <option value="gradient_boosting">Gradient Boosting Regressor</option>
            <option value="ridge">Ridge Regression (L2)</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Diet Profile</span>
          <select
            value={form.diet}
            onChange={(e) => setForm({ ...form, diet: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="vegan">Vegan</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="pescatarian">Pescatarian</option>
            <option value="omnivore">Omnivore</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Air Travel Frequency</span>
          <select
            value={form.frequency_of_traveling_by_air}
            onChange={(e) => setForm({ ...form, frequency_of_traveling_by_air: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="never">Never</option>
            <option value="rarely">Rarely</option>
            <option value="frequently">Frequently</option>
            <option value="very frequently">Very Frequently</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Vehicle Monthly Distance (km)</span>
          <input
            type="number"
            min="0"
            max="20000"
            value={form.vehicle_monthly_distance_km}
            onChange={(e) => setForm({ ...form, vehicle_monthly_distance_km: Number(e.target.value) })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Transport Mode</span>
          <select
            value={form.transport}
            onChange={(e) => setForm({ ...form, transport: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="walk/bicycle">Walk / Bicycle</option>
            <option value="public">Public Transit</option>
            <option value="private">Private Vehicle</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Heating Source</span>
          <select
            value={form.heating_energy_source}
            onChange={(e) => setForm({ ...form, heating_energy_source: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="electricity">Electricity</option>
            <option value="natural gas">Natural Gas</option>
            <option value="wood">Wood</option>
            <option value="coal">Coal</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Energy Efficiency</span>
          <select
            value={form.energy_efficiency}
            onChange={(e) => setForm({ ...form, energy_efficiency: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="Yes">Yes</option>
            <option value="Sometimes">Sometimes</option>
            <option value="No">No</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">Monthly Grocery Bill ($)</span>
          <input
            type="number"
            min="0"
            max="2000"
            value={form.monthly_grocery_bill}
            onChange={(e) => setForm({ ...form, monthly_grocery_bill: Number(e.target.value) })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>

      {/* ML KPIs */}
      {mlResult && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="ML Predicted Monthly"
              value={`${mlResult.prediction.monthly_kg_co2e.toFixed(1)} kg`}
              subtitle={`Model: ${metrics?.label || mlResult.model_used}`}
              icon={BrainCircuit}
              accent="emerald"
            />
            <StatCard
              title="Test R² Score"
              value={metrics ? metrics.r2.toFixed(4) : '—'}
              subtitle="Held-out 2,000-row test split"
              icon={Sparkles}
              accent="navy"
            />
            <StatCard
              title="Test MAE"
              value={metrics ? `${metrics.mae.toFixed(1)} kg` : '—'}
              subtitle="Mean Absolute Error"
              accent="teal"
            />
            <StatCard
              title="Test RMSE"
              value={metrics ? `${metrics.rmse.toFixed(1)} kg` : '—'}
              subtitle="Root Mean Squared Error"
              accent="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="mb-3 text-base font-bold text-[#0B192C]">Top Feature Importances (%)</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={featureImportance} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="feature" type="category" width={140} tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(v) => `${v}%`} />
                    <Bar dataKey="importance" fill="#059669" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="mb-3 text-base font-bold text-[#0B192C]">
                12-Month Emission Trajectory Forecast
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecast}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => `${v} kg CO₂e`} />
                    <Area
                      type="monotone"
                      dataKey="baseline_kg"
                      name="Baseline Trajectory"
                      stroke="#0B192C"
                      fill="#0B192C"
                      fillOpacity={0.12}
                    />
                    <Area
                      type="monotone"
                      dataKey="optimized_kg"
                      name="With Reductions"
                      stroke="#059669"
                      fill="#059669"
                      fillOpacity={0.25}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* AI Recommendations */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 text-base font-bold text-[#0B192C]">
          Prioritized Emission-Reduction Recommendations
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.map((rec) => (
            <div key={rec.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#0B281B] px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  {rec.category}
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  Saves {rec.monthly_savings_kg} kg/mo ({rec.reduction_pct_of_total}%)
                </span>
              </div>
              <h4 className="mt-2 text-sm font-bold text-[#0B192C]">{rec.title}</h4>
              <p className="mt-1 text-xs text-slate-600">{rec.action}</p>
              <p className="mt-2 text-[11px] font-medium text-emerald-800">
                Chemistry Note: {rec.chemistry_note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
