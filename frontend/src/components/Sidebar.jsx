import React from 'react';
import {
  LayoutDashboard,
  Calculator,
  Car,
  Zap,
  Flame,
  Trash2,
  BrainCircuit,
  SlidersHorizontal,
  History,
  FileDown,
  FlaskConical,
  Info,
  Leaf,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calculator', label: 'Carbon Calculator', icon: Calculator },
  { id: 'transportation', label: 'Transportation', icon: Car },
  { id: 'electricity', label: 'Electricity', icon: Zap },
  { id: 'fuel', label: 'Fuel Emissions', icon: Flame },
  { id: 'waste', label: 'Waste Analysis', icon: Trash2 },
  { id: 'ai', label: 'AI Intelligence', icon: BrainCircuit },
  { id: 'simulator', label: 'What-If Simulator', icon: SlidersHorizontal },
  { id: 'history', label: 'Emission History', icon: History },
  { id: 'reports', label: 'PDF Reports', icon: FileDown },
  { id: 'chemistry', label: 'Chemistry Centre', icon: FlaskConical },
  { id: 'about', label: 'About Project', icon: Info },
];

export default function Sidebar({ activePage, onSelect, mobileOpen, onClose, apiOnline }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#0B192C] text-slate-100 shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-emerald-900/50 bg-[#0B281B] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-wide text-white">
                CARBON INTELLIGENCE
              </h1>
              <p className="text-[11px] font-medium text-emerald-300/90">
                Measure. Analyse. Predict.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id);
                  onClose();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-emerald-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 bg-[#081322] px-4 py-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Backend Engine</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold ${
                apiOnline
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {apiOnline ? 'Connected' : 'Connecting...'}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Open-access scientific platform · Zero login required
          </p>
        </div>
      </aside>
    </>
  );
}
