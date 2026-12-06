import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  getWeatherData,
  calculateAgriRisks,
  detectCurrentBrowserLocation,
  fetchLiveWeatherDashboardByCoords,
} from '../../services/weatherService';
import { getCrops } from '../../services/cropService';
import { WeatherCondition, AgriculturalRiskIndicators, Crop } from '../../types';
import {
  CloudSun,
  Sprout,
  BotMessageSquare,
  ScanLine,
  Droplets,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Wind,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';

interface FarmerDashboardProps {
  onNavigate: (path: string) => void;
  onOpenVoice: () => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ onNavigate, onOpenVoice }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [weather, setWeather] = useState<WeatherCondition | null>(null);
  const [risks, setRisks] = useState<AgriculturalRiskIndicators | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      setCrops(getCrops());

      try {
        // Attempt real current GPS location first; fall back seamlessly to live Open-Meteo weather for Jalandhar
        let liveWeather: WeatherCondition;
        try {
          const userLoc = await detectCurrentBrowserLocation(6000);
          liveWeather = await fetchLiveWeatherDashboardByCoords({
            latitude: userLoc.latitude,
            longitude: userLoc.longitude,
            locationName: userLoc.displayName,
            isCurrentLocation: true,
          });
        } catch {
          liveWeather = await getWeatherData('jal_pb');
        }

        if (!active) return;
        setWeather(liveWeather);
        setRisks(calculateAgriRisks(liveWeather));
      } catch {
        if (!active) return;
        setWeather(null);
        setRisks(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => {
      active = false;
    };
  }, []);

  const displayedLocation =
    weather?.locationName ||
    `${user?.farmLocation.village || 'Nurpur Bedi'}, ${user?.farmLocation.district || 'Jalandhar'}, ${user?.farmLocation.state || 'Punjab'}`;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-stone-500 text-xs mb-1">
            <span className="flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <span>{todayFormatted}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 text-emerald-800 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>{displayedLocation}</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {t('goodMorning') || 'Good morning'}, {user?.name || 'Farmer'} 👋
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Kisan ID: <span className="font-mono text-stone-700">{user?.kisanId || 'PB-JAL-2024-8841'}</span> · Field Agrozone: Central Alluvial Plains
          </p>
        </div>

        {/* Action Group */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/assistant')}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-all flex items-center gap-2 whitespace-nowrap"
          >
            <BotMessageSquare className="w-4 h-4" />
            <span>{t('askAgroNexa') || 'Ask AgroNexa AI'}</span>
          </button>
          <button
            onClick={() => onNavigate('/diagnosis')}
            className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-xl border border-stone-300 transition-all flex items-center gap-2 whitespace-nowrap"
          >
            <ScanLine className="w-4 h-4 text-emerald-700" />
            <span>Scan Crop</span>
          </button>
        </div>
      </div>

      {/* 4 Core Metric Telemetry Cards (Section 8) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Weather Card */}
        <div
          onClick={() => onNavigate('/weather')}
          className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-emerald-600 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider text-stone-400">
              Live Weather
            </span>
            <CloudSun className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900 tabular-nums">
              {loading ? '--°C' : weather ? `${weather.temperatureC}°C` : 'N/A'}
            </span>
            <span className="text-xs font-medium text-stone-600 truncate">
              {loading ? 'Fetching live...' : weather?.condition || 'Unavailable'}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>Humidity {weather ? `${weather.humidityPercent}%` : '--'}</span>
            <span>Wind {weather ? `${weather.windSpeedKmh} km/h` : '--'}</span>
          </div>
        </div>

        {/* Crop Health Card */}
        <div
          onClick={() => onNavigate('/my-crops')}
          className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-emerald-600 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider text-stone-400">Crop Health</span>
            <Sprout className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-700 tabular-nums">82%</span>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Healthy
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>3 of 4 plots optimal</span>
            <span className="text-amber-700 font-medium">1 plot to monitor</span>
          </div>
        </div>

        {/* Active Crops Card */}
        <div
          onClick={() => onNavigate('/my-crops')}
          className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-emerald-600 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider text-stone-400">Active Crops</span>
            <Sprout className="w-4 h-4 text-stone-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900 tabular-nums">
              {crops.length || 4}
            </span>
            <span className="text-xs text-stone-500">Cultivated Plots</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>Total: 6.3 Acres</span>
            <span>Rabi / Kharif mix</span>
          </div>
        </div>

        {/* AI Advisories Card */}
        <div
          onClick={() => onNavigate('/history')}
          className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-emerald-600 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs mb-2">
            <span className="font-semibold uppercase tracking-wider text-stone-400">AI Advisories</span>
            <Sparkles className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900 tabular-nums">3</span>
            <span className="text-xs text-emerald-700 font-medium">Active Alerts</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>1 Weather, 1 Fungal, 1 Spray</span>
            <span className="text-emerald-700">View →</span>
          </div>
        </div>
      </div>

      {/* Today's Agricultural Advisory (Section 8) */}
      <div className="bg-emerald-950 text-emerald-50 rounded-2xl border border-emerald-900 p-5 sm:p-6 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-semibold text-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Today's Live Weather-Based Agricultural Advisory</span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {risks
                ? `Live telemetry for ${displayedLocation}: Fungal risk is ${risks.fungalDiseaseRisk} · Spray status: ${risks.spraySuitability}.`
                : 'Loading live agricultural weather telemetry...'}
            </h2>

            <p className="text-xs text-emerald-200 leading-relaxed">
              {weather && risks
                ? `Current temperature is ${weather.temperatureC}°C (${weather.condition}) with ${weather.humidityPercent}% relative humidity and ${weather.windSpeedKmh} km/h ${weather.windDirection} wind. ${risks.fungalRiskReason}`
                : 'Connecting to Open-Meteo Weather API to evaluate live local fungal pressure, rain risk, and crop spraying conditions.'}
            </p>

            {/* Mandatory Disclaimer (Section 8) */}
            <div className="pt-2">
              <div className="p-3 rounded-lg bg-emerald-900/60 border border-emerald-800/80 text-[11px] text-emerald-300 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Advisory Disclaimer:</strong> {t('disclaimerText') || 'AI-generated guidance should be verified with local agricultural experts and official recommendations before applying treatments.'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <button
              onClick={() => onNavigate('/diagnosis')}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <ScanLine className="w-4 h-4" />
              <span>Check Wheat Leaf</span>
            </button>
            <button
              onClick={() => onNavigate('/spray-advisory')}
              className="px-4 py-2.5 bg-emerald-900/90 hover:bg-emerald-800 text-emerald-100 border border-emerald-700 font-medium rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Droplets className="w-4 h-4" />
              <span>Spray Window</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Farm Crop Cards (Section 8) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-stone-900">Your Cultivated Crops</h3>
            <p className="text-xs text-stone-500">Real-time health status across active farm acreage</p>
          </div>
          <button
            onClick={() => onNavigate('/my-crops')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            Manage All Crops ({crops.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {crops.slice(0, 3).map((crop) => (
            <div
              key={crop.id}
              onClick={() => onNavigate('/my-crops')}
              className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    {crop.variety}
                  </span>
                  <h4 className="text-lg font-bold text-stone-900 mt-0.5 group-hover:text-emerald-700 transition-colors">
                    {crop.name}
                  </h4>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    crop.health === 'Healthy'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : crop.health === 'Monitor'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {crop.health}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs py-2.5 border-y border-stone-100 text-stone-600">
                <div>
                  <span className="text-stone-400 block text-[10px]">Area</span>
                  <span className="font-semibold text-stone-800 tabular-nums">{crop.areaAcres} acres</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Growth Stage</span>
                  <span className="font-semibold text-stone-800">{crop.growthStage}</span>
                </div>
              </div>

              <div className="mt-3 text-[11px] text-stone-500 truncate">
                <span className="font-medium text-stone-600">Last Diagnosis:</span> {crop.lastDiagnosis || 'No active lesions recorded'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Action Matrix for Farm Tasks */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-stone-900 mb-3">Quick Agricultural Workflows</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <button
            onClick={() => onNavigate('/diagnosis')}
            className="p-3.5 rounded-xl bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 transition-colors text-left group"
          >
            <ScanLine className="w-5 h-5 text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-bold text-stone-900">Crop Health Scanner</p>
            <p className="text-[11px] text-stone-500 mt-0.5">Diagnose from leaf photo</p>
          </button>

          <button
            onClick={() => onNavigate('/spray-advisory')}
            className="p-3.5 rounded-xl bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 transition-colors text-left group"
          >
            <Droplets className="w-5 h-5 text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-bold text-stone-900">Spray Suitability</p>
            <p className="text-[11px] text-stone-500 mt-0.5">Weather-safe application window</p>
          </button>

          <button
            onClick={() => onNavigate('/expert')}
            className="p-3.5 rounded-xl bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 transition-colors text-left group"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-bold text-stone-900">Escalate to Expert</p>
            <p className="text-[11px] text-stone-500 mt-0.5">KVK / PAU agronomy ticket</p>
          </button>

          <button
            onClick={onOpenVoice}
            className="p-3.5 rounded-xl bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 transition-colors text-left group"
          >
            <Wind className="w-5 h-5 text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-bold text-stone-900">Hands-Free Voice</p>
            <p className="text-[11px] text-stone-500 mt-0.5">Ask questions while working</p>
          </button>
        </div>
      </div>
    </div>
  );
};
