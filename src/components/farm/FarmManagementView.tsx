import React, { useState, useEffect } from 'react';
import { getFarms, addFarm } from '../../services/farmService';
import { FarmPlot } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  LandPlot,
  MapPin,
  Layers,
  Droplets,
  Plus,
  Compass,
  CheckCircle2,
  X,
} from 'lucide-react';

export const FarmManagementView: React.FC = () => {
  const { showToast } = useToast();
  const [farms, setFarms] = useState<FarmPlot[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState<FarmPlot | null>(null);

  // New farm plot state
  const [name, setName] = useState('');
  const [location, setLocation] = useState('Nurpur Bedi, Jalandhar, Punjab');
  const [areaAcres, setAreaAcres] = useState(4.0);
  const [soilType, setSoilType] = useState<FarmPlot['soilType']>('Loamy');
  const [irrigationType, setIrrigationType] = useState<FarmPlot['irrigationType']>('Tube Well');
  const [activeCrops, setActiveCrops] = useState('Wheat (HD-2967), Mustard');

  useEffect(() => {
    const data = getFarms();
    setFarms(data);
    if (data.length > 0) setSelectedFarm(data[0]);
  }, []);

  const handleAddFarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newPlot = addFarm({
      name,
      location,
      areaAcres,
      soilType,
      irrigationType,
      activeCrops: activeCrops.split(',').map((s) => s.trim()),
    });

    setFarms(getFarms());
    setSelectedFarm(newPlot);
    setIsModalOpen(false);
    setName('');
    showToast({
      type: 'success',
      title: 'Farm Parcel Added',
      message: `${newPlot.name} (${newPlot.areaAcres} acres) registered successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <LandPlot className="w-4 h-4 text-emerald-600" />
            <span>Cadastral Farm Geometry & Soil Profile</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Farm Management & Field Layout
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Maintain land parcel boundaries, soil taxonomy, and water conveyance infrastructure.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Farm Plot</span>
        </button>
      </div>

      {/* Main Grid: Farm Cards & Soil Layout Canvas (Section 16) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Farm Plots List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
              Your Registered Land Blocks ({farms.length})
            </h3>

            <div className="space-y-3">
              {farms.map((farm) => {
                const isSelected = selectedFarm?.id === farm.id;
                return (
                  <div
                    key={farm.id}
                    onClick={() => setSelectedFarm(farm)}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                        : 'border-stone-200 bg-stone-50/40 hover:bg-stone-100/60'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase">
                          {farm.id}
                        </span>
                        <h4 className="text-sm font-bold text-stone-900 mt-0.5">{farm.name}</h4>
                      </div>
                      <span className="px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded font-semibold tabular-nums">
                        {farm.areaAcres} Acres
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-1 text-stone-500">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="truncate">{farm.location}</span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-stone-200/60 grid grid-cols-2 gap-2 text-stone-600">
                      <div>
                        <span className="text-[10px] text-stone-400 block">Soil Type:</span>
                        <span className="font-semibold text-stone-800">{farm.soilType}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-400 block">Irrigation:</span>
                        <span className="font-semibold text-stone-800">{farm.irrigationType}</span>
                      </div>
                    </div>

                    <div className="mt-2 text-[11px] text-emerald-800">
                      <span className="font-semibold">Active Crops:</span> {farm.activeCrops.join(', ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Map-Style Parcel Visualization (Section 16) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Field Cadastral Schematic
                </span>
                <h3 className="text-base font-bold text-stone-900 mt-0.5">
                  {selectedFarm?.name || 'Farm 01'} Visual Layout
                </h3>
              </div>
              <span className="px-3 py-1 bg-stone-100 text-stone-700 rounded-lg text-xs font-mono font-medium">
                Parcel ID: {selectedFarm?.id || 'farm_01'}
              </span>
            </div>

            {/* Farm Map Schematic Viewport */}
            <div className="relative w-full h-80 rounded-2xl bg-stone-900 border border-stone-800 overflow-hidden flex flex-col justify-between p-4 text-white">
              {/* Compass & Scale */}
              <div className="flex items-center justify-between text-xs text-stone-400 z-10">
                <div className="flex items-center gap-1.5 bg-stone-950/70 px-2.5 py-1 rounded-lg backdrop-blur-xs">
                  <Compass className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>Bearing: 12° N · Nurpur Canal Branch</span>
                </div>
                <div className="bg-stone-950/70 px-2.5 py-1 rounded-lg font-mono">
                  Scale: 1:2500
                </div>
              </div>

              {/* Schematic Field Plot Division SVG Graphics */}
              <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none opacity-90">
                <svg className="w-full h-full" viewBox="0 0 400 240">
                  {/* Outer Farm Boundary */}
                  <polygon
                    points="30,30 370,40 350,210 50,190"
                    fill="#064e3b"
                    fillOpacity="0.45"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeDasharray="4,2"
                  />
                  {/* Internal Sub-parcels */}
                  <line x1="200" y1="35" x2="190" y2="200" stroke="#34d399" strokeWidth="1.5" />
                  <line x1="50" y1="110" x2="360" y2="125" stroke="#34d399" strokeWidth="1.5" />

                  {/* Parcel Labels */}
                  <text x="100" y="80" fill="#a7f3d0" fontSize="12" fontWeight="bold">Sector A (Wheat 2.5 ac)</text>
                  <text x="240" y="85" fill="#a7f3d0" fontSize="12" fontWeight="bold">Sector B (Paddy 1.8 ac)</text>
                  <text x="100" y="160" fill="#fde68a" fontSize="12" fontWeight="bold">Sector C (Maize 1.2 ac)</text>
                  <text x="240" y="170" fill="#bae6fd" fontSize="12" fontWeight="bold">Tubewell & Drip Hub</text>

                  {/* Tubewell Source Marker */}
                  <circle cx="280" cy="140" r="7" fill="#38bdf8" />
                  <circle cx="280" cy="140" r="14" fill="#38bdf8" fillOpacity="0.3" />
                </svg>
              </div>

              {/* Bottom Field Metadata Bar */}
              <div className="z-10 bg-stone-950/80 backdrop-blur-md rounded-xl p-3 border border-stone-800 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-stone-400 block text-[10px]">Soil Stratification:</span>
                  <span className="font-semibold text-emerald-300">
                    {selectedFarm?.soilType || 'Loamy'} (pH 7.2 · High Organic Carbon)
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Irrigation Conduit:</span>
                  <span className="font-semibold text-sky-300">
                    {selectedFarm?.irrigationType || 'Tube Well'} (Solar Hybrid Pump)
                  </span>
                </div>
              </div>
            </div>

            {/* Farm Soil Profile Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-400 block text-[10px]">Topsoil Texture</span>
                <p className="font-bold text-stone-800 mt-0.5">Silty Loam (0-20 cm)</p>
                <p className="text-[10px] text-stone-500 mt-1">Excellent moisture retention</p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-400 block text-[10px]">Drainage Capacity</span>
                <p className="font-bold text-stone-800 mt-0.5">Moderate to High</p>
                <p className="text-[10px] text-stone-500 mt-1">Low flood risk on ridges</p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-400 block text-[10px]">Nutrient Reserves</span>
                <p className="font-bold text-emerald-700 mt-0.5">NPK Balanced</p>
                <p className="text-[10px] text-stone-500 mt-1">Zinc top-up recommended</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Register Farm Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <h3 className="text-sm font-bold text-stone-900">
                Register New Land Parcel
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddFarm} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block text-stone-600 font-semibold mb-1">Farm Name / Identifier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. East Canal Sector"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-semibold mb-1">Location / Village</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Area (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    required
                    value={areaAcres}
                    onChange={(e) => setAreaAcres(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Soil Type</label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  >
                    <option value="Loamy">Loamy</option>
                    <option value="Clay Loam">Clay Loam</option>
                    <option value="Sandy Loam">Sandy Loam</option>
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black Soil">Black Soil</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-semibold mb-1">Irrigation Infrastructure</label>
                <select
                  value={irrigationType}
                  onChange={(e) => setIrrigationType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                >
                  <option value="Tube Well">Tube Well (Submersible)</option>
                  <option value="Drip Irrigation">Drip Irrigation (Micro-emitter)</option>
                  <option value="Canal Irrigation">Canal Irrigation (Surface)</option>
                  <option value="Sprinkler">Overhead Sprinkler</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-600 font-semibold mb-1">Planted Crops (comma separated)</label>
                <input
                  type="text"
                  value={activeCrops}
                  onChange={(e) => setActiveCrops(e.target.value)}
                  placeholder="Wheat, Mustard, Rice"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl"
                >
                  Save Plot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
