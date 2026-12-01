import React, { useState } from 'react';
import { FileDown, FileText } from 'lucide-react';
import { api } from '../api';

export default function ReportsPage({ inputs, calcData, mlResult }) {
  const [notes, setNotes] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const handleDownload = async () => {
    setDownloading(true);
    setError('');
    try {
      const blob = await api.downloadPdf({
        calculation_input: inputs,
        ml_input: mlResult?.inputs || null,
        notes,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Carbon_Intelligence_Report.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  const calculation = calcData?.calculation;
  const recommendations = calcData?.recommendations || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B192C]">Scientific PDF Report Generator</h2>
          <p className="mt-1 text-xs text-slate-500">
            Server-side ReportLab PDF generation with emission breakdown, documented factors, and reduction plan.
          </p>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B281B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          <FileDown className="h-4 w-4" />
          {downloading ? 'Generating PDF...' : 'Download PDF Report'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <label className="block">
          <span className="text-xs font-semibold text-slate-700">
            Optional Assessment Notes (included in PDF)
          </span>
          <textarea
            rows={3}
            placeholder="e.g. Household baseline assessment for Semester Chemistry & AI Project presentation..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </label>
      </div>

      {calculation && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
            <FileText className="h-5 w-5 text-emerald-700" />
            <h3 className="text-base font-bold text-[#0B192C]">Live Report Preview</h3>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Monthly Total</p>
              <p className="text-xl font-extrabold text-[#0B192C]">
                {calculation.totals.monthly_kg_co2e.toFixed(1)} kg CO₂e
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Annual Total</p>
              <p className="text-xl font-extrabold text-[#0B192C]">
                {calculation.totals.annual_tonnes_co2e.toFixed(3)} tCO₂e
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Top Hotspot</p>
              <p className="text-lg font-bold text-emerald-700">
                {calculation.analysis.largest_source.label}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Included Reduction Actions ({recommendations.length})
            </h4>
            <ul className="mt-2 space-y-2 text-xs text-slate-700">
              {recommendations.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded-lg bg-emerald-50/60 px-3 py-2">
                  <span className="font-semibold">{r.title}</span>
                  <span className="font-mono font-bold text-emerald-800">-{r.monthly_savings_kg} kg/mo</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
