import {
  WeatherCondition,
  AgriculturalRiskIndicators,
  GeocodedLocation,
  LiveSprayWeather,
  HourlyForecastPoint,
} from '../types';

export interface LocationOption {
  id: string;
  name: string;
  state: string;
  regionType: string;
  latitude: number;
  longitude: number;
}

export interface DetectedUserLocation {
  latitude: number;
  longitude: number;
  name: string;
  state?: string;
  country?: string;
  displayName: string;
}

export class WeatherApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

export class GeolocationDetectionError extends Error {
  public readonly code: 'UNSUPPORTED' | 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT';

  constructor(
    code: 'UNSUPPORTED' | 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT',
    message: string
  ) {
    super(message);
    this.name = 'GeolocationDetectionError';
    this.code = code;
  }
}

export const AGRICULTURAL_LOCATIONS: LocationOption[] = [
  {
    id: 'jal_pb',
    name: 'Jalandhar',
    state: 'Punjab',
    regionType: 'Northern Wheat & Paddy Belt',
    latitude: 31.326,
    longitude: 75.5762,
  },
  {
    id: 'ludh_pb',
    name: 'Ludhiana',
    state: 'Punjab',
    regionType: 'Central Alluvial Plain',
    latitude: 30.901,
    longitude: 75.8573,
  },
  {
    id: 'kar_hr',
    name: 'Karnal',
    state: 'Haryana',
    regionType: 'Basmati & Wheat Belt',
    latitude: 29.6857,
    longitude: 76.9905,
  },
  {
    id: 'bat_pb',
    name: 'Bathinda',
    state: 'Punjab',
    regionType: 'Cotton & Wheat Agrozone',
    latitude: 30.211,
    longitude: 74.9455,
  },
  {
    id: 'nag_mh',
    name: 'Nagpur',
    state: 'Maharashtra',
    regionType: 'Citrus & Soybean Belt',
    latitude: 21.1458,
    longitude: 79.0882,
  },
  {
    id: 'pune_mh',
    name: 'Pune',
    state: 'Maharashtra',
    regionType: 'Sugarcane & Horticulture',
    latitude: 18.5204,
    longitude: 73.8567,
  },
];

export const degreesToCompass = (deg: number): string => {
  const normalized = ((deg % 360) + 360) % 360;
  const directions = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  return directions[Math.round(normalized / 22.5) % 16];
};

export const mapWmoWeatherCode = (code: number): string => {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog / Mist';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code >= 56 && code <= 57) return 'Freezing Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code >= 66 && code <= 67) return 'Freezing Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code === 95) return 'Thunderstorm';
  if (code >= 96 && code <= 99) return 'Thunderstorm with Hail';
  return 'Variable Conditions';
};

/**
 * Calculates wet-bulb depression (Delta T in °C) using Stull's (2011) empirical psychrometric formula.
 * Delta T is a standard meteorological indicator of droplet evaporation risk during agricultural spraying.
 */
export const calculateDeltaT = (tempC: number, rhPercent: number): number => {
  const rh = Math.max(5, Math.min(100, rhPercent));
  const wetBulb =
    tempC * Math.atan(0.151977 * Math.pow(rh + 8.313659, 0.5)) +
    Math.atan(tempC + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
    4.686035;
  return Math.max(0, Number((tempC - wetBulb).toFixed(1)));
};

interface OpenMeteoForecastResponse {
  timezone?: string;
  timezone_abbreviation?: string;
  current?: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    surface_pressure: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m?: number;
  };
  hourly?: {
    time: string[];
    temperature_2m?: number[];
    relative_humidity_2m: number[];
    precipitation_probability: number[];
    precipitation?: number[];
    wind_speed_10m?: number[];
    wind_direction_10m?: number[];
    wind_gusts_10m?: number[];
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    uv_index_max?: number[];
  };
}

interface BigDataCloudReverseGeoResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
}

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const REVERSE_GEOCODE_ENDPOINT = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

/**
 * Resolves GPS latitude/longitude into a readable city/locality and state label.
 * Never throws; falls back cleanly to coordinates if reverse geocoding is unreachable.
 */
export const reverseGeocodeCoordinates = async (
  latitude: number,
  longitude: number,
  fetchImpl: typeof fetch = fetch
): Promise<DetectedUserLocation> => {
  const fallbackLabel = `Current Location (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`;
  try {
    const url = `${REVERSE_GEOCODE_ENDPOINT}?latitude=${encodeURIComponent(
      String(latitude)
    )}&longitude=${encodeURIComponent(String(longitude))}&localityLanguage=en`;
    const res = await fetchImpl(url);
    if (!res.ok) {
      return {
        latitude,
        longitude,
        name: 'Current Location',
        displayName: fallbackLabel,
      };
    }
    const data = (await res.json()) as BigDataCloudReverseGeoResponse;
    const city = data.city || data.locality || '';
    const state = data.principalSubdivision || '';
    const country = data.countryName || '';

    const parts = [city, state].filter(Boolean);
    const displayName =
      parts.length > 0 ? parts.join(', ') : country || fallbackLabel;

    return {
      latitude,
      longitude,
      name: city || state || 'Current Location',
      state: state || undefined,
      country: country || undefined,
      displayName,
    };
  } catch {
    return {
      latitude,
      longitude,
      name: 'Current Location',
      displayName: fallbackLabel,
    };
  }
};

/**
 * Requests the user's current GPS coordinates via the browser Geolocation API
 * and resolves a human-readable locality name.
 */
export const detectCurrentBrowserLocation = async (
  timeoutMs: number = 10000
): Promise<DetectedUserLocation> => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new GeolocationDetectionError(
      'UNSUPPORTED',
      'Geolocation is not supported by this browser. Please select or search a farm location.'
    );
  }

  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new GeolocationDetectionError(
              'PERMISSION_DENIED',
              'Location permission was denied. Allow location access in your browser or choose a city from the selector.'
            )
          );
        } else if (err.code === err.TIMEOUT) {
          reject(
            new GeolocationDetectionError(
              'TIMEOUT',
              'Timed out waiting for your GPS location. Please retry or select a location.'
            )
          );
        } else {
          reject(
            new GeolocationDetectionError(
              'POSITION_UNAVAILABLE',
              'Your current location could not be determined. Please select or search a location.'
            )
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 300_000,
      }
    );
  });

  return reverseGeocodeCoordinates(
    position.coords.latitude,
    position.coords.longitude
  );
};

const formatForecastDay = (isoDate: string, idx: number): { day: string; date: string } => {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const shortDay =
    idx === 0
      ? 'Today'
      : dt.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
  const formattedDate = dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
  return { day: shortDay, date: formattedDate };
};

/**
 * Fetches real live current weather + 7-day agricultural forecast from Open-Meteo
 * for any latitude/longitude coordinates. Never returns hardcoded 28°C mock data.
 */
export const fetchLiveWeatherDashboardByCoords = async (
  target: {
    latitude: number;
    longitude: number;
    locationName: string;
    isCurrentLocation?: boolean;
  },
  fetchImpl: typeof fetch = fetch
): Promise<WeatherCondition> => {
  const params = new URLSearchParams({
    latitude: String(target.latitude),
    longitude: String(target.longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m',
    hourly: 'relative_humidity_2m,precipitation_probability',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max',
    forecast_days: '7',
    timezone: 'auto',
  });

  const url = `${FORECAST_ENDPOINT}?${params.toString()}`;

  let response: Response;
  try {
    response = await fetchImpl(url);
  } catch {
    throw new WeatherApiError(
      'Unable to reach Open-Meteo Weather API. Check your internet connection and retry.'
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      `Open-Meteo Weather API returned HTTP ${response.status}. Live weather could not be retrieved.`
    );
  }

  const data = (await response.json()) as OpenMeteoForecastResponse;

  if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new WeatherApiError('Open-Meteo returned an incomplete weather response.');
  }

  const cur = data.current;
  const hourly = data.hourly;
  const daily = data.daily;

  // Compute daily average humidity from hourly series for each of the 7 forecast days
  const humidityByDate: Record<string, { sum: number; count: number }> = {};
  if (hourly && Array.isArray(hourly.time) && Array.isArray(hourly.relative_humidity_2m)) {
    for (let i = 0; i < hourly.time.length; i++) {
      const dateKey = hourly.time[i].slice(0, 10);
      const rhVal = hourly.relative_humidity_2m[i];
      if (typeof rhVal === 'number') {
        if (!humidityByDate[dateKey]) humidityByDate[dateKey] = { sum: 0, count: 0 };
        humidityByDate[dateKey].sum += rhVal;
        humidityByDate[dateKey].count += 1;
      }
    }
  }

  // Next 6h max precipitation probability from hourly series (or today's daily max)
  let rainProbNext6h = Math.round(daily.precipitation_probability_max?.[0] ?? 0);
  if (hourly && Array.isArray(hourly.time) && Array.isArray(hourly.precipitation_probability)) {
    const currentHourPrefix = cur.time.slice(0, 13);
    let startIdx = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;
    const next6 = hourly.precipitation_probability.slice(startIdx, startIdx + 6);
    if (next6.length > 0) {
      rainProbNext6h = Math.round(Math.max(...next6.map((v) => v ?? 0)));
    }
  }

  const forecast = daily.time.map((dateStr, idx) => {
    const { day, date } = formatForecastDay(dateStr, idx);
    const rhAgg = humidityByDate[dateStr];
    const avgRh =
      rhAgg && rhAgg.count > 0
        ? Math.round(rhAgg.sum / rhAgg.count)
        : Math.round(cur.relative_humidity_2m);

    return {
      day,
      date,
      tempMax: Math.round(daily.temperature_2m_max[idx] ?? cur.temperature_2m),
      tempMin: Math.round(daily.temperature_2m_min[idx] ?? cur.temperature_2m),
      condition: mapWmoWeatherCode(daily.weather_code[idx] ?? cur.weather_code),
      rainProb: Math.round(daily.precipitation_probability_max[idx] ?? 0),
      humidity: avgRh,
    };
  });

  const temperatureC = Number(cur.temperature_2m.toFixed(1));
  const feelsLikeC = Number(cur.apparent_temperature.toFixed(1));
  const humidityPercent = Math.round(cur.relative_humidity_2m);

  return {
    temperatureC,
    feelsLikeC,
    condition: mapWmoWeatherCode(cur.weather_code),
    humidityPercent,
    windSpeedKmh: Number(cur.wind_speed_10m.toFixed(1)),
    windDirection: degreesToCompass(cur.wind_direction_10m),
    rainProbabilityPercent: rainProbNext6h,
    uvIndex: Math.round(daily.uv_index_max?.[0] ?? 0),
    pressureHpa: Math.round(cur.surface_pressure),
    deltaT: calculateDeltaT(temperatureC, humidityPercent),
    locationName: target.locationName,
    latitude: target.latitude,
    longitude: target.longitude,
    observedAt: cur.time,
    timezone: data.timezone || 'UTC',
    dataSource: 'Open-Meteo Weather API (Live)',
    isCurrentLocation: Boolean(target.isCurrentLocation),
    forecast,
  };
};

/**
 * Fetches live current weather and hourly forecast from Open-Meteo for a geocoded farm location.
 * Throws WeatherApiError if the network or API call fails — never silently returns mock data.
 */
export const fetchLiveSprayWeather = async (
  location: GeocodedLocation,
  fetchImpl: typeof fetch = fetch
): Promise<LiveSprayWeather> => {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly:
      'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    forecast_days: '2',
    timezone: 'auto',
  });

  const url = `${FORECAST_ENDPOINT}?${params.toString()}`;

  let response: Response;
  try {
    response = await fetchImpl(url);
  } catch {
    throw new WeatherApiError(
      'Unable to connect to the Open-Meteo Weather API. Please check your network connection and retry.'
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      `Open-Meteo Weather API responded with HTTP ${response.status}. Live weather data is currently unavailable.`
    );
  }

  const data = (await response.json()) as OpenMeteoForecastResponse;

  if (!data.current || !data.hourly || !Array.isArray(data.hourly.time)) {
    throw new WeatherApiError(
      'Open-Meteo returned an incomplete weather payload. Please retry.'
    );
  }

  const cur = data.current;
  const hourly = data.hourly;

  const currentHourPrefix = cur.time.slice(0, 13);
  let startIdx = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIdx < 0) startIdx = 0;

  const hourlyNext12h: HourlyForecastPoint[] = [];
  for (let i = startIdx; i < Math.min(startIdx + 12, hourly.time.length); i++) {
    hourlyNext12h.push({
      time: hourly.time[i],
      temperatureC: Math.round(hourly.temperature_2m?.[i] ?? cur.temperature_2m),
      humidityPercent: Math.round(hourly.relative_humidity_2m[i] ?? cur.relative_humidity_2m),
      precipitationProbabilityPercent: Math.round(hourly.precipitation_probability[i] ?? 0),
      precipitationMm: Number((hourly.precipitation?.[i] ?? 0).toFixed(2)),
      windSpeedKmh: Math.round(hourly.wind_speed_10m?.[i] ?? cur.wind_speed_10m),
      windGustsKmh: Math.round(hourly.wind_gusts_10m?.[i] ?? cur.wind_gusts_10m ?? cur.wind_speed_10m),
      windDirectionDeg: Math.round(hourly.wind_direction_10m?.[i] ?? cur.wind_direction_10m),
    });
  }

  const next6h = hourlyNext12h.slice(0, 6);
  const rainProbabilityNext6hPercent = next6h.reduce(
    (max, h) => Math.max(max, h.precipitationProbabilityPercent),
    0
  );
  const rainAmountNext6hMm = Number(
    next6h.reduce((sum, h) => sum + h.precipitationMm, 0).toFixed(2)
  );
  const maxWindNext6hKmh = next6h.reduce(
    (max, h) => Math.max(max, h.windSpeedKmh),
    Math.round(cur.wind_speed_10m)
  );

  const temperatureC = Number(cur.temperature_2m.toFixed(1));
  const humidityPercent = Math.round(cur.relative_humidity_2m);

  return {
    location,
    temperatureC,
    feelsLikeC: Number(cur.apparent_temperature.toFixed(1)),
    condition: mapWmoWeatherCode(cur.weather_code),
    humidityPercent,
    windSpeedKmh: Number(cur.wind_speed_10m.toFixed(1)),
    windGustsKmh: Number((cur.wind_gusts_10m ?? cur.wind_speed_10m).toFixed(1)),
    windDirectionDeg: Math.round(cur.wind_direction_10m),
    windDirection: degreesToCompass(cur.wind_direction_10m),
    currentPrecipitationMm: Number((cur.precipitation ?? 0).toFixed(2)),
    rainProbabilityNext6hPercent,
    rainAmountNext6hMm,
    maxWindNext6hKmh,
    pressureHpa: Math.round(cur.surface_pressure),
    deltaT: calculateDeltaT(temperatureC, humidityPercent),
    hourlyNext12h,
    observedAt: cur.time,
    timezone: data.timezone || location.timezone || 'UTC',
    dataSource: 'Open-Meteo Weather API (Live)',
    isDemoData: false,
  };
};

/**
 * Explicit opt-in demo fallback used ONLY when the user clicks "Load Demo Weather" after a live API failure.
 * Always clearly tagged with isDemoData: true.
 */
export const createExplicitDemoSprayWeather = (locationLabel: string): LiveSprayWeather => {
  const nowIso = new Date().toISOString().slice(0, 16);
  const hourlyNext12h: HourlyForecastPoint[] = Array.from({ length: 12 }, (_, idx) => ({
    time: new Date(Date.now() + idx * 3600_000).toISOString().slice(0, 16),
    temperatureC: 28,
    humidityPercent: 72,
    precipitationProbabilityPercent: idx < 6 ? 20 : 25,
    precipitationMm: 0,
    windSpeedKmh: 12,
    windGustsKmh: 16,
    windDirectionDeg: 112,
  }));

  return {
    location: {
      query: locationLabel,
      name: locationLabel,
      latitude: 31.326,
      longitude: 75.5762,
      displayName: `${locationLabel} (Demo Fallback)`,
    },
    temperatureC: 28,
    feelsLikeC: 30,
    condition: 'Partly Cloudy (Demo)',
    humidityPercent: 72,
    windSpeedKmh: 12,
    windGustsKmh: 16,
    windDirectionDeg: 112,
    windDirection: 'ESE',
    currentPrecipitationMm: 0,
    rainProbabilityNext6hPercent: 20,
    rainAmountNext6hMm: 0,
    maxWindNext6hKmh: 12,
    pressureHpa: 1012,
    deltaT: calculateDeltaT(28, 72),
    hourlyNext12h,
    observedAt: nowIso,
    timezone: 'Asia/Kolkata',
    dataSource: 'Explicit Demo Fallback (Not Live Weather)',
    isDemoData: true,
  };
};

/**
 * Fetches REAL live weather from Open-Meteo for one of the preset agricultural locations.
 */
export const getWeatherData = async (
  locationId: string = 'jal_pb',
  fetchImpl: typeof fetch = fetch
): Promise<WeatherCondition> => {
  const preset =
    AGRICULTURAL_LOCATIONS.find((loc) => loc.id === locationId) || AGRICULTURAL_LOCATIONS[0];
  return fetchLiveWeatherDashboardByCoords(
    {
      latitude: preset.latitude,
      longitude: preset.longitude,
      locationName: `${preset.name}, ${preset.state}`,
      isCurrentLocation: false,
    },
    fetchImpl
  );
};

export const calculateAgriRisks = (weather: WeatherCondition): AgriculturalRiskIndicators => {
  // 1. Fungal Disease Risk
  let fungalDiseaseRisk: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
  let fungalRiskReason = `Current humidity (${weather.humidityPercent}%) and temperature (${weather.temperatureC}°C) keep foliar fungal spore pressure low.`;

  if (weather.humidityPercent >= 75 && weather.temperatureC >= 12 && weather.temperatureC <= 32) {
    fungalDiseaseRisk = 'HIGH';
    fungalRiskReason = `Elevated relative humidity (${weather.humidityPercent}%) combined with ${weather.temperatureC}°C temperatures favors rapid fungal spore germination (Yellow Rust, Blight, Rice Blast). Scout lower and upper canopy closely.`;
  } else if (weather.humidityPercent >= 62 && weather.temperatureC >= 10 && weather.temperatureC <= 33) {
    fungalDiseaseRisk = 'MODERATE';
    fungalRiskReason = `Moderate humidity (${weather.humidityPercent}%) at ${weather.temperatureC}°C creates mild fungal pressure. Continue routine morning field scouting.`;
  }

  // 2. Rain & Wash-Off Risk
  const rainRisk: 'LOW' | 'MODERATE' | 'HIGH' =
    weather.rainProbabilityPercent >= 50
      ? 'HIGH'
      : weather.rainProbabilityPercent >= 25
      ? 'MODERATE'
      : 'LOW';

  const rainRiskReason =
    rainRisk === 'HIGH'
      ? `Precipitation probability is high (${weather.rainProbabilityPercent}% over the next 6 hours). Avoid foliar spraying or top-dressing fertilizers to prevent wash-off.`
      : rainRisk === 'MODERATE'
      ? `Moderate rain chance (${weather.rainProbabilityPercent}% over the next 6 hours). Check product rain-fast intervals and local cloud cover before spraying.`
      : `Precipitation probability stands at ${weather.rainProbabilityPercent}%. Low immediate threat of fertilizer or foliar spray wash-off.`;

  // 3. Crop Heat Stress
  const todayMax = weather.forecast[0]?.tempMax ?? weather.temperatureC;
  const peakTemp = Math.max(weather.temperatureC, todayMax);
  const heatStressRisk: 'LOW' | 'MODERATE' | 'HIGH' =
    peakTemp >= 36 ? 'HIGH' : peakTemp >= 31 ? 'MODERATE' : 'LOW';

  const heatStressReason =
    heatStressRisk === 'HIGH'
      ? `Peak temperature reaching ${peakTemp}°C creates significant thermal stress and high evapotranspiration. Schedule light irrigation during cool hours and avoid midday spraying.`
      : heatStressRisk === 'MODERATE'
      ? `Daytime high near ${peakTemp}°C may cause mild midday transpiration stress in sensitive crops. Prefer early morning field operations.`
      : `Current ${weather.temperatureC}°C (today's max ${todayMax}°C) remains well below heat-stress thresholds for C3 wheat and most field crops.`;

  // 4. Spray Suitability (general meteorological overview — product-specific checks live in Spray Advisory)
  let spraySuitability: 'OPTIMAL' | 'REVIEW CONDITIONS' | 'DO NOT SPRAY' = 'OPTIMAL';
  let spraySuitabilityReason = `Light wind (${weather.windSpeedKmh} km/h ${weather.windDirection}), ${weather.humidityPercent}% humidity (Delta T ${weather.deltaT}°C), and ${weather.rainProbabilityPercent}% rain chance are favorable for field spraying. Verify product label before mixing.`;

  if (
    weather.windSpeedKmh > 15 ||
    weather.rainProbabilityPercent >= 50 ||
    weather.temperatureC > 35 ||
    weather.deltaT > 10
  ) {
    spraySuitability = 'DO NOT SPRAY';
    spraySuitabilityReason =
      weather.rainProbabilityPercent >= 50
        ? `High rain probability (${weather.rainProbabilityPercent}%) risks wash-off within the rain-fast window.`
        : weather.windSpeedKmh > 15
        ? `Elevated wind speed (${weather.windSpeedKmh} km/h ${weather.windDirection}) creates high off-target spray drift risk.`
        : weather.temperatureC > 35
        ? `High ambient temperature (${weather.temperatureC}°C) increases volatilization and leaf scorching risk.`
        : `High Delta T (${weather.deltaT}°C) causes rapid droplet evaporation before leaf contact.`;
  } else if (
    weather.windSpeedKmh > 11 ||
    weather.windSpeedKmh < 2 ||
    weather.rainProbabilityPercent >= 25 ||
    weather.humidityPercent > 85 ||
    weather.humidityPercent < 40 ||
    weather.temperatureC > 30 ||
    weather.deltaT > 8 ||
    weather.deltaT < 2
  ) {
    spraySuitability = 'REVIEW CONDITIONS';
    spraySuitabilityReason = `Current conditions (${weather.windSpeedKmh} km/h wind, ${weather.humidityPercent}% humidity, Delta T ${weather.deltaT}°C, ${weather.rainProbabilityPercent}% rain chance) need field verification (leaf dew, gusts, or thermal inversion) before spraying.`;
  }

  return {
    fungalDiseaseRisk,
    fungalRiskReason,
    heatStressRisk,
    heatStressReason,
    rainRisk,
    rainRiskReason,
    humidityRisk:
      weather.humidityPercent > 80 ? 'EXCESSIVE' : weather.humidityPercent > 65 ? 'HIGH' : 'NORMAL',
    spraySuitability,
    spraySuitabilityReason,
  };
};
