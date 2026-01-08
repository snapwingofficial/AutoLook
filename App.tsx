import React, { useState, useCallback } from 'react';
import { VehicleInfo, LookupCategory, LookupResult } from './types';
import { performLookup } from './services/geminiService';
import VehicleForm from './components/VehicleForm';
import ResultDisplay from './components/ResultDisplay';

const PART_SUB_CATEGORIES = [
  "All",
  "Oil Filter",
  "Fuel Filter",
  "Air Filter",
  "Cabin Air Filter",
  "Serpentine Belt",
  "Timing Belt / Chain",
  "Spark Plugs",
  "Brake Pads",
  "Brake Shoe",
  "Brake Pads & Rotors",
  "Wiper Blades",
  "Fluids & Capacities"
];

const App: React.FC = () => {
  const [activeVehicle, setActiveVehicle] = useState<VehicleInfo | null>(null);
  const [results, setResults] = useState<LookupResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPartSub, setSelectedPartSub] = useState("All");

  const handleLookup = useCallback(async (category: LookupCategory) => {
    if (!activeVehicle) return;
    
    setLoading(true);
    setError(null);
    try {
      const result = await performLookup(
        activeVehicle, 
        category, 
        category === LookupCategory.PARTS ? selectedPartSub : undefined
      );
      setResults(prev => [result, ...prev]);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, [activeVehicle, selectedPartSub]);

  const clearResults = () => setResults([]);

  return (
    <div className="min-h-screen text-slate-200">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">AutoLook</h1>
              <p className="text-xs text-slate-400 font-medium">Guimba Car Care Center</p>
            </div>
          </div>
          
          {activeVehicle && (
            <div className="flex items-center gap-3 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
              <span className="text-sm font-semibold text-blue-400">
                {activeVehicle.year} {activeVehicle.make} {activeVehicle.model} {activeVehicle.variant && <span className="opacity-70">({activeVehicle.variant})</span>}
              </span>
              {activeVehicle.preferredBrand && (
                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] font-black rounded uppercase border border-blue-500/30">
                  {activeVehicle.preferredBrand}
                </span>
              )}
              <button 
                onClick={() => setActiveVehicle(null)}
                className="ml-2 hover:text-red-400 text-slate-500 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-4 space-y-6">
          {!activeVehicle ? (
            <VehicleForm onVehicleSubmit={setActiveVehicle} isLoading={loading} />
          ) : (
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl space-y-4">
              <h2 className="text-lg font-bold text-white mb-4">Lookup Categories</h2>
              
              {/* Enhanced Parts & Filters Section with Sub-category Selection */}
              <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                <div className="p-4 flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
                  <div className="text-left">
                    <span className="block font-semibold text-slate-200 text-sm">Filters & Service Parts</span>
                  </div>
                </div>
                <div className="px-4 pb-4 space-y-3">
                  <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Select Specific Part</label>
                  <select 
                    value={selectedPartSub}
                    onChange={(e) => setSelectedPartSub(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    {PART_SUB_CATEGORIES.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                  <button
                    disabled={loading}
                    onClick={() => handleLookup(LookupCategory.PARTS)}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-xs font-bold py-2 rounded transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? "Searching..." : "Lookup Parts"}
                  </button>
                </div>
              </div>

              <button
                disabled={loading}
                onClick={() => handleLookup(LookupCategory.BATTERY)}
                className="w-full flex items-center justify-between bg-slate-900 hover:bg-slate-700 p-4 rounded-lg border border-slate-700 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-400"><rect width="16" height="10" x="4" y="7" rx="2"/><line x1="9" x2="9" y1="7" y2="3"/><line x1="15" x2="15" y1="7" y2="3"/><line x1="9" x2="15" y1="12" y2="12"/><line x1="12" x2="12" y1="9" y2="15"/></svg>
                  <div className="text-left">
                    <span className="block font-semibold text-slate-200 text-sm">Battery Specs</span>
                    <span className="block text-[10px] text-slate-500 uppercase">Size, CCA, Location</span>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500 group-hover:translate-x-1 transition-transform"><path d="m9 18 6-6-6-6"/></svg>
              </button>

              <button
                disabled={loading}
                onClick={() => handleLookup(LookupCategory.TIRES)}
                className="w-full flex items-center justify-between bg-slate-900 hover:bg-slate-700 p-4 rounded-lg border border-slate-700 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-400"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                  <div className="text-left">
                    <span className="block font-semibold text-slate-200 text-sm">Tires & Wheels</span>
                    <span className="block text-[10px] text-slate-500 uppercase">Size, PSI, Torque</span>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500 group-hover:translate-x-1 transition-transform"><path d="m9 18 6-6-6-6"/></svg>
              </button>

              <div className="pt-4 mt-4 border-t border-slate-700">
                <button 
                  onClick={() => setActiveVehicle(null)}
                  className="text-xs text-slate-500 hover:text-slate-300 underline uppercase tracking-widest font-bold text-center w-full"
                >
                  Change Active Vehicle
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-lg flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
             <h3 className="text-white font-bold mb-3 flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
               Shop Reference
             </h3>
             <ul className="space-y-2 text-xs text-slate-400">
               <li>• Using {activeVehicle?.preferredBrand || 'standard'} catalog cross-reference.</li>
               <li>• Specific part lookups use AI to drill down into catalog data.</li>
               <li>• Results verified with Google Search Grounding.</li>
             </ul>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
              <div className="relative">
                <div className="animate-spin h-12 w-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse" />
                </div>
              </div>
              <p className="mt-4 text-slate-400 font-medium animate-pulse">
                Finding targeted data for {selectedPartSub !== "All" ? selectedPartSub : "service components"}...
              </p>
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 bg-slate-800/30 rounded-xl border border-dashed border-slate-700 text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-20"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <p className="text-lg font-medium">Ready for Lookup</p>
              <p className="text-sm">Select a vehicle and component to pull accurate data</p>
            </div>
          )}

          {results.length > 0 && (
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Service Report</h2>
              <button 
                onClick={clearResults}
                className="text-xs font-bold text-slate-500 hover:text-red-400 transition-colors uppercase tracking-widest"
              >
                Clear Results
              </button>
            </div>
          )}

          <div className="space-y-8 pb-20">
            {results.map((result, index) => (
              <ResultDisplay key={result.timestamp} result={result} />
            ))}
          </div>
        </div>
      </main>

      {/* Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-md border-t border-slate-800 py-3 px-6 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Gemini Flash Search Grounded
          </div>
          <div className="hidden md:block">
            Engine: gemini-3-flash-preview
          </div>
          <div>
            AutoLook &copy; 2025
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;