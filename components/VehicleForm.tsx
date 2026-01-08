import React, { useState } from 'react';
import { VehicleInfo } from '../types';

interface VehicleFormProps {
  onVehicleSubmit: (vehicle: VehicleInfo) => void;
  isLoading: boolean;
}

const COMMON_BRANDS = [
  "OEM (Original Equipment)",
  "ACDelco",
  "Akebono",
  "Bosch",
  "Circuit",
  "Denso",
  "Fram",
  "Gates",
  "Hi-Q",
  "K&N",
  "KYB",
  "Mann-Filter",
  "Mobil 1",
  "Motorcraft",
  "NGK",
  "Optimum",
  "Pro99",
  "Purolator",
  "Three Five (555)",
  "VIC",
  "Wix"
].sort((a, b) => {
  if (a.includes("OEM")) return -1;
  if (b.includes("OEM")) return 1;
  return a.localeCompare(b);
});

const VehicleForm: React.FC<VehicleFormProps> = ({ onVehicleSubmit, isLoading }) => {
  const [vehicle, setVehicle] = useState<VehicleInfo>({
    year: '',
    make: '',
    model: '',
    variant: '',
    preferredBrand: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setVehicle(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (vehicle.year && vehicle.make && vehicle.model) {
      onVehicleSubmit(vehicle);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M13 10V6"/><path d="M5 10h11"/><path d="m17.5 13.5 1.5-1.5"/></svg>
        Vehicle & Brand Setup
      </h2>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Year</label>
          <input
            required
            name="year"
            value={vehicle.year}
            onChange={handleChange}
            placeholder="2022"
            className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Make</label>
          <input
            required
            name="make"
            value={vehicle.make}
            onChange={handleChange}
            placeholder="Toyota"
            className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Model</label>
          <input
            required
            name="model"
            value={vehicle.model}
            onChange={handleChange}
            placeholder="Camry"
            className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Variant (Optional)</label>
          <input
            name="variant"
            value={vehicle.variant}
            onChange={handleChange}
            placeholder="XLE / Hybrid / V6"
            className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
      </div>
      <div className="mb-2">
        <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Preferred Parts Brand</label>
        <select
          name="preferredBrand"
          value={vehicle.preferredBrand}
          onChange={handleChange}
          className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
        >
          <option value="">Any/Best Available</option>
          {COMMON_BRANDS.map(brand => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
          <option value="custom">-- Custom Brand --</option>
        </select>
      </div>
      {vehicle.preferredBrand === 'custom' && (
        <div className="mt-2 animate-fade-in">
          <input
            name="preferredBrand"
            onChange={(e) => setVehicle(prev => ({ ...prev, preferredBrand: e.target.value }))}
            placeholder="Type brand name..."
            className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
      )}
      <button
        type="submit"
        disabled={isLoading || !vehicle.year || !vehicle.make || !vehicle.model}
        className="mt-6 w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
        ) : (
          <>Set Active Vehicle</>
        )}
      </button>
    </form>
  );
};

export default VehicleForm;