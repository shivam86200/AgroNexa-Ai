import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AGRICULTURAL_LOCATIONS,
  calculateAgriRisks,
  detectCurrentBrowserLocation,
  DetectedUserLocation,
  fetchLiveWeatherDashboardByCoords,
  GeolocationDetectionError,
  getWeatherData,
} from '../../services/weatherService';
import { geocodeLocation } from '../../services/geocodingService';
import { useToast } from '../../context/ToastContext';
import { AgriculturalRiskIndicators, WeatherCondition } from '../../types';
import {
  CloudSun,
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  CheckCircle2,
  MapPin,
  RefreshCw,
  LocateFixed,
  Loader2,
  AlertCircle,
  Search,
  Clock,
} from 'lucide-react';

const CURRENT_LOCATION_ID = '__current_location__';
const CUSTOM_SEARCH_ID = '__custom_search__';

const renderForecastIcon = (condition: string) => {
  const lower = condition.toLowerCase();
  if (lower.includes('thunder')) {
    return <CloudLightning className="w-6 h-6 text-amber-600 mx-auto my-1" />;
  }
  if (lower.includes('rain') || lower.includes('drizzle') || lower.includes('shower')) {
    return <CloudRain className="w-6 h-6 text-sky-600 mx-auto my-1" />;
  }
  if (lower.includes('clear') && !lower.includes('partly')) {
    return <Sun className="w-6 h-6 text-amber-500 mx-auto my-1" />;
  }
  if (lower.includes('overcast') || lower.includes('fog')) {
    return <Cloud className="w-6 h-6 text-stone-500 mx-auto my-1" />;
  }
  return <CloudSun className="w-6 h-6 text-amber-500 mx-auto my-1" />;
};

const getRiskCardColors = (level: 'LOW' | 'MODERATE' | 'HIGH') => {
  if (level === 'HIGH') {
    return {
      card: 'bg-rose-50/70 border-rose-200',
      badge: 'bg-rose-600 text-white',
    };
  }
  if (level === 'MODERATE') {
    return {
      card: 'bg-amber-50/70 border-amber-200',
      badge: 'bg-amber-600 text-white',
    };
  }
  return {
    card: 'bg-emerald-50/60 border-emerald-200',
    badge: 'bg-emerald-600 text-white',
  };
};

const getSprayCardColors = (status: 'OPTIMAL' | 'REVIEW CONDITIONS' | 'DO NOT SPRAY') => {
  if (status === 'DO NOT SPRAY') {
    return {
      card: 'bg-rose-50/70 border-rose-200',
      badge: 'bg-rose-600 text-white',
    };
  }
  if (status === 'REVIEW CONDITIONS') {
    return {
      card: 'bg-amber-50/70 border-amber-200',
      badge: 'bg-amber-600 text-white',
    };
  }
  return {
    card: 'bg-emerald-50/70 border-emerald-200',
    badge: 'bg-emerald-600 text-white',
  };
};

export const WeatherView: React.FC = () => {
  const { showToast } = useToast();

  const [selectedLocation, setSelectedLocation] = useState<string>('jal_pb');
  const [detectedLocation, setDetectedLocation] = useState<DetectedUserLocation | null>(null);
  const [customLocation, setCustomLocation] = useState<{
    latitude: number;
    longitude: number;
    displayName: string;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingCity, setIsSearchingCity] = useState(false);

  const [weather, setWeather] = useState<WeatherCondition | null>(null);
  const [risks, setRisks] = useState<AgriculturalRiskIndicators | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  const requestCounterRef = useRef(0);

  const loadWeatherByCoords = useCallback(
    async (target: {
      latitude: number;
      longitude: number;
      locationName: string;
      isCurrentLocation?: boolean;
    }) => {
      const reqId = ++requestCounterRef.current;
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const liveData = await fetchLiveWeatherDashboardByCoords(target);
        if (reqId !== requestCounterRef.current) return;
        setWeather(liveData);
        setRisks(calculateAgriRisks(liveData));
      } catch (err) {
        if (reqId !== requestCounterRef.current) return;
        setWeather(null);
        setRisks(null);
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to fetch live weather from Open-Meteo.'
        );
      } finally {
        if (reqId === requestCounterRef.current) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  const loadWeatherForPreset = useCallback(async (locationId: string) => {
    const reqId = ++requestCounterRef.current;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const liveData = await getWeatherData(locationId);
      if (reqId !== requestCounterRef.current) return;
      setWeather(liveData);
      setRisks(calculateAgriRisks(liveData));
    } catch (err) {
      if (reqId !== requestCounterRef.current) return;
      setWeather(null);
      setRisks(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to fetch live weather from Open-Meteo.'
      );
    } finally {
      if (reqId === requestCounterRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const handleDetectCurrentLocation = useCallback(
    async (options: { silentFallback?: boolean } = {}) => {
      setIsLocating(true);
      setGeoNotice(null);

      try {
        const userLoc = await detectCurrentBrowserLocation();
        setDetectedLocation(userLoc);
        setSelectedLocation(CURRENT_LOCATION_ID);
        await loadWeatherByCoords({
          latitude: userLoc.latitude,
          longitude: userLoc.longitude,
          locationName: userLoc.displayName,
          isCurrentLocation: true,
        });
        if (!options.silentFallback) {
          showToast({
            type: 'success',
            title: 'Current Location Detected',
            message: `Showing live Open-Meteo weather for ${userLoc.displayName}.`,
          });
        }
      } catch (err) {
        const msg =
          err instanceof GeolocationDetectionError
            ? err.message
            : 'Unable to access browser location. Showing live weather for selected region.';

        if (options.silentFallback) {
          setGeoNotice(
            'Browser GPS location was not granted automatically. Showing live weather for Jalandhar, Punjab — click "Use Current Location" to detect yours.'
          );
          await loadWeatherForPreset('jal_pb');
        } else {
          setGeoNotice(msg);
          showToast({
            type: 'warning',
            title: 'Location Access Needed',
            message: msg,
          });
        }
      } finally {
        setIsLocating(false);
      }
    },
    [loadWeatherByCoords, loadWeatherForPreset, showToast]
  );

  // On mount, automatically attempt to detect current GPS location and fetch real live degrees
  useEffect(() => {
    void handleDetectCurrentLocation({ silentFallback: true });
  }, [handleDetectCurrentLocation]);

  const handleSelectChange = (nextId: string) => {
    setSelectedLocation(nextId);
    setGeoNotice(null);

    if (nextId === CURRENT_LOCATION_ID && detectedLocation) {
      void loadWeatherByCoords({
        latitude: detectedLocation.latitude,
        longitude: detectedLocation.longitude,
        locationName: detectedLocation.displayName,
        isCurrentLocation: true,
      });
      return;
    }

    if (nextId === CUSTOM_SEARCH_ID && customLocation) {
      void loadWeatherByCoords({
        latitude: customLocation.latitude,
        longitude: customLocation.longitude,
        locationName: customLocation.displayName,
        isCurrentLocation: false,
      });
      return;
    }

    void loadWeatherForPreset(nextId);
  };

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setIsSearchingCity(true);
    setGeoNotice(null);
    try {
      const geo = await geocodeLocation(trimmed);
      const custom = {
        latitude: geo.latitude,
        longitude: geo.longitude,
        displayName: geo.displayName,
      };
      setCustomLocation(custom);
      setSelectedLocation(CUSTOM_SEARCH_ID);
      await loadWeatherByCoords({
        latitude: geo.latitude,
        longitude: geo.longitude,
        locationName: geo.displayName,
        isCurrentLocation: false,
      });
      showToast({
        type: 'success',
        title: 'Location Updated',
        message: `Live weather loaded for ${geo.displayName}.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Location Not Found',
        message:
          err instanceof Error
            ? err.message
            : 'Could not find that city or village. Check spelling and try again.',
      });
    } finally {
      setIsSearchingCity(false);
    }
  };

  const handleRefresh = () => {
    handleSelectChange(selectedLocation);
  };

  const locObj = AGRICULTURAL_LOCATIONS.find((l) => l.id === selectedLocation);
  const activeLocationLabel =
    weather?.locationName ||
    (selectedLocation === CURRENT_LOCATION_ID && detectedLocation
      ? detectedLocation.displayName
      : selectedLocation === CUSTOM_SEARCH_ID && customLocation
      ? customLocation.displayName
      : locObj
      ? `${locObj.name}, ${locObj.state}`
      : 'Loading...');

  const fungalStyle = getRiskCardColors(risks?.fungalDiseaseRisk || 'LOW');
  const sprayStyle = getSprayCardColors(risks?.spraySuitability || 'OPTIMAL');
  const rainStyle = getRiskCardColors(risks?.rainRisk || 'LOW');
  const heatStyle = getRiskCardColors(risks?.heatStressRisk || 'LOW');

  return (
    <div className="space-y-6">
      {/* Header with Current Location Button, Search & Location Selector */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
              <CloudSun className="w-4 h-4 text-emerald-600" />
              <span>Agricultural Microclimate Telemetry</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              Weather &amp; Microclimate Intelligence
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Real-time Open-Meteo agricultural forecasting and foliar disease spore risk models.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Use Current GPS Location Button */}
            <button
              type="button"
              onClick={() => void handleDetectCurrentLocation({ silentFallback: false })}
              disabled={isLocating || isLoading}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-700/60 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" />
              )}
              <span>{isLocating ? 'Detecting GPS...' : 'Use Current Location'}</span>
            </button>

            {/* Location Dropdown */}
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
              <select
                value={selectedLocation}
                onChange={(e) => handleSelectChange(e.target.value)}
                aria-label="Select agricultural region"
                className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 max-w-[260px]"
              >
                {detectedLocation && (
                  <option value={CURRENT_LOCATION_ID}>
                    📍 {detectedLocation.displayName} (Current GPS)
                  </option>
                )}
                {customLocation && (
                  <option value={CUSTOM_SEARCH_ID}>
                    🔎 {customLocation.displayName} (Searched)
                  </option>
                )}
                {AGRICULTURAL_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}, {loc.state} ({loc.regionType})
                  </option>
                ))}
              </select>
            </div>

            {/* Refresh Live Reading */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              title="Refresh live weather"
              className="p-2 bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-700 rounded-xl border border-stone-200 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Any City / Village Bar */}
        <form onSubmit={handleCitySearch} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-stone-100">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any city, town, or district for live weather (e.g., Patna, Bihar or Amritsar, Punjab)..."
              className="w-full pl-8 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <button
            type="submit"
            disabled={isSearchingCity || !searchQuery.trim()}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            {isSearchingCity ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Check City Weather</span>
          </button>
        </form>

        {geoNotice && (
          <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>{geoNotice}</span>
          </div>
        )}
      </div>

      {/* Visible Error State if Live API Fails */}
      {errorMessage && !isLoading && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-rose-900">Unable to Load Live Weather</h3>
              <p className="text-rose-800 mt-0.5">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Live Fetch</span>
          </button>
        </div>
      )}

      {/* Current Conditions & Primary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Main Current Weather Tile */}
        <div className="lg:col-span-4 bg-gradient-to-br from-emerald-950 to-stone-900 text-white rounded-2xl p-6 shadow-lg space-y-6">
          <div className="flex items-center justify-between gap-2 text-xs text-emerald-300">
            <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <span>Current Reading</span>
              {weather?.isCurrentLocation && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] text-emerald-200">
                  GPS
                </span>
              )}
            </span>
            <span className="text-right truncate max-w-[190px]" title={activeLocationLabel}>
              {activeLocationLabel}
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-4 animate-pulse py-2">
              <div className="h-14 w-36 bg-stone-800 rounded-xl" />
              <div className="h-4 w-44 bg-stone-800 rounded" />
              <div className="h-3 w-52 bg-stone-800 rounded" />
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-stone-800">
                {[0, 1, 2, 3].map((s) => (
                  <div key={s} className="h-14 bg-stone-800/70 rounded-xl" />
                ))}
              </div>
            </div>
          ) : weather ? (
            <>
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl sm:text-6xl font-black tabular-nums">
                    {weather.temperatureC}°
                  </span>
                  <span className="text-emerald-300 text-lg font-medium">C</span>
                </div>
                <p className="text-base font-semibold text-stone-200 mt-1">
                  {weather.condition}
                </p>
                <p className="text-xs text-stone-400">
                  Feels like {weather.feelsLikeC}°C · Delta T: {weather.deltaT}°C
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-stone-800 text-xs">
                <div className="p-2.5 rounded-xl bg-stone-800/60">
                  <span className="text-stone-400 block text-[10px]">Humidity</span>
                  <span className="text-base font-bold text-white tabular-nums">
                    {weather.humidityPercent}%
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-800/60">
                  <span className="text-stone-400 block text-[10px]">Wind Velocity</span>
                  <span className="text-base font-bold text-white tabular-nums">
                    {weather.windSpeedKmh} km/h {weather.windDirection}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-800/60">
                  <span className="text-stone-400 block text-[10px]">Precipitation Probability</span>
                  <span className="text-base font-bold text-white tabular-nums">
                    {weather.rainProbabilityPercent}%
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-800/60">
                  <span className="text-stone-400 block text-[10px]">Barometric Pressure</span>
                  <span className="text-base font-bold text-white tabular-nums">
                    {weather.pressureHpa} hPa
                  </span>
                </div>
              </div>

              {weather.observedAt && (
                <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between text-[10px] text-stone-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    <span>Updated {weather.observedAt.replace('T', ' ')}</span>
                  </span>
                  {weather.latitude !== undefined && weather.longitude !== undefined && (
                    <span className="font-mono">
                      {weather.latitude.toFixed(2)}°N, {weather.longitude.toFixed(2)}°E
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="py-10 text-center text-xs text-stone-400">
              Live temperature unavailable. Click Retry or choose another location.
            </div>
          )}
        </div>

        {/* Right: Agricultural Microclimate Risk Indicators */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4 h-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                Agricultural Risk Evaluator
              </h3>
              <span className="text-[11px] text-stone-400">
                Calibrated against ICAR Agro-Meteorology models
              </span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse">
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50 h-28"
                  />
                ))}
              </div>
            ) : risks ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Fungal Disease Risk */}
                <div className={`p-4 rounded-xl border ${fungalStyle.card}`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-stone-800">Fungal Disease Risk</span>
                    <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${fungalStyle.badge}`}>
                      {risks.fungalDiseaseRisk}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {risks.fungalRiskReason}
                  </p>
                </div>

                {/* Spray Condition Status */}
                <div className={`p-4 rounded-xl border ${sprayStyle.card}`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-stone-800">Spray Suitability</span>
                    <span className={`text-xs font-extrabold px-2 py-0.5 rounded text-right ${sprayStyle.badge}`}>
                      {risks.spraySuitability}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {risks.spraySuitabilityReason}
                  </p>
                </div>

                {/* Rain Risk */}
                <div className={`p-4 rounded-xl border ${rainStyle.card}`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-stone-800">Rain &amp; Wash-Off Risk</span>
                    <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${rainStyle.badge}`}>
                      {risks.rainRisk}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {risks.rainRiskReason}
                  </p>
                </div>

                {/* Heat Stress */}
                <div className={`p-4 rounded-xl border ${heatStyle.card}`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-stone-800">Crop Heat Stress</span>
                    <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${heatStyle.badge}`}>
                      {risks.heatStressRisk}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {risks.heatStressReason}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-stone-500">
                Agricultural risk models require live weather telemetry.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 7-Day Agricultural Forecast */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              7-Day Agricultural Field Forecast
            </h3>
            <p className="text-xs text-stone-500">
              Live scheduled spray, irrigation, and scouting windows for {activeLocationLabel}
            </p>
          </div>
          <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {weather?.dataSource || 'Open-Meteo Live Weather'}
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 animate-pulse">
            {[0, 1, 2, 3, 4, 5, 6].map((slot) => (
              <div
                key={slot}
                className="h-36 rounded-xl bg-stone-50 border border-stone-200"
              />
            ))}
          </div>
        ) : weather && weather.forecast.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {weather.forecast.map((fc, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-xl border text-center space-y-2 transition-all ${
                  i === 0
                    ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-600/10'
                    : 'bg-stone-50/60 border-stone-200 hover:bg-stone-100/60'
                }`}
              >
                <div className="text-xs font-bold text-stone-900">{fc.day}</div>
                <div className="text-[10px] text-stone-400">{fc.date}</div>

                {renderForecastIcon(fc.condition)}

                <div className="text-xs font-semibold text-stone-700 tabular-nums">
                  <span className="font-bold text-stone-900">{fc.tempMax}°</span> / {fc.tempMin}°
                </div>

                <div className="text-[10px] text-stone-500 line-clamp-1">{fc.condition}</div>

                <div className="pt-2 border-t border-stone-200/80 text-[10px] text-stone-500 flex justify-between tabular-nums">
                  <span>Rain {fc.rainProb}%</span>
                  <span>{fc.humidity}% RH</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-stone-500">
            7-day forecast unavailable.
          </div>
        )}
      </div>
    </div>
  );
};
