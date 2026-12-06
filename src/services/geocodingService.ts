import { GeocodedLocation } from '../types';

export class LocationNotFoundError extends Error {
  constructor(locationQuery: string) {
    super(
      `Invalid or unrecognized farm location: "${locationQuery}". Please enter a valid town, city, or district name (e.g., "Jalandhar, Punjab" or "Ludhiana").`
    );
    this.name = 'LocationNotFoundError';
  }
}

export class GeocodingApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeocodingApiError';
  }
}

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
}

interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingResult[];
}

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';

const fetchGeocodingCandidates = async (
  searchTerm: string,
  fetchImpl: typeof fetch
): Promise<OpenMeteoGeocodingResult[]> => {
  const url = `${GEOCODING_ENDPOINT}?name=${encodeURIComponent(
    searchTerm
  )}&count=10&language=en&format=json`;

  let response: Response;
  try {
    response = await fetchImpl(url);
  } catch {
    throw new GeocodingApiError(
      'Unable to reach the Open-Meteo Geocoding API. Check your internet connection and retry.'
    );
  }

  if (!response.ok) {
    throw new GeocodingApiError(
      `Open-Meteo Geocoding API returned HTTP ${response.status}. Please try again shortly.`
    );
  }

  const data = (await response.json()) as OpenMeteoGeocodingResponse;
  return Array.isArray(data.results) ? data.results : [];
};

const scoreCandidate = (
  candidate: OpenMeteoGeocodingResult,
  qualifierTokens: string[]
): number => {
  let score = 0;
  const searchable = [
    candidate.name,
    candidate.admin1,
    candidate.admin2,
    candidate.country,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const token of qualifierTokens) {
    if (searchable.includes(token)) {
      score += 10;
    }
  }

  // Slight tie-breaker preference for Indian agricultural regions when no country is specified
  if (qualifierTokens.length === 0 && candidate.country_code === 'IN') {
    score += 2;
  }

  return score;
};

/**
 * Resolves a human-entered farm location string (e.g. "Jalandhar, Punjab")
 * into latitude/longitude coordinates via the Open-Meteo Geocoding API.
 */
export const geocodeLocation = async (
  rawLocation: string,
  fetchImpl: typeof fetch = fetch
): Promise<GeocodedLocation> => {
  const trimmed = rawLocation.trim();
  if (!trimmed || trimmed.length < 2) {
    throw new LocationNotFoundError(rawLocation);
  }

  const parts = trimmed
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  // Attempt 1: Search full query directly
  let candidates = await fetchGeocodingCandidates(trimmed, fetchImpl);
  let qualifierTokens: string[] = [];

  // Attempt 2: If comma-separated (e.g., "Jalandhar, Punjab" or "Nurpur Bedi, Jalandhar, Punjab"),
  // Open-Meteo works best searching the locality/city name and ranking with regional qualifiers.
  if (candidates.length === 0 && parts.length > 1) {
    for (let i = 0; i < parts.length; i++) {
      const candidateTerm = parts[i];
      if (candidateTerm.length < 2) continue;
      const found = await fetchGeocodingCandidates(candidateTerm, fetchImpl);
      if (found.length > 0) {
        candidates = found;
        qualifierTokens = parts
          .filter((_, idx) => idx !== i)
          .map((t) => t.toLowerCase());
        break;
      }
    }
  }

  if (candidates.length === 0) {
    throw new LocationNotFoundError(trimmed);
  }

  // Filter/rank candidates against any state/country qualifiers provided by the user
  let best = candidates[0];
  if (qualifierTokens.length > 0) {
    const ranked = [...candidates].sort(
      (a, b) => scoreCandidate(b, qualifierTokens) - scoreCandidate(a, qualifierTokens)
    );
    const bestScore = scoreCandidate(ranked[0], qualifierTokens);
    // If user explicitly provided a qualifier (e.g., "Jalandhar, InvalidStateXYZ") that matches nothing,
    // verify whether at least one candidate matches the qualifier when multiple tokens exist.
    if (bestScore > 0) {
      best = ranked[0];
    } else {
      // Check if qualifier is completely unrelated to all candidates
      const hasAnyReasonableMatch = ranked.some((c) => {
        const nameLower = c.name.toLowerCase();
        return nameLower === parts[0].toLowerCase();
      });
      if (!hasAnyReasonableMatch) {
        throw new LocationNotFoundError(trimmed);
      }
      best = ranked[0];
    }
  } else {
    const ranked = [...candidates].sort(
      (a, b) => scoreCandidate(b, []) - scoreCandidate(a, [])
    );
    best = ranked[0];
  }

  const displayParts = [best.name, best.admin1, best.country].filter(Boolean);

  return {
    query: trimmed,
    name: best.name,
    admin1: best.admin1,
    country: best.country,
    latitude: best.latitude,
    longitude: best.longitude,
    timezone: best.timezone,
    displayName: displayParts.join(', '),
  };
};
