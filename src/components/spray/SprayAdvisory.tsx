import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  evaluateSprayConditions,
  findCropSprayDefault,
  requestAiSprayEvaluation,
  runLiveSprayEvaluation,
  SprayInputValidationError,
  SprayInputValidationErrors,
  validateSprayInputs,
  VERIFIED_CROP_SUGGESTIONS,
  VERIFIED_PRODUCT_SUGGESTIONS,
} from '../../services/sprayEvaluationService';
import {
  createExplicitDemoSprayWeather,
  WeatherApiError,
} from '../../services/weatherService';
import {
  GeocodingApiError,
  LocationNotFoundError,
} from '../../services/geocodingService';
import { addHistoryItem } from '../../services/historyService';
import { useToast } from '../../context/ToastContext';
import {
  LiveSprayWeather,
  SprayEvaluation,
  SprayEvaluationStatus,
  SprayFactorAssessmentStatus,
} from '../../types';
import {
  Droplets,
  Wind,
  CloudRain,
  Thermometer,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Loader2,
  RefreshCw,
  MapPin,
  Clock,
  Database,
  AlertTriangle,
  Compass,
} from 'lucide-react';

const formatWeatherTimestamp = (isoLocal: string, timezone: string): string => {
  if (!isoLocal) return 'Unavailable';
  const cleaned = isoLocal.replace('T', ' ');
  return `${cleaned} (${timezone})`;
};

const formatHourLabel = (isoTime: string): string => {
  const parts = isoTime.split('T');
  return parts[1] ? parts[1].slice(0, 5) : isoTime;
};

const getOverallBadgeStyle = (status: SprayEvaluationStatus): string => {
  switch (status) {
    case 'SUITABLE':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    case 'REVIEW REQUIRED':
      return 'bg-amber-100 text-amber-800 border border-amber-300';
    case 'UNSUITABLE':
      return 'bg-rose-100 text-rose-800 border border-rose-300';
    case 'INSUFFICIENT DATA':
    default:
      return 'bg-stone-200 text-stone-800 border border-stone-300';
  }
};

const getFactorBadge = (
  status: SprayFactorAssessmentStatus
): { label: string; className: string } => {
  switch (status) {
    case 'suitable':
      return {
        label: 'Suitable',
        className: 'bg-emerald-100 text-emerald-800',
      };
    case 'review':
      return {
        label: 'Review',
        className: 'bg-amber-100 text-amber-800',
      };
    case 'unsuitable':
      return {
        label: 'Unsuitable',
        className: 'bg-rose-100 text-rose-800',
      };
    case 'insufficient':
    default:
      return {
        label: 'Insufficient Data',
        className: 'bg-stone-200 text-stone-700',
      };
  }
};

interface FetchErrorState {
  message: string;
  canOfferDemoFallback: boolean;
  type: 'location' | 'api' | 'unknown';
}

export const SprayAdvisory: React.FC = () => {
  const { showToast } = useToast();

  const [crop, setCrop] = useState('Wheat (HD-2967)');
  const [location, setLocation] = useState('Jalandhar, Punjab');
  const [chemicalName, setChemicalName] = useState('Propiconazole 25% EC');
  const [targetPest, setTargetPest] = useState('Yellow Stripe Rust / Fungal Prevention');

  const [fieldErrors, setFieldErrors] = useState<SprayInputValidationErrors>({});
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [weather, setWeather] = useState<LiveSprayWeather | null>(null);
  const [evaluation, setEvaluation] = useState<SprayEvaluation | null>(null);
  const [fetchError, setFetchError] = useState<FetchErrorState | null>(null);
  const [showWhyExpanded, setShowWhyExpanded] = useState<boolean>(true);
  const [autoMatchedCropHint, setAutoMatchedCropHint] = useState<string | null>(null);

  const requestCounterRef = useRef<number>(0);
  const isChemicalManualRef = useRef<boolean>(false);
  const isPestManualRef = useRef<boolean>(false);

  const handleCropChange = (nextCrop: string) => {
    setCrop(nextCrop);
    if (fieldErrors.crop) {
      setFieldErrors((prev) => ({ ...prev, crop: undefined }));
    }

    const matched = findCropSprayDefault(nextCrop);
    if (matched) {
      if (!isChemicalManualRef.current) {
        setChemicalName(matched.defaultChemical);
      }
      if (!isPestManualRef.current) {
        setTargetPest(matched.defaultPest);
      }
      setAutoMatchedCropHint(
        !isChemicalManualRef.current ? `Auto-matched verified product for ${matched.displayName}` : null
      );
    } else if (nextCrop.trim().length >= 3) {
      if (!isChemicalManualRef.current) {
        setChemicalName('');
      }
      if (!isPestManualRef.current) {
        setTargetPest('');
      }
      setAutoMatchedCropHint('Custom crop — AI will analyze with live weather');
    } else {
      setAutoMatchedCropHint(null);
    }
  };

  const executeLiveEvaluation = useCallback(
    async (
      params: {
        crop: string;
        location: string;
        chemicalName: string;
        targetPest: string;
      },
      options: { isInitialLoad?: boolean } = {}
    ) => {
      // 1. Validate required inputs synchronously first
      const validationErrors = validateSprayInputs(params);
      if (Object.keys(validationErrors).length > 0) {
        setFieldErrors(validationErrors);
        setFetchError(null);
        if (!options.isInitialLoad) {
          showToast({
            type: 'warning',
            title: 'Missing Required Fields',
            message: 'Please enter both Target Crop and Farm Location.',
          });
        }
        return;
      }

      setFieldErrors({});
      setFetchError(null);
      setIsEvaluating(true);

      const currentRequestId = ++requestCounterRef.current;

      try {
        const result = await runLiveSprayEvaluation({
          crop: params.crop,
          location: params.location,
          chemicalName: params.chemicalName,
          targetPest: params.targetPest,
        });

        // Ignore stale responses if a newer evaluation was triggered
        if (currentRequestId !== requestCounterRef.current) return;

        setWeather(result.weather);
        setEvaluation(result.evaluation);

        if (!options.isInitialLoad) {
          addHistoryItem({
            date: new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            type: 'Spray',
            title: `Spray Advisory: ${params.crop.trim()} (${result.weather.location.name})`,
            summary: `${result.evaluation.outcomeLabel} Wind ${result.weather.windSpeedKmh} km/h ${result.weather.windDirection}, RH ${result.weather.humidityPercent}%, Rain ${result.weather.rainProbabilityNext6hPercent}% (6h).`,
            crop: params.crop.trim(),
            statusBadge: result.evaluation.status,
          });
          showToast({
            type: 'success',
            title: 'Live Spray Conditions Evaluated',
            message: `${result.evaluation.outcomeLabel} (${result.weather.location.displayName})`,
          });
        }
      } catch (err) {
        if (currentRequestId !== requestCounterRef.current) return;

        if (err instanceof SprayInputValidationError) {
          setFieldErrors(err.fieldErrors);
        } else if (err instanceof LocationNotFoundError) {
          setWeather(null);
          setEvaluation(null);
          setFetchError({
            message: err.message,
            canOfferDemoFallback: false,
            type: 'location',
          });
          if (!options.isInitialLoad) {
            showToast({
              type: 'error',
              title: 'Location Not Found',
              message: 'Farm location could not be found. Check spelling and retry.',
            });
          }
        } else if (err instanceof WeatherApiError || err instanceof GeocodingApiError) {
          setWeather(null);
          setEvaluation(null);
          setFetchError({
            message: err.message,
            canOfferDemoFallback: true,
            type: 'api',
          });
          if (!options.isInitialLoad) {
            showToast({
              type: 'error',
              title: 'Weather API Unavailable',
              message: 'Live weather request failed. No mock data was substituted.',
            });
          }
        } else {
          setWeather(null);
          setEvaluation(null);
          setFetchError({
            message:
              err instanceof Error
                ? err.message
                : 'An unexpected error occurred while evaluating spray conditions.',
            canOfferDemoFallback: true,
            type: 'unknown',
          });
        }
      } finally {
        if (currentRequestId === requestCounterRef.current) {
          setIsEvaluating(false);
        }
      }
    },
    [showToast]
  );

  // Load initial live Open-Meteo weather on first render (never silent mock data)
  useEffect(() => {
    void executeLiveEvaluation(
      {
        crop: 'Wheat (HD-2967)',
        location: 'Jalandhar, Punjab',
        chemicalName: 'Propiconazole 25% EC',
        targetPest: 'Yellow Stripe Rust / Fungal Prevention',
      },
      { isInitialLoad: true }
    );
  }, [executeLiveEvaluation]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEvaluating) return;
    void executeLiveEvaluation({ crop, location, chemicalName, targetPest });
  };

  const handleUseExplicitDemoFallback = async () => {
    const validationErrors = validateSprayInputs({ crop, location, chemicalName, targetPest });
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }
    const demoWeather = createExplicitDemoSprayWeather(location.trim());
    let demoEvaluation = evaluateSprayConditions(
      { crop, location, chemicalName, targetPest },
      demoWeather
    );
    if (demoEvaluation.status === 'INSUFFICIENT DATA') {
      setIsEvaluating(true);
      try {
        demoEvaluation = await requestAiSprayEvaluation(
          { crop, location, chemicalName, targetPest },
          demoWeather
        );
      } catch {
        // Keep deterministic insufficient-data evaluation if AI endpoint is unavailable
      } finally {
        setIsEvaluating(false);
      }
    }
    setWeather(demoWeather);
    setEvaluation(demoEvaluation);
    setFetchError(null);
    showToast({
      type: 'info',
      title: 'Demo Weather Loaded',
      message: 'Explicitly labelled offline demo data is active (not live weather).',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <Droplets className="w-4 h-4 text-emerald-600" />
            <span>Weather-Aware Agricultural Chemical Optimization</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Weather-Aware Spray Advisory
          </h1>
          <p className="text-xs text-stone-500 mt-1 max-w-2xl">
            Calculates atmospheric drift velocity, droplet evaporation risks, and rain-fast windows using live Open-Meteo weather before foliar spraying.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-stone-500 bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200">
            Standard: PAU / CIB&amp;RC Protocol
          </span>
        </div>
      </div>

      {/* Inputs Configuration Form */}
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4"
      >
        <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
          Configure Spray Application Parameters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label htmlFor="spray-crop" className="block text-stone-600 font-semibold mb-1">
              Target Crop <span className="text-rose-600">*</span>
            </label>
            <input
              id="spray-crop"
              type="text"
              list="spray-crop-suggestions"
              value={crop}
              onChange={(e) => handleCropChange(e.target.value)}
              placeholder="Any crop (e.g. Wheat, Tomato, Potato, Mango)"
              aria-invalid={Boolean(fieldErrors.crop)}
              className={`w-full px-3 py-2 bg-stone-50 border rounded-xl text-stone-900 font-medium focus:ring-2 focus:outline-none ${
                fieldErrors.crop
                  ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/40'
                  : 'border-stone-300 focus:ring-emerald-600'
              }`}
            />
            <datalist id="spray-crop-suggestions">
              {VERIFIED_CROP_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            {fieldErrors.crop ? (
              <p className="text-[11px] text-rose-600 font-medium mt-1">{fieldErrors.crop}</p>
            ) : autoMatchedCropHint ? (
              <p className="text-[10px] text-emerald-700 font-medium mt-1">{autoMatchedCropHint}</p>
            ) : (
              <p className="text-[10px] text-stone-400 mt-1">
                Supports all crops (35+ verified presets + AI live-weather analysis).
              </p>
            )}
          </div>

          <div>
            <label htmlFor="spray-location" className="block text-stone-600 font-semibold mb-1">
              Farm Location <span className="text-rose-600">*</span>
            </label>
            <input
              id="spray-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (fieldErrors.location) {
                  setFieldErrors((prev) => ({ ...prev, location: undefined }));
                }
              }}
              placeholder="e.g. Jalandhar, Punjab"
              aria-invalid={Boolean(fieldErrors.location)}
              className={`w-full px-3 py-2 bg-stone-50 border rounded-xl text-stone-900 font-medium focus:ring-2 focus:outline-none ${
                fieldErrors.location
                  ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/40'
                  : 'border-stone-300 focus:ring-emerald-600'
              }`}
            />
            {fieldErrors.location && (
              <p className="text-[11px] text-rose-600 font-medium mt-1">{fieldErrors.location}</p>
            )}
          </div>

          <div>
            <label htmlFor="spray-chemical" className="block text-stone-600 font-semibold mb-1">
              Chemical / Product
            </label>
            <input
              id="spray-chemical"
              type="text"
              list="spray-product-suggestions"
              value={chemicalName}
              onChange={(e) => {
                const val = e.target.value;
                setChemicalName(val);
                isChemicalManualRef.current = val.trim().length > 0;
              }}
              placeholder="Auto-matched or enter any product"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
            <datalist id="spray-product-suggestions">
              {VERIFIED_PRODUCT_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            <p className="text-[10px] text-stone-400 mt-1">
              Auto-matched per crop or AI-evaluated with live weather (PAU / CIB&amp;RC).
            </p>
          </div>

          <div>
            <label htmlFor="spray-pest" className="block text-stone-600 font-semibold mb-1">
              Target Disease / Pest
            </label>
            <input
              id="spray-pest"
              type="text"
              value={targetPest}
              onChange={(e) => {
                const val = e.target.value;
                setTargetPest(val);
                isPestManualRef.current = val.trim().length > 0;
              }}
              placeholder="e.g. Early Blight, Rust, Aphids"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-stone-500">
            Live weather fetched via Open-Meteo Geocoding &amp; Forecast APIs. Dosages are never auto-recommended.
          </p>

          <button
            type="submit"
            disabled={isEvaluating}
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-700/60 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Evaluating Conditions...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Evaluate Current Conditions</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Explicit Demo Fallback Banner (Never Silent) */}
      {weather?.isDemoData && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase tracking-wide text-[11px] text-amber-900">
                Demo Weather Data Active — Not Live Weather
              </p>
              <p className="text-[11px] text-amber-800 mt-0.5">
                You opted into offline demo readings because live weather could not be retrieved. Do not make real field spraying decisions from demo values.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              void executeLiveEvaluation({ crop, location, chemicalName, targetPest })
            }
            disabled={isEvaluating}
            className="px-3.5 py-2 bg-amber-800 hover:bg-amber-900 text-white rounded-xl font-semibold text-[11px] shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Live Weather</span>
          </button>
        </div>
      )}

      {/* Visible Error State (API failure or Invalid Location) */}
      {fetchError && !isEvaluating && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-xs text-rose-950 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-rose-900">
                {fetchError.type === 'location'
                  ? 'Farm Location Not Found'
                  : 'Unable to Retrieve Live Weather Data'}
              </h3>
              <p className="text-rose-800 leading-relaxed">{fetchError.message}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pl-7">
            <button
              type="button"
              onClick={() =>
                void executeLiveEvaluation({ crop, location, chemicalName, targetPest })
              }
              className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Live Evaluation</span>
            </button>

            {fetchError.canOfferDemoFallback && (
              <button
                type="button"
                onClick={handleUseExplicitDemoFallback}
                className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Load Demo Weather (Offline Preview Only)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Live Atmospheric Conditions & Overall Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Field Weather Conditions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Live Field Weather Conditions ({weather ? weather.location.name : location || '—'})
                </h3>
                {weather && (
                  <p className="text-[11px] text-stone-500 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                    <span>
                      {weather.location.displayName} ({weather.location.latitude.toFixed(2)}°N,{' '}
                      {weather.location.longitude.toFixed(2)}°E)
                    </span>
                  </p>
                )}
              </div>
              {weather && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                    weather.isDemoData
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {weather.isDemoData ? 'DEMO' : 'LIVE'}
                </span>
              )}
            </div>

            {isEvaluating ? (
              <div className="grid grid-cols-2 gap-3 text-xs animate-pulse">
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2"
                  >
                    <div className="h-3.5 w-24 bg-stone-200 rounded" />
                    <div className="h-6 w-20 bg-stone-200 rounded" />
                    <div className="h-2.5 w-28 bg-stone-200 rounded" />
                  </div>
                ))}
              </div>
            ) : weather ? (
              <>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                    <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                      <Wind className="w-4 h-4 text-emerald-700" />
                      <span>Wind Velocity</span>
                    </div>
                    <div className="text-xl font-bold text-stone-900 tabular-nums">
                      {weather.windSpeedKmh} km/h
                    </div>
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      Direction: {weather.windDirection} ({weather.windDirectionDeg}°) · Gusts{' '}
                      {weather.windGustsKmh} km/h
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                    <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                      <Droplets className="w-4 h-4 text-emerald-700" />
                      <span>Relative Humidity</span>
                    </div>
                    <div className="text-xl font-bold text-stone-900 tabular-nums">
                      {weather.humidityPercent}%
                    </div>
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      Delta T: {weather.deltaT}°C (Evaporation index)
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                    <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                      <CloudRain className="w-4 h-4 text-emerald-700" />
                      <span>Rain Probability</span>
                    </div>
                    <div className="text-xl font-bold text-stone-900 tabular-nums">
                      {weather.rainProbabilityNext6hPercent}%
                    </div>
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      Next 6h · {weather.rainAmountNext6hMm} mm expected
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                    <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                      <Thermometer className="w-4 h-4 text-emerald-700" />
                      <span>Temperature</span>
                    </div>
                    <div className="text-xl font-bold text-stone-900 tabular-nums">
                      {weather.temperatureC}°C
                    </div>
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      Feels {weather.feelsLikeC}°C · {weather.condition}
                    </span>
                  </div>
                </div>

                {/* Short-Horizon Hourly Forecast Strip (Next 6 Hours) */}
                {weather.hourlyNext12h.length > 0 && (
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600">
                      <span className="flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Next 6-Hour Spray Window Forecast</span>
                      </span>
                      <span className="text-[10px] font-normal text-stone-400">
                        Rain % · Wind · Temp
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center text-[10px]">
                      {weather.hourlyNext12h.slice(0, 6).map((hr) => (
                        <div
                          key={hr.time}
                          className="p-2 rounded-lg bg-stone-50 border border-stone-200/80 space-y-0.5"
                        >
                          <div className="font-mono font-semibold text-stone-700">
                            {formatHourLabel(hr.time)}
                          </div>
                          <div className="font-bold text-stone-900 tabular-nums">
                            {hr.temperatureC}°C
                          </div>
                          <div className="text-stone-500 tabular-nums">
                            {hr.precipitationProbabilityPercent}% rain
                          </div>
                          <div className="text-stone-500 tabular-nums">
                            {hr.windSpeedKmh} km/h
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timestamp & Data Source Metadata */}
                <div className="pt-2 border-t border-stone-100 flex flex-col gap-1 text-[11px] text-stone-500">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>
                      Observed: <strong className="text-stone-700 font-medium">{formatWeatherTimestamp(weather.observedAt, weather.timezone)}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>
                      Source: <strong className="text-stone-700 font-medium">{weather.dataSource}</strong>
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-center text-xs text-stone-500">
                Enter a valid crop and farm location, then click{' '}
                <strong className="text-stone-700">Evaluate Current Conditions</strong> to retrieve live weather telemetry.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Overall Spray Condition & Detailed Recommendation */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
            {isEvaluating ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                <Loader2 className="w-7 h-7 text-emerald-700 animate-spin" />
                <div>
                  <p className="text-sm font-bold text-stone-900">
                    Fetching Live Weather &amp; Evaluating Spray Conditions...
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Geocoding {location || 'farm location'}, retrieving Open-Meteo hourly forecast, and analyzing {crop || 'crop'} conditions via PAU / CIB&amp;RC &amp; AI models.
                  </p>
                </div>
              </div>
            ) : evaluation ? (
              <>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                      Overall Spray Decision
                    </span>
                    <h2 className="text-xl font-extrabold text-stone-900 mt-0.5">
                      {evaluation.outcomeLabel}
                    </h2>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {evaluation.summary}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${getOverallBadgeStyle(
                      evaluation.status
                    )}`}
                  >
                    {evaluation.status}
                  </span>
                </div>

                {/* Key Reasons Behind the Decision */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                    Reasons for This Decision
                  </h4>
                  <ul className="space-y-1.5 text-stone-700 list-disc list-inside">
                    {evaluation.reasons.map((reason, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {reason}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 mt-2 border-t border-stone-200/80 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-stone-500">
                    <span>
                      <strong className="text-stone-700">Guidance Basis:</strong>{' '}
                      {evaluation.guidanceSource}
                    </span>
                    <span>
                      <strong className="text-stone-700">Weather Data:</strong>{' '}
                      {evaluation.dataSource} ({evaluation.weatherTimestamp.replace('T', ' ')})
                    </span>
                  </div>
                </div>

                {/* Expandable "Why this decision?" Section */}
                <div className="border border-stone-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={showWhyExpanded}
                    onClick={() => setShowWhyExpanded((prev) => !prev)}
                    className="w-full p-3.5 bg-stone-50 hover:bg-stone-100/80 flex items-center justify-between text-xs font-bold text-stone-800 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-emerald-700" />
                      Why this decision? Factor-by-Factor Assessment
                    </span>
                    {showWhyExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {showWhyExpanded && (
                    <div className="p-4 space-y-3 bg-white divide-y divide-stone-100 text-xs">
                      {evaluation.weatherFactors.map((factor, idx) => {
                        const badge = getFactorBadge(factor.status);
                        return (
                          <div key={idx} className="pt-2.5 first:pt-0">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-stone-900">
                              <span>{factor.factor}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-stone-700 tabular-nums text-[11px]">
                                  {factor.currentValue}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                              </div>
                            </div>
                            <p className="text-[11px] text-stone-600 mt-1 leading-relaxed">
                              {factor.explanation}
                            </p>
                            <p className="text-[10px] text-stone-400 mt-0.5">
                              Verified benchmark: {factor.safeThreshold}
                              {factor.sourceReference ? ` · Ref: ${factor.sourceReference}` : ''}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Recommended Next Steps */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                    Recommended Next Steps
                  </h4>
                  <ul className="space-y-1.5 text-stone-600 list-disc list-inside">
                    {evaluation.recommendations.map((rec, i) => (
                      <li key={i} className="leading-relaxed">
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mandatory Legal & Safety Disclaimer */}
                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-950 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="leading-relaxed text-[11px]">{evaluation.legalDisclaimer}</p>
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-xs text-stone-500 space-y-2">
                <p className="text-sm font-bold text-stone-800">
                  No Active Spray Evaluation
                </p>
                <p>
                  Provide a valid Target Crop and Farm Location above and click{' '}
                  <strong className="text-stone-700">Evaluate Current Conditions</strong> to run a live agricultural spray assessment.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
