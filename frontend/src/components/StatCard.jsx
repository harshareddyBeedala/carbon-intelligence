import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'emerald' }) {
  const accentMap = {
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    navy: 'bg-slate-100 text-[#0B192C] ring-slate-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    teal: 'bg-teal-50 text-teal-700 ring-teal-200',
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B192C]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl p-2.5 ring-1 ${accentMap[accent] || accentMap.emerald}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
