import React, { useEffect, useState, useCallback } from 'react';
import { Menu, Leaf } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './components/Sidebar';
import { api } from './api';
import DashboardPage from './pages/DashboardPage';
import CalculatorPage from './pages/CalculatorPage';
import {
  TransportationPage,
  ElectricityPage,
  FuelPage,
  WastePage,
} from './pages/DomainAnalysisPages';
import AIIntelligencePage from './pages/AIIntelligencePage';
import SimulatorPage from './pages/SimulatorPage';
import HistoryPage from './pages/HistoryPage';
import ReportsPage from './pages/ReportsPage';
import ChemistryPage from './pages/ChemistryPage';
import AboutPage from './pages/AboutPage';

const DEFAULT_INPUTS = {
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
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [calcData, setCalcData] = useState(null);
  const [mlResult, setMlResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingCalc, setLoadingCalc] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  const recalculate = useCallback(async (nextInputs) => {
    setLoadingCalc(true);
    setErrorBanner('');
    try {
      const data = await api.calculate(nextInputs);
      setCalcData(data);
      setApiOnline(true);
    } catch (err) {
      setErrorBanner(err.message || 'Unable to connect to Carbon Intelligence backend.');
    } finally {
      setLoadingCalc(false);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const res = await api.listHistory();
      setHistory(res.records || []);
    } catch {
      // ignore if backend not ready yet
    }
  }, []);

  useEffect(() => {
    api
      .health()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
    recalculate(DEFAULT_INPUTS);
    refreshHistory();
  }, [recalculate, refreshHistory]);

  const handleApplyPreset = (presetValues) => {
    setInputs(presetValues);
    recalculate(presetValues);
  };

  const handleSaveHistory = async (label) => {
    await api.saveHistory(label, inputs);
    await refreshHistory();
  };

  const handleDeleteHistory = async (id) => {
    await api.deleteHistory(id);
    await refreshHistory();
  };

  const handleLoadRecord = (savedInputs) => {
    setInputs(savedInputs);
    recalculate(savedInputs);
    setActivePage('calculator');
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activePage);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        onSelect={setActivePage}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        apiOnline={apiOnline}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Mobile/Context Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <Leaf className="h-4 w-4 text-emerald-700" />
              <span className="text-sm font-extrabold text-[#0B192C]">CARBON INTELLIGENCE</span>
            </div>
            <div className="hidden lg:block">
              <h2 className="text-base font-bold text-[#0B192C]">
                {currentNav?.label || 'Dashboard'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {calcData && (
              <div className="hidden rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 sm:block">
                Active Footprint: {calcData.calculation.totals.monthly_kg_co2e.toFixed(1)} kg CO₂e/mo
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {errorBanner && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {errorBanner}
            </div>
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              calcData={calcData}
              onApplyPreset={handleApplyPreset}
              onNavigate={setActivePage}
            />
          )}
          {activePage === 'calculator' && (
            <CalculatorPage
              inputs={inputs}
              onChangeInputs={setInputs}
              onRecalculate={recalculate}
              calcData={calcData}
              onSaveHistory={handleSaveHistory}
              loading={loadingCalc}
            />
          )}
          {activePage === 'transportation' && <TransportationPage calcData={calcData} />}
          {activePage === 'electricity' && <ElectricityPage calcData={calcData} />}
          {activePage === 'fuel' && <FuelPage calcData={calcData} />}
          {activePage === 'waste' && <WastePage calcData={calcData} />}
          {activePage === 'ai' && (
            <AIIntelligencePage
              calcData={calcData}
              mlResult={mlResult}
              onUpdateMlResult={setMlResult}
            />
          )}
          {activePage === 'simulator' && <SimulatorPage inputs={inputs} />}
          {activePage === 'history' && (
            <HistoryPage
              history={history}
              onSaveCurrent={handleSaveHistory}
              onDeleteRecord={handleDeleteHistory}
              onLoadRecord={handleLoadRecord}
            />
          )}
          {activePage === 'reports' && (
            <ReportsPage inputs={inputs} calcData={calcData} mlResult={mlResult} />
          )}
          {activePage === 'chemistry' && <ChemistryPage />}
          {activePage === 'about' && <AboutPage />}
        </main>
      </div>
    </div>
  );
}
