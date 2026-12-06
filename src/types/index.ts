export type LanguageCode =
  | 'en'
  | 'hi'
  | 'pa'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'or';

export interface Language {
  code: LanguageCode;
  label: string;
  nativeName: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: 'farmer' | 'expert' | 'admin';
  farmLocation: {
    village: string;
    district: string;
    state: string;
  };
  preferredLanguage: LanguageCode;
  avatar?: string;
  kisanId?: string;
}

export type HealthStatus = 'Healthy' | 'Monitor' | 'Action Needed' | 'Critical';

export interface Crop {
  id: string;
  name: string;
  variety: string;
  areaAcres: number;
  plantingDate: string;
  growthStage: 'Germination' | 'Vegetative' | 'Flowering' | 'Grain Filling' | 'Maturity' | 'Harvesting';
  health: HealthStatus;
  lastDiagnosis?: string;
  targetHarvestDate: string;
  notes?: string;
}

export interface FarmPlot {
  id: string;
  name: string;
  location: string;
  areaAcres: number;
  soilType: 'Loamy' | 'Clay Loam' | 'Sandy Loam' | 'Alluvial' | 'Black Soil';
  irrigationType: 'Tube Well' | 'Drip Irrigation' | 'Canal Irrigation' | 'Sprinkler';
  activeCrops: string[];
}

export interface WeatherCondition {
  temperatureC: number;
  feelsLikeC: number;
  condition: string;
  humidityPercent: number;
  windSpeedKmh: number;
  windDirection: string;
  rainProbabilityPercent: number;
  uvIndex: number;
  pressureHpa: number;
  deltaT: number;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  observedAt?: string;
  timezone?: string;
  dataSource?: string;
  isCurrentLocation?: boolean;
  forecast: {
    day: string;
    date: string;
    tempMax: number;
    tempMin: number;
    condition: string;
    rainProb: number;
    humidity: number;
  }[];
}

export interface AgriculturalRiskIndicators {
  fungalDiseaseRisk: 'LOW' | 'MODERATE' | 'HIGH';
  fungalRiskReason: string;
  heatStressRisk: 'LOW' | 'MODERATE' | 'HIGH';
  heatStressReason: string;
  rainRisk: 'LOW' | 'MODERATE' | 'HIGH';
  rainRiskReason: string;
  humidityRisk: 'NORMAL' | 'HIGH' | 'EXCESSIVE';
  spraySuitability: 'OPTIMAL' | 'REVIEW CONDITIONS' | 'DO NOT SPRAY';
  spraySuitabilityReason: string;
}

export interface RAGSource {
  id: string;
  title: string;
  organization: string; // e.g. "Indian Council of Agricultural Research (ICAR)" | "Punjab Agricultural University (PAU)"
  documentType: string;
  cropRelevant: string;
  publishedDate: string;
  verified: boolean;
  citationSnippet: string;
  officialRefId: string;
}

export interface DiagnosisResult {
  id: string;
  timestamp: string;
  isPlantImage?: boolean;
  crop: string;
  detectedCondition: string;
  confidencePercent: number;
  severity: 'Healthy' | 'Mild' | 'Moderate' | 'Severe';
  imageUrl: string;
  briefIntroduction: string;
  estimatedYieldImpact?: string;
  bestTimeToAct?: string;
  possibleSymptoms: string[];
  protectionGuide: string[];
  recommendedNextSteps: {
    category: 'Cultural' | 'Biological' | 'Chemical (Safety First)' | 'Monitoring';
    instruction: string;
  }[];
  preventionTips: string[];
  sources: RAGSource[];
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
  language?: LanguageCode;
  imageUrl?: string;
  isVoice?: boolean;
  confidencePercent?: number;
  detectedIntent?: string;
  cropContext?: string;
  locationContext?: string;
  sources?: RAGSource[];
  possibleCauses?: string[];
  recommendedSteps?: string[];
  safetyNotice?: string;
  needsExpertEscalation?: boolean;
}

export interface GeocodedLocation {
  query: string;
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  displayName: string;
}

export interface HourlyForecastPoint {
  time: string;
  temperatureC: number;
  humidityPercent: number;
  precipitationProbabilityPercent: number;
  precipitationMm: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  windDirectionDeg: number;
}

export interface LiveSprayWeather {
  location: GeocodedLocation;
  temperatureC: number;
  feelsLikeC: number;
  condition: string;
  humidityPercent: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  windDirectionDeg: number;
  windDirection: string;
  currentPrecipitationMm: number;
  rainProbabilityNext6hPercent: number;
  rainAmountNext6hMm: number;
  maxWindNext6hKmh: number;
  pressureHpa: number;
  deltaT: number;
  hourlyNext12h: HourlyForecastPoint[];
  observedAt: string;
  timezone: string;
  dataSource: string;
  isDemoData: boolean;
}

export interface SprayAdvisoryRequest {
  crop: string;
  location: string;
  chemicalName?: string;
  targetPest?: string;
}

export type SprayEvaluationStatus =
  | 'SUITABLE'
  | 'UNSUITABLE'
  | 'REVIEW REQUIRED'
  | 'INSUFFICIENT DATA';

export type SprayFactorAssessmentStatus =
  | 'suitable'
  | 'review'
  | 'unsuitable'
  | 'insufficient';

export interface SprayEvaluationFactor {
  factor: string;
  currentValue: string;
  safeThreshold: string;
  status: SprayFactorAssessmentStatus;
  isSafe: boolean;
  explanation: string;
  sourceReference?: string;
}

export interface SprayEvaluation {
  status: SprayEvaluationStatus;
  outcomeLabel: string;
  title: string;
  summary: string;
  reasons: string[];
  weatherFactors: SprayEvaluationFactor[];
  recommendations: string[];
  guidanceSource: string;
  weatherTimestamp: string;
  dataSource: string;
  isDemoData: boolean;
  legalDisclaimer: string;
}

export interface ExpertTicket {
  id: string;
  farmerName: string;
  farmerPhone: string;
  location: string;
  crop: string;
  problemSubject: string;
  description: string;
  imageUrl?: string;
  preferredLanguage: string;
  urgency: 'Standard' | 'Urgent' | 'Emergency';
  status: 'Pending' | 'Assigned' | 'In Review' | 'Resolved';
  createdAt: string;
  assignedExpert?: {
    name: string;
    designation: string;
    institution: string;
  };
  expertResponse?: string;
}

export interface AdvisoryHistoryItem {
  id: string;
  date: string;
  type: 'Diagnosis' | 'Weather' | 'AI Chat' | 'Spray' | 'Expert';
  title: string;
  summary: string;
  crop?: string;
  statusBadge?: string;
}
