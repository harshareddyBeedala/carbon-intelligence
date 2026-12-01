import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Trash2, Upload, BookmarkPlus } from 'lucide-react';

export default function HistoryPage({
  history,
  onSaveCurrent,
  onDeleteRecord,
  onLoadRecord,
}) {
  const chartData = [...history]
    .reverse()
    .map((r) => ({
      name: r.label,
      monthly_kg: r.total_monthly_kg,
      annual_t: r.total_annual_tonnes,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B192C]">Emission History (Persistent Database)</h2>
          <p className="mt-1 text-xs text-slate-500">
            Saved snapshots stored in SQLite. Compare assessments over time or reload any profile into the calculator.
          </p>
        </div>
        <button
          onClick={() => onSaveCurrent(`Snapshot ${new Date().toLocaleTimeString()}`)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <BookmarkPlus className="h-4 w-4" />
          Save Current Profile
        </button>
      </div>

      {chartData.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="mb-4 text-base font-bold text-[#0B192C]">Saved Footprint Trend (kg CO₂e/month)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `${v} kg CO₂e`} />
                <Line type="monotone" dataKey="monthly_kg" stroke="#059669" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-sm font-bold text-[#0B192C]">Saved Assessments ({history.length})</h3>
        </div>
        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No saved records yet. Click &ldquo;Save Current Profile&rdquo; above or save from the Carbon Calculator.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Label</th>
                  <th className="px-4 py-3 font-semibold">Timestamp (UTC)</th>
                  <th className="px-4 py-3 font-semibold">Monthly (kg CO₂e)</th>
                  <th className="px-4 py-3 font-semibold">Annual (tCO₂e)</th>
                  <th className="px-4 py-3 font-semibold">Largest Source</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-[#0B192C]">{rec.label}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{rec.created_at.slice(0, 19).replace('T', ' ')}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                      {rec.total_monthly_kg.toFixed(1)} kg
                    </td>
                    <td className="px-4 py-3 font-mono">{rec.total_annual_tonnes.toFixed(3)} t</td>
                    <td className="px-4 py-3 text-slate-600">{rec.largest_source}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => onLoadRecord(rec.inputs)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-emerald-100 hover:text-emerald-800"
                        >
                          <Upload className="h-3.5 w-3.5" /> Load
                        </button>
                        <button
                          onClick={() => onDeleteRecord(rec.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
