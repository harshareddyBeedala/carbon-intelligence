import React from 'react';
import { BookOpen, Cpu, Database, ExternalLink } from 'lucide-react';
import { api } from '../api';

export default function AboutPage() {
  const docsUrl = `${api.baseUrl || ''}/docs`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0B192C]">
          About CARBON INTELLIGENCE
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          CARBON INTELLIGENCE is an open-access academic &amp; environmental technology platform combining
          <strong> Chemistry (Stoichiometry &amp; Radiative Physics)</strong>,{' '}
          <strong>Artificial Intelligence / Machine Learning (Scikit-learn)</strong>, and{' '}
          <strong>Full-Stack Web Engineering (React + FastAPI + SQLite + ReportLab)</strong>.
        </p>
        <div className="mt-4">
          <a
            href={docsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B281B] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Open Interactive FastAPI Swagger Docs <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <Cpu className="h-5 w-5 text-emerald-700" />
          <h3 className="mt-3 text-sm font-bold text-[#0B192C]">Frontend Stack</h3>
          <p className="mt-1 text-xs text-slate-600">
            React 19, Vite 6, Tailwind CSS 4, Recharts interactive data visualizations, Lucide icons.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <Database className="h-5 w-5 text-emerald-700" />
          <h3 className="mt-3 text-sm font-bold text-[#0B192C]">Backend &amp; ML Stack</h3>
          <p className="mt-1 text-xs text-slate-600">
            Python 3.12, FastAPI, SQLite persistence, Pandas, Scikit-learn (RandomForest, GradientBoosting, Ridge), ReportLab PDF engine.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <BookOpen className="h-5 w-5 text-emerald-700" />
          <h3 className="mt-3 text-sm font-bold text-[#0B192C]">Open Access Policy</h3>
          <p className="mt-1 text-xs text-slate-600">
            Zero login, signup, or personal tracking. Designed for instant classroom &amp; project demonstrations.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-[#0B192C]">Documented Scientific References</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
          <li>
            <strong>Central Electricity Authority (CEA), Govt. of India</strong> — CO₂ Baseline Database
            for the Indian Power Sector (v20.0 FY 2023–24: 0.727 tCO₂/MWh; v21.0 FY 2024–25: 0.710; v22.0 FY 2025–26: 0.675).
          </li>
          <li>
            <strong>IPCC (2006)</strong> — Guidelines for National Greenhouse Gas Inventories, Vol. 2: Energy
            (Petrol: 2.27 kg CO₂/L; Diesel: 2.68 kg CO₂/L).
          </li>
          <li>
            <strong>IPCC (2021) AR6 WG I</strong> — 100-year Global Warming Potentials (CO₂ = 1, Biogenic CH₄ = 27.0, Fossil CH₄ = 29.8, N₂O = 273).
          </li>
          <li>
            <strong>UK DESNZ / DEFRA (2024)</strong> — Greenhouse Gas Reporting Conversion Factors (Vehicle km, Bus, Rail, LPG, Landfill Waste).
          </li>
          <li>
            <strong>Our World in Data (2024)</strong> — Per-capita CO₂ benchmarks (India 2.19 t, Global 4.74 t, UK 4.59 t, US 14.22 t).
          </li>
          <li>
            <strong>Individual Carbon Footprint Dataset</strong> — 10,000-record lifestyle dataset used to train Scikit-learn regression models.
          </li>
        </ul>
      </div>
    </div>
  );
}
