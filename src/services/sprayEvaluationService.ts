import {
  LiveSprayWeather,
  SprayAdvisoryRequest,
  SprayEvaluation,
  SprayEvaluationFactor,
  SprayEvaluationStatus,
  SprayFactorAssessmentStatus,
} from '../types';
import { geocodeLocation } from './geocodingService';
import { fetchLiveSprayWeather } from './weatherService';

export interface SprayInputValidationErrors {
  crop?: string;
  location?: string;
}

export class SprayInputValidationError extends Error {
  public readonly fieldErrors: SprayInputValidationErrors;

  constructor(fieldErrors: SprayInputValidationErrors) {
    const messages = Object.values(fieldErrors).filter(Boolean).join(' ');
    super(messages || 'Please fill in all required fields before evaluating spray conditions.');
    this.name = 'SprayInputValidationError';
    this.fieldErrors = fieldErrors;
  }
}

export interface VerifiedSprayGuidanceProfile {
  id: string;
  productName: string;
  aliases: string[];
  category: 'Fungicide' | 'Insecticide' | 'Botanical / Bio-Insecticide';
  approvedCrops: {
    displayName: string;
    keywords: string[];
  }[];
  /** Maximum sustained wind speed (km/h) per PAU / CIB&RC drift-minimization protocol */
  windMaxKmh: number;
  /** Sustained wind threshold (km/h) where drift review/coarse nozzles are advised */
  windReviewKmh: number;
  /** Minimum calm wind threshold (km/h) below which thermal inversion drift risk requires review */
  windMinInversionKmh: number;
  /** Maximum wind gust speed (km/h) before spraying becomes unsuitable */
  windGustMaxKmh: number;
  /** Documented rain-fast period in hours from product label / PAU / ICAR guidance */
  rainFastHours: number;
  /** Precipitation probability (%) within rain-fast window triggering Review Required */
  rainProbReviewPercent: number;
  /** Precipitation probability (%) within rain-fast window triggering Unsuitable */
  rainProbUnsuitablePercent: number;
  /** Minimum ambient temperature (°C) for effective absorption without crop stress */
  tempMinC: number;
  /** Upper ideal temperature (°C); above this requires review */
  tempReviewMaxC: number;
  /** Maximum safe ambient temperature (°C) above which phytotoxicity/volatilization risk is unsuitable */
  tempMaxC: number;
  /** Minimum relative humidity (%) to limit rapid droplet evaporation */
  rhMinPercent: number;
  /** Maximum relative humidity (%) above which leaf wetness/run-off warrants review */
  rhReviewMaxPercent: number;
  /** Upper Delta T (°C) threshold for droplet evaporation review */
  deltaTReviewMaxC: number;
  /** Upper Delta T (°C) threshold above which droplet evaporation risk is unsuitable */
  deltaTUnsuitableMaxC: number;
  /** Crop- and product-specific label restrictions (strictly NO dosage recommendations) */
  restrictions: string[];
  /** Authoritative institutional guidance reference */
  sourceCitation: string;
}

/**
 * Verified crop- and product-specific spray guidance registry aligned with
 * Punjab Agricultural University (PAU) Package of Practices, CIB&RC registered
 * product labels, and ICAR-IARI foliar application protocols.
 *
 * NOTE: No universal chemical thresholds are invented, and no pesticide dosages
 * are ever recommended. Missing or unverified crop/product combinations return
 * "Insufficient data."
 */
export const VERIFIED_SPRAY_PROFILES: VerifiedSprayGuidanceProfile[] = [
  {
    id: 'propiconazole-25-ec',
    productName: 'Propiconazole 25% EC',
    aliases: ['propiconazole', 'tilt', 'propiconazole 25', 'propiconazole 25% ec'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Wheat', keywords: ['wheat', 'hd-2967', 'pbw', 'wh-1105', 'gehun'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati', 'dhan', 'pr-126'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut', 'moongfali'] },
      { displayName: 'Soybean', keywords: ['soybean', 'soya'] },
      { displayName: 'Sugarcane', keywords: ['sugarcane', 'ganna'] },
      { displayName: 'Banana', keywords: ['banana', 'kela'] },
      { displayName: 'Tea', keywords: ['tea', 'chai'] },
    ],
    windMaxKmh: 15,
    windReviewKmh: 11,
    windMinInversionKmh: 2,
    windGustMaxKmh: 22,
    rainFastHours: 3,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 55,
    tempMinC: 10,
    tempReviewMaxC: 30,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Apply as foliar spray on dry foliage; avoid application during heavy morning dew or midday heat.',
      'Observe the mandatory Pre-Harvest Interval (PHI) and maximum spray count specified on the CIB&RC registered container label.',
      'Avoid drift near fish ponds, irrigation channels, and neighbouring non-target crops.',
    ],
    sourceCitation: 'PAU Package of Practices (Rabi/Kharif Crops) & CIB&RC Propiconazole 25% EC Label',
  },
  {
    id: 'tebuconazole-25-9-ec',
    productName: 'Tebuconazole 25.9% EC',
    aliases: ['tebuconazole', 'folicur', 'tebuconazole 25.9', 'tebuconazole 25.9% ec'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Wheat', keywords: ['wheat', 'hd-2967', 'pbw', 'gehun'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati', 'dhan'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut', 'moongfali'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Onion', keywords: ['onion', 'pyaz'] },
      { displayName: 'Soybean', keywords: ['soybean', 'soya'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
    ],
    windMaxKmh: 15,
    windReviewKmh: 11,
    windMinInversionKmh: 2,
    windGustMaxKmh: 22,
    rainFastHours: 3,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 55,
    tempMinC: 10,
    tempReviewMaxC: 30,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Avoid spraying when crop canopy is stressed by drought or high midday temperatures.',
      'Check CIB&RC label restrictions for waiting period (PHI) and aquatic safety buffers.',
    ],
    sourceCitation: 'PAU Package of Practices & CIB&RC Tebuconazole 25.9% EC Label',
  },
  {
    id: 'tricyclazole-75-wp',
    productName: 'Tricyclazole 75% WP',
    aliases: ['tricyclazole', 'beam', 'baan', 'tricyclazole 75', 'tricyclazole 75% wp'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati', 'dhan', 'pr-126', 'pusa'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 4,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 50,
    tempMinC: 15,
    tempReviewMaxC: 31,
    tempMaxC: 35,
    rhMinPercent: 45,
    rhReviewMaxPercent: 88,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Verify export-market MRL advisories (especially for Basmati rice) issued by PAU / APEDA before selecting Tricyclazole.',
      'Ensure even agitation of wettable powder suspension and confirm leaves are free of standing rainwater before spraying.',
    ],
    sourceCitation: 'PAU Package of Practices (Kharif Rice) & CIB&RC Tricyclazole 75% WP Label',
  },
  {
    id: 'azoxystrobin-difenoconazole-sc',
    productName: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC',
    aliases: ['azoxystrobin', 'difenoconazole', 'amistar top', 'azoxystrobin 18.2'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Wheat', keywords: ['wheat', 'hd-2967', 'pbw'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Maize', keywords: ['maize', 'corn', 'makka'] },
      { displayName: 'Onion', keywords: ['onion', 'pyaz'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Pomegranate', keywords: ['pomegranate', 'anar'] },
      { displayName: 'Cucumber / Gourd', keywords: ['cucumber', 'gourd', 'kheera', 'lauki', 'tinda', 'bitter gourd'] },
    ],
    windMaxKmh: 15,
    windReviewKmh: 11,
    windMinInversionKmh: 2,
    windGustMaxKmh: 22,
    rainFastHours: 2,
    rainProbReviewPercent: 35,
    rainProbUnsuitablePercent: 55,
    tempMinC: 12,
    tempReviewMaxC: 30,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Do not tank-mix with unverified adjuvants or organophosphate emulsifiable concentrates that may cause leaf phytotoxicity.',
      'Protect nearby water bodies; strobilurin fungicides are toxic to aquatic organisms per CIB&RC label precautions.',
    ],
    sourceCitation: 'ICAR-IARI & CIB&RC Registered Label (Azoxystrobin + Difenoconazole SC)',
  },
  {
    id: 'mancozeb-75-wp',
    productName: 'Mancozeb 75% WP',
    aliases: ['mancozeb', 'dithane m-45', 'indofil m-45', 'mancozeb 75', 'mancozeb 75% wp'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Wheat', keywords: ['wheat', 'hd-2967', 'pbw'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati'] },
      { displayName: 'Onion', keywords: ['onion', 'pyaz'] },
      { displayName: 'Garlic', keywords: ['garlic', 'lahsun'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Apple', keywords: ['apple', 'seb'] },
      { displayName: 'Banana', keywords: ['banana', 'kela'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut', 'moongfali'] },
      { displayName: 'Cabbage', keywords: ['cabbage', 'patta gobhi'] },
      { displayName: 'Cauliflower', keywords: ['cauliflower', 'phool gobhi', 'gobhi'] },
      { displayName: 'Cucumber / Gourd', keywords: ['cucumber', 'gourd', 'kheera', 'lauki', 'pumpkin', 'melon'] },
      { displayName: 'Watermelon', keywords: ['watermelon', 'tarbooz', 'muskmelon'] },
      { displayName: 'Papaya', keywords: ['papaya', 'papita'] },
      { displayName: 'Pomegranate', keywords: ['pomegranate', 'anar'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 6,
    rainProbReviewPercent: 25,
    rainProbUnsuitablePercent: 45,
    tempMinC: 10,
    tempReviewMaxC: 30,
    tempMaxC: 34,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Contact protective fungicide — requires a longer rain-free drying window (up to 6 hours) to prevent wash-off from foliage.',
      'Ensure uniform coverage of lower and upper leaf surfaces on dry foliage; observe mandatory CIB&RC Pre-Harvest Interval (PHI).',
      'Wear protective mask and gloves while handling wettable powder (WP) formulations.',
    ],
    sourceCitation: 'PAU Package of Practices (Vegetable & Field Crops) & CIB&RC Mancozeb 75% WP Label',
  },
  {
    id: 'metalaxyl-mancozeb-wp',
    productName: 'Metalaxyl 8% + Mancozeb 64% WP',
    aliases: ['metalaxyl', 'ridomil', 'ridomil gold', 'metalaxyl 8', 'metalaxyl mancozeb'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Onion', keywords: ['onion', 'pyaz'] },
      { displayName: 'Mustard', keywords: ['mustard', 'sarson', 'rapeseed'] },
      { displayName: 'Bajra / Pearl Millet', keywords: ['bajra', 'pearl millet', 'millet'] },
      { displayName: 'Cucumber / Gourd', keywords: ['cucumber', 'gourd', 'kheera', 'lauki'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 4,
    rainProbReviewPercent: 28,
    rainProbUnsuitablePercent: 50,
    tempMinC: 10,
    tempReviewMaxC: 30,
    tempMaxC: 34,
    rhMinPercent: 40,
    rhReviewMaxPercent: 86,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Systemic + contact oomycete fungicide — limit consecutive sprays to prevent late/downy mildew resistance as advised by ICAR-CPRI & PAU.',
      'Apply on dry foliage before heavy dew or rainfall; strictly observe container label PHI.',
    ],
    sourceCitation: 'ICAR-CPRI / PAU Vegetable Package of Practices & CIB&RC Metalaxyl + Mancozeb Label',
  },
  {
    id: 'copper-oxychloride-50-wp',
    productName: 'Copper Oxychloride 50% WP',
    aliases: ['copper oxychloride', 'blitox', 'copper 50 wp', 'coc 50', 'coc'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Citrus / Kinnow', keywords: ['citrus', 'kinnow', 'orange', 'lemon', 'lime', 'mosambi'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Banana', keywords: ['banana', 'kela'] },
      { displayName: 'Pomegranate', keywords: ['pomegranate', 'anar'] },
      { displayName: 'Onion', keywords: ['onion', 'pyaz'] },
      { displayName: 'Ginger', keywords: ['ginger', 'adrak'] },
      { displayName: 'Turmeric', keywords: ['turmeric', 'haldi'] },
      { displayName: 'Coffee', keywords: ['coffee'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 6,
    rainProbReviewPercent: 25,
    rainProbUnsuitablePercent: 45,
    tempMinC: 10,
    tempReviewMaxC: 29,
    tempMaxC: 33,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Avoid spraying copper formulations during hot midday temperatures (>33°C) or slow-drying wet conditions to prevent foliage scorching.',
      'Confirm compatibility before mixing; do not mix with strongly acidic foliar inputs.',
    ],
    sourceCitation: 'PAU Fruit & Vegetable Package of Practices & CIB&RC Copper Oxychloride 50% WP Label',
  },
  {
    id: 'carbendazim-50-wp',
    productName: 'Carbendazim 50% WP',
    aliases: ['carbendazim', 'bavistin', 'carbendazim 50', 'carbendazim 50% wp'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Wheat', keywords: ['wheat', 'gehun'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'dhan'] },
      { displayName: 'Barley', keywords: ['barley', 'jau'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Brinjal / Eggplant', keywords: ['brinjal', 'eggplant', 'baingan'] },
      { displayName: 'Pea', keywords: ['pea', 'peas', 'matar'] },
      { displayName: 'Chickpea / Gram', keywords: ['chickpea', 'gram', 'chana'] },
      { displayName: 'Pigeonpea / Arhar', keywords: ['pigeonpea', 'arhar', 'tur', 'red gram'] },
      { displayName: 'Moong / Green Gram', keywords: ['moong', 'mung', 'green gram'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut'] },
      { displayName: 'Apple', keywords: ['apple', 'seb'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes'] },
      { displayName: 'Banana', keywords: ['banana', 'kela'] },
      { displayName: 'Cotton', keywords: ['cotton', 'kapas'] },
      { displayName: 'Sugarcane', keywords: ['sugarcane', 'ganna'] },
      { displayName: 'Cucumber / Gourd', keywords: ['cucumber', 'gourd', 'kheera', 'lauki'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 4,
    rainProbReviewPercent: 28,
    rainProbUnsuitablePercent: 50,
    tempMinC: 10,
    tempReviewMaxC: 30,
    tempMaxC: 34,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Check latest state agriculture / APEDA MRL advisories (especially for export grapes, basmati, and horticulture produce) before use.',
      'Alternate with non-benzimidazole fungicides to delay fungal resistance and strictly follow container PHI.',
    ],
    sourceCitation: 'ICAR Package of Practices & CIB&RC Carbendazim 50% WP Label',
  },
  {
    id: 'sulphur-80-wdg',
    productName: 'Sulphur 80% WDG',
    aliases: ['sulphur', 'sulfur', 'sulfex', 'wettable sulphur', 'sulphur 80', 'sulphur 80% wdg'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Pea', keywords: ['pea', 'peas', 'matar'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Okra / Bhindi', keywords: ['okra', 'bhindi'] },
      { displayName: 'Mustard', keywords: ['mustard', 'sarson'] },
      { displayName: 'Chickpea / Gram', keywords: ['chickpea', 'gram', 'chana'] },
      { displayName: 'Moong / Green Gram', keywords: ['moong', 'mung', 'green gram'] },
      { displayName: 'Black Gram / Urad', keywords: ['urad', 'black gram'] },
      { displayName: 'Apple', keywords: ['apple', 'seb'] },
      { displayName: 'Citrus / Kinnow', keywords: ['citrus', 'kinnow', 'orange', 'lemon'] },
      { displayName: 'Wheat', keywords: ['wheat', 'gehun'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Cucumber / Gourd', keywords: ['cucumber', 'gourd', 'kheera', 'lauki'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 4,
    rainProbReviewPercent: 28,
    rainProbUnsuitablePercent: 50,
    tempMinC: 12,
    tempReviewMaxC: 28,
    tempMaxC: 32,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'HEAT SENSITIVE: Do not apply wettable sulphur when ambient temperature exceeds 32°C or within 2 weeks of oil sprays, as sulphur can scorch leaves and young fruits.',
      'Avoid spraying sulphur-sensitive cucurbit varieties under bright midday sun; verify CIB&RC label precautions.',
    ],
    sourceCitation: 'ICAR-IIHR / PAU Package of Practices & CIB&RC Sulphur 80% WDG Label',
  },
  {
    id: 'hexaconazole-5-ec',
    productName: 'Hexaconazole 5% EC',
    aliases: ['hexaconazole', 'contaf', 'hexaconazole 5', 'hexaconazole 5% ec'],
    category: 'Fungicide',
    approvedCrops: [
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati', 'dhan'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Apple', keywords: ['apple', 'seb'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut'] },
      { displayName: 'Soybean', keywords: ['soybean', 'soya'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Tea', keywords: ['tea', 'chai'] },
    ],
    windMaxKmh: 15,
    windReviewKmh: 11,
    windMinInversionKmh: 2,
    windGustMaxKmh: 22,
    rainFastHours: 3,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 55,
    tempMinC: 12,
    tempReviewMaxC: 30,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Apply on dry foliage avoiding active mango/fruit blossom peak pollinator hours; observe CIB&RC container PHI.',
      'Avoid drift onto aquatic bodies and non-target sensitive orchard canopies.',
    ],
    sourceCitation: 'ICAR-IIHR / PAU Orchard & Field Crop Guidelines & CIB&RC Hexaconazole 5% EC Label',
  },
  {
    id: 'imidacloprid-17-8-sl',
    productName: 'Imidacloprid 17.8% SL',
    aliases: ['imidacloprid', 'confidor', 'imidacloprid 17.8', 'imidacloprid 17.8% sl'],
    category: 'Insecticide',
    approvedCrops: [
      { displayName: 'Cotton', keywords: ['cotton', 'kapas', 'bt cotton', 'narma'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati'] },
      { displayName: 'Sugarcane', keywords: ['sugarcane', 'ganna'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Okra / Bhindi', keywords: ['okra', 'bhindi'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Brinjal / Eggplant', keywords: ['brinjal', 'eggplant', 'baingan'] },
      { displayName: 'Citrus / Kinnow', keywords: ['citrus', 'kinnow', 'orange', 'lemon'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut'] },
      { displayName: 'Sunflower', keywords: ['sunflower', 'surajmukhi'] },
      { displayName: 'Watermelon', keywords: ['watermelon', 'tarbooz'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 3,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 55,
    tempMinC: 15,
    tempReviewMaxC: 31,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'HIGHLY TOXIC TO HONEYBEES: Do not spray during crop flowering or active pollinator foraging hours (apply only in late evening if permitted by CIB&RC label).',
      'Verify economic threshold level (ETL) scouting per PAU / ICAR guidelines before any insecticide application.',
    ],
    sourceCitation: 'PAU Cotton/Kharif Package of Practices & CIB&RC Imidacloprid 17.8% SL Label',
  },
  {
    id: 'chlorantraniliprole-18-5-sc',
    productName: 'Chlorantraniliprole 18.5% SC',
    aliases: ['chlorantraniliprole', 'coragen', 'chlorantraniliprole 18.5', 'coragen 18.5'],
    category: 'Insecticide',
    approvedCrops: [
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati'] },
      { displayName: 'Sugarcane', keywords: ['sugarcane', 'ganna'] },
      { displayName: 'Cotton', keywords: ['cotton', 'kapas', 'narma'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Soybean', keywords: ['soybean', 'soya'] },
      { displayName: 'Cabbage', keywords: ['cabbage', 'patta gobhi'] },
      { displayName: 'Cauliflower', keywords: ['cauliflower', 'phool gobhi', 'gobhi'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Brinjal / Eggplant', keywords: ['brinjal', 'eggplant', 'baingan'] },
      { displayName: 'Okra / Bhindi', keywords: ['okra', 'bhindi'] },
      { displayName: 'Pigeonpea / Arhar', keywords: ['pigeonpea', 'arhar', 'tur'] },
      { displayName: 'Chickpea / Gram', keywords: ['chickpea', 'gram', 'chana'] },
      { displayName: 'Maize', keywords: ['maize', 'corn', 'makka'] },
      { displayName: 'Black Gram / Urad', keywords: ['urad', 'black gram'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut'] },
    ],
    windMaxKmh: 15,
    windReviewKmh: 11,
    windMinInversionKmh: 2,
    windGustMaxKmh: 22,
    rainFastHours: 2,
    rainProbReviewPercent: 35,
    rainProbUnsuitablePercent: 55,
    tempMinC: 14,
    tempReviewMaxC: 31,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Rotate with insecticides of different IRAC modes of action to prevent pest resistance as advised by PAU / ICAR IPM guidelines.',
      'Follow CIB&RC registered waiting period (PHI) and avoid spray drift into water channels.',
    ],
    sourceCitation: 'PAU Package of Practices & CIB&RC Chlorantraniliprole 18.5% SC Label',
  },
  {
    id: 'thiamethoxam-25-wg',
    productName: 'Thiamethoxam 25% WG',
    aliases: ['thiamethoxam', 'actara', 'thiamethoxam 25', 'thiamethoxam 25% wg'],
    category: 'Insecticide',
    approvedCrops: [
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati'] },
      { displayName: 'Cotton', keywords: ['cotton', 'kapas', 'narma'] },
      { displayName: 'Okra / Bhindi', keywords: ['okra', 'bhindi'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Wheat', keywords: ['wheat', 'gehun'] },
      { displayName: 'Mustard', keywords: ['mustard', 'sarson'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Brinjal / Eggplant', keywords: ['brinjal', 'eggplant', 'baingan'] },
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Citrus / Kinnow', keywords: ['citrus', 'kinnow', 'orange', 'lemon'] },
      { displayName: 'Tea', keywords: ['tea', 'chai'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 3,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 55,
    tempMinC: 12,
    tempReviewMaxC: 31,
    tempMaxC: 35,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'TOXIC TO BEES: Avoid spraying during mustard/vegetable/orchard bloom or peak daytime bee activity; prefer late afternoon only if ETL is crossed.',
      'Observe CIB&RC registered Pre-Harvest Interval (PHI) and avoid drift near water sources.',
    ],
    sourceCitation: 'PAU Rabi/Kharif Package of Practices & CIB&RC Thiamethoxam 25% WG Label',
  },
  {
    id: 'emamectin-benzoate-5-sg',
    productName: 'Emamectin Benzoate 5% SG',
    aliases: ['emamectin', 'emamectin benzoate', 'proclaim', 'emamectin 5', 'emamectin 5% sg'],
    category: 'Insecticide',
    approvedCrops: [
      { displayName: 'Cotton', keywords: ['cotton', 'kapas'] },
      { displayName: 'Okra / Bhindi', keywords: ['okra', 'bhindi'] },
      { displayName: 'Cabbage', keywords: ['cabbage', 'patta gobhi'] },
      { displayName: 'Cauliflower', keywords: ['cauliflower', 'phool gobhi', 'gobhi'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Brinjal / Eggplant', keywords: ['brinjal', 'eggplant', 'baingan'] },
      { displayName: 'Chickpea / Gram', keywords: ['chickpea', 'gram', 'chana'] },
      { displayName: 'Pigeonpea / Arhar', keywords: ['pigeonpea', 'arhar', 'tur'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Grapes', keywords: ['grape', 'grapes', 'angoor'] },
      { displayName: 'Maize', keywords: ['maize', 'corn', 'makka'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 3,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 50,
    tempMinC: 14,
    tempReviewMaxC: 30,
    tempMaxC: 34,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Apply during cool evening hours for best efficacy against nocturnal lepidopteran larvae (pod borer, fruit borer, fall armyworm) and to protect honeybees.',
      'Strictly observe CIB&RC Pre-Harvest Interval (PHI) on fresh-market vegetables.',
    ],
    sourceCitation: 'ICAR-IIMR / PAU Vegetable IPM Package & CIB&RC Emamectin Benzoate 5% SG Label',
  },
  {
    id: 'azadirachtin-neem-oil',
    productName: 'Azadirachtin (Neem Oil) 1500 ppm',
    aliases: ['azadirachtin', 'neem oil', 'neem', 'nimbecidine', 'azadirachtin 1500', 'azadirachtin 3000'],
    category: 'Botanical / Bio-Insecticide',
    approvedCrops: [
      { displayName: 'Wheat', keywords: ['wheat', 'hd-2967', 'pbw'] },
      { displayName: 'Rice / Paddy', keywords: ['rice', 'paddy', 'basmati'] },
      { displayName: 'Cotton', keywords: ['cotton', 'kapas', 'narma'] },
      { displayName: 'Tomato', keywords: ['tomato', 'tamatar'] },
      { displayName: 'Potato', keywords: ['potato', 'aloo'] },
      { displayName: 'Chilli', keywords: ['chilli', 'chili', 'mirch'] },
      { displayName: 'Okra / Bhindi', keywords: ['okra', 'bhindi'] },
      { displayName: 'Brinjal / Eggplant', keywords: ['brinjal', 'eggplant', 'baingan'] },
      { displayName: 'Mustard', keywords: ['mustard', 'sarson'] },
      { displayName: 'Soybean', keywords: ['soybean', 'soya'] },
      { displayName: 'Groundnut', keywords: ['groundnut', 'peanut'] },
      { displayName: 'Chickpea / Gram', keywords: ['chickpea', 'gram', 'chana'] },
      { displayName: 'Pigeonpea / Arhar', keywords: ['pigeonpea', 'arhar', 'tur'] },
      { displayName: 'Cabbage', keywords: ['cabbage', 'patta gobhi'] },
      { displayName: 'Cauliflower', keywords: ['cauliflower', 'phool gobhi', 'gobhi'] },
      { displayName: 'Onion', keywords: ['onion', 'pyaz'] },
      { displayName: 'Mango', keywords: ['mango', 'aam'] },
      { displayName: 'Citrus / Kinnow', keywords: ['citrus', 'kinnow', 'orange', 'lemon'] },
      { displayName: 'Banana', keywords: ['banana', 'kela'] },
      { displayName: 'Papaya', keywords: ['papaya', 'papita'] },
      { displayName: 'Cucumber / Gourd', keywords: ['cucumber', 'gourd', 'kheera', 'lauki'] },
      { displayName: 'Pea', keywords: ['pea', 'peas', 'matar'] },
    ],
    windMaxKmh: 14,
    windReviewKmh: 10,
    windMinInversionKmh: 2,
    windGustMaxKmh: 20,
    rainFastHours: 4,
    rainProbReviewPercent: 30,
    rainProbUnsuitablePercent: 50,
    tempMinC: 12,
    tempReviewMaxC: 29,
    tempMaxC: 33,
    rhMinPercent: 40,
    rhReviewMaxPercent: 85,
    deltaTReviewMaxC: 8,
    deltaTUnsuitableMaxC: 10,
    restrictions: [
      'Apply strictly during cool morning or late afternoon hours; neem oil degrades rapidly under strong UV sunlight and can cause leaf burn above 33°C.',
      'Ensure thorough emulsification and avoid spraying directly onto open blossoms during peak bee visits.',
    ],
    sourceCitation: 'ICAR-NCIPM IPM Guidelines & CIB&RC Azadirachtin Label Guidance',
  },
];

export interface CropSprayDefault {
  displayName: string;
  keywords: string[];
  defaultChemical: string;
  defaultPest: string;
}

export const CROP_DEFAULT_SPRAY_MAP: CropSprayDefault[] = [
  {
    displayName: 'Wheat (HD-2967)',
    keywords: ['wheat', 'hd-2967', 'pbw', 'wh-1105', 'gehun'],
    defaultChemical: 'Propiconazole 25% EC',
    defaultPest: 'Yellow Stripe Rust / Fungal Prevention',
  },
  {
    displayName: 'Rice / Paddy (PR-126)',
    keywords: ['rice', 'paddy', 'basmati', 'dhan', 'pr-126', 'pusa'],
    defaultChemical: 'Tricyclazole 75% WP',
    defaultPest: 'Rice Blast / Leaf Spot Prevention',
  },
  {
    displayName: 'Tomato',
    keywords: ['tomato', 'tamatar'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Early & Late Blight Prevention',
  },
  {
    displayName: 'Potato',
    keywords: ['potato', 'aloo'],
    defaultChemical: 'Metalaxyl 8% + Mancozeb 64% WP',
    defaultPest: 'Late Blight / Fungal Control',
  },
  {
    displayName: 'Onion',
    keywords: ['onion', 'pyaz'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Purple Blotch / Stemphylium Blight',
  },
  {
    displayName: 'Chilli',
    keywords: ['chilli', 'chili', 'mirch'],
    defaultChemical: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC',
    defaultPest: 'Anthracnose / Fruit Rot & Dieback',
  },
  {
    displayName: 'Cotton (Bt Cotton)',
    keywords: ['cotton', 'kapas', 'narma'],
    defaultChemical: 'Imidacloprid 17.8% SL',
    defaultPest: 'Whitefly & Jassid Management',
  },
  {
    displayName: 'Sugarcane',
    keywords: ['sugarcane', 'ganna'],
    defaultChemical: 'Chlorantraniliprole 18.5% SC',
    defaultPest: 'Early Shoot Borer & Top Borer',
  },
  {
    displayName: 'Maize / Corn',
    keywords: ['maize', 'corn', 'makka'],
    defaultChemical: 'Emamectin Benzoate 5% SG',
    defaultPest: 'Fall Armyworm Management',
  },
  {
    displayName: 'Mustard',
    keywords: ['mustard', 'sarson', 'rapeseed'],
    defaultChemical: 'Thiamethoxam 25% WG',
    defaultPest: 'Mustard Aphid (Chepa)',
  },
  {
    displayName: 'Soybean',
    keywords: ['soybean', 'soya'],
    defaultChemical: 'Chlorantraniliprole 18.5% SC',
    defaultPest: 'Girdle Beetle & Semilooper',
  },
  {
    displayName: 'Groundnut',
    keywords: ['groundnut', 'peanut', 'moongfali'],
    defaultChemical: 'Tebuconazole 25.9% EC',
    defaultPest: 'Tikka Leaf Spot & Rust',
  },
  {
    displayName: 'Chickpea / Gram',
    keywords: ['chickpea', 'gram', 'chana'],
    defaultChemical: 'Emamectin Benzoate 5% SG',
    defaultPest: 'Gram Pod Borer (Helicoverpa)',
  },
  {
    displayName: 'Pigeonpea / Arhar',
    keywords: ['pigeonpea', 'arhar', 'tur', 'red gram'],
    defaultChemical: 'Chlorantraniliprole 18.5% SC',
    defaultPest: 'Pod Borer Complex',
  },
  {
    displayName: 'Moong / Green Gram',
    keywords: ['moong', 'mung', 'green gram'],
    defaultChemical: 'Sulphur 80% WDG',
    defaultPest: 'Powdery Mildew Prevention',
  },
  {
    displayName: 'Black Gram / Urad',
    keywords: ['urad', 'black gram'],
    defaultChemical: 'Sulphur 80% WDG',
    defaultPest: 'Powdery Mildew Prevention',
  },
  {
    displayName: 'Brinjal / Eggplant',
    keywords: ['brinjal', 'eggplant', 'baingan'],
    defaultChemical: 'Emamectin Benzoate 5% SG',
    defaultPest: 'Shoot & Fruit Borer',
  },
  {
    displayName: 'Okra / Bhindi',
    keywords: ['okra', 'bhindi'],
    defaultChemical: 'Imidacloprid 17.8% SL',
    defaultPest: 'Jassid & Whitefly Control',
  },
  {
    displayName: 'Cabbage',
    keywords: ['cabbage', 'patta gobhi'],
    defaultChemical: 'Chlorantraniliprole 18.5% SC',
    defaultPest: 'Diamondback Moth',
  },
  {
    displayName: 'Cauliflower',
    keywords: ['cauliflower', 'phool gobhi', 'gobhi'],
    defaultChemical: 'Chlorantraniliprole 18.5% SC',
    defaultPest: 'Diamondback Moth & Head Borer',
  },
  {
    displayName: 'Pea',
    keywords: ['pea', 'peas', 'matar'],
    defaultChemical: 'Sulphur 80% WDG',
    defaultPest: 'Powdery Mildew',
  },
  {
    displayName: 'Cucumber / Gourd',
    keywords: ['cucumber', 'gourd', 'kheera', 'lauki', 'pumpkin', 'tinda'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Downy Mildew Prevention',
  },
  {
    displayName: 'Watermelon',
    keywords: ['watermelon', 'tarbooz', 'muskmelon'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Downy Mildew & Anthracnose',
  },
  {
    displayName: 'Garlic',
    keywords: ['garlic', 'lahsun'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Purple Blotch / Stemphylium Blight',
  },
  {
    displayName: 'Ginger',
    keywords: ['ginger', 'adrak'],
    defaultChemical: 'Copper Oxychloride 50% WP',
    defaultPest: 'Soft Rot & Leaf Spot',
  },
  {
    displayName: 'Turmeric',
    keywords: ['turmeric', 'haldi'],
    defaultChemical: 'Copper Oxychloride 50% WP',
    defaultPest: 'Leaf Blotch & Leaf Spot',
  },
  {
    displayName: 'Mango',
    keywords: ['mango', 'aam'],
    defaultChemical: 'Hexaconazole 5% EC',
    defaultPest: 'Powdery Mildew Prevention',
  },
  {
    displayName: 'Banana',
    keywords: ['banana', 'kela'],
    defaultChemical: 'Propiconazole 25% EC',
    defaultPest: 'Sigatoka Leaf Spot',
  },
  {
    displayName: 'Grapes',
    keywords: ['grape', 'grapes', 'angoor'],
    defaultChemical: 'Sulphur 80% WDG',
    defaultPest: 'Powdery Mildew Control',
  },
  {
    displayName: 'Citrus / Kinnow',
    keywords: ['citrus', 'kinnow', 'orange', 'lemon', 'lime', 'mosambi'],
    defaultChemical: 'Copper Oxychloride 50% WP',
    defaultPest: 'Citrus Canker Prevention',
  },
  {
    displayName: 'Apple',
    keywords: ['apple', 'seb'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Apple Scab Prevention',
  },
  {
    displayName: 'Pomegranate',
    keywords: ['pomegranate', 'anar'],
    defaultChemical: 'Copper Oxychloride 50% WP',
    defaultPest: 'Bacterial & Fungal Blight',
  },
  {
    displayName: 'Papaya',
    keywords: ['papaya', 'papita'],
    defaultChemical: 'Mancozeb 75% WP',
    defaultPest: 'Fungal Leaf Spot / Anthracnose',
  },
  {
    displayName: 'Barley',
    keywords: ['barley', 'jau'],
    defaultChemical: 'Carbendazim 50% WP',
    defaultPest: 'Leaf Blight & Smut Prevention',
  },
  {
    displayName: 'Bajra / Pearl Millet',
    keywords: ['bajra', 'pearl millet', 'millet'],
    defaultChemical: 'Metalaxyl 8% + Mancozeb 64% WP',
    defaultPest: 'Downy Mildew Prevention',
  },
  {
    displayName: 'Sunflower',
    keywords: ['sunflower', 'surajmukhi'],
    defaultChemical: 'Imidacloprid 17.8% SL',
    defaultPest: 'Sucking Pests / Jassid',
  },
];

export const findCropSprayDefault = (cropInput: string): CropSprayDefault | null => {
  const clean = cropInput.trim().toLowerCase();
  if (clean.length < 2) return null;
  return (
    CROP_DEFAULT_SPRAY_MAP.find((entry) =>
      entry.keywords.some((kw) => clean === kw || clean.includes(kw))
    ) || null
  );
};

export const VERIFIED_PRODUCT_SUGGESTIONS: string[] = VERIFIED_SPRAY_PROFILES.map(
  (p) => p.productName
);

export const VERIFIED_CROP_SUGGESTIONS: string[] = CROP_DEFAULT_SPRAY_MAP.map(
  (c) => c.displayName
);

const sanitizeProductInput = (raw?: string): string => {
  if (!raw) return '';
  return raw.replace(/\(optional\)/gi, '').trim();
};

export const validateSprayInputs = (req: SprayAdvisoryRequest): SprayInputValidationErrors => {
  const errors: SprayInputValidationErrors = {};
  if (!req.crop || req.crop.trim().length < 2) {
    errors.crop = 'Target Crop is required (e.g., "Wheat (HD-2967)", "Tomato", "Potato").';
  }
  if (!req.location || req.location.trim().length < 2) {
    errors.location = 'Farm Location is required (e.g., "Jalandhar, Punjab").';
  }
  return errors;
};

const matchVerifiedProfile = (
  cropInput: string,
  productInput: string
): {
  profile: VerifiedSprayGuidanceProfile | null;
  cropMatched: boolean;
  matchedCropName?: string;
} => {
  const cleanProduct = sanitizeProductInput(productInput).toLowerCase();
  const cleanCrop = cropInput.trim().toLowerCase();

  if (!cleanProduct) {
    return { profile: null, cropMatched: false };
  }

  const profile =
    VERIFIED_SPRAY_PROFILES.find(
      (p) =>
        p.productName.toLowerCase() === cleanProduct ||
        p.aliases.some((alias) => cleanProduct.includes(alias) || alias.includes(cleanProduct))
    ) || null;

  if (!profile) {
    return { profile: null, cropMatched: false };
  }

  const matchedCrop = profile.approvedCrops.find((c) =>
    c.keywords.some((kw) => cleanCrop.includes(kw))
  );

  return {
    profile,
    cropMatched: Boolean(matchedCrop),
    matchedCropName: matchedCrop?.displayName,
  };
};

const OUTCOME_LABELS: Record<SprayEvaluationStatus, string> = {
  SUITABLE: 'Conditions may be suitable.',
  UNSUITABLE: 'Conditions are unsuitable.',
  'REVIEW REQUIRED': 'Review required.',
  'INSUFFICIENT DATA': 'Insufficient data.',
};

const LEGAL_DISCLAIMER =
  'Agricultural Safety Notice: Weather-aware spray guidance is decision-support information only and does not recommend pesticide dosages. Always verify the CIB&RC registered product label, PAU/ICAR Package of Practices, Pre-Harvest Interval (PHI), and local Krishi Vigyan Kendra (KVK) guidance before applying any crop protection product.';

/**
 * Evaluates live weather conditions against verified crop- and product-specific
 * PAU / CIB&RC / ICAR spray application guidance.
 *
 * - Never invents universal chemical application thresholds.
 * - Returns "Insufficient data." when product details or verified crop/product thresholds are unavailable.
 * - Never recommends pesticide dosage.
 */
export const evaluateSprayConditions = (
  req: SprayAdvisoryRequest,
  weather: LiveSprayWeather
): SprayEvaluation => {
  const cleanProduct = sanitizeProductInput(req.chemicalName);
  const cleanCrop = req.crop.trim();
  const cleanTarget = req.targetPest?.trim() || 'Not specified';

  const { profile, cropMatched, matchedCropName } = matchVerifiedProfile(cleanCrop, cleanProduct);

  // Case A: Missing product information OR unavailable verified thresholds for the entered crop/product
  if (!cleanProduct || !profile || !cropMatched) {
    const missingReason = !cleanProduct
      ? 'Chemical / Product information was not provided. Verified spray thresholds (rain-fast period, drift ceiling, temperature limits, and pollinator/PHI restrictions) are product-specific and cannot be assumed universally.'
      : !profile
      ? `Verified PAU / CIB&RC spray threshold guidance for "${cleanProduct}" is not available in the platform registry. Universal chemical thresholds are intentionally not assumed.`
      : `Verified PAU / CIB&RC spray threshold guidance for "${profile.productName}" on "${cleanCrop}" is unavailable. Approved reference crops in this registry for ${profile.productName} are: ${profile.approvedCrops.map((c) => c.displayName).join(', ')}.`;

    const reasons: string[] = [missingReason];

    // Add factual weather observations without inventing chemical thresholds
    if (weather.currentPrecipitationMm > 0 || weather.rainAmountNext6hMm > 0) {
      reasons.push(
        `Observed live weather indicates precipitation (${weather.currentPrecipitationMm} mm currently; ${weather.rainProbabilityNext6hPercent}% max probability / ${weather.rainAmountNext6hMm} mm forecast over next 6h).`
      );
    }
    if (weather.windSpeedKmh >= 15 || weather.windGustsKmh >= 22) {
      reasons.push(
        `Elevated field winds observed (${weather.windSpeedKmh} km/h sustained, gusts ${weather.windGustsKmh} km/h from ${weather.windDirection}) — review label drift restrictions carefully.`
      );
    }

    const weatherFactors: SprayEvaluationFactor[] = [
      {
        factor: 'Wind Speed & Drift Risk',
        currentValue: `${weather.windSpeedKmh} km/h (gusts ${weather.windGustsKmh} km/h)`,
        safeThreshold: 'Product label required',
        status: 'insufficient',
        isSafe: false,
        explanation:
          'Live wind velocity measured, but drift ceiling depends on the specific registered product label, formulation type, and nozzle specification.',
      },
      {
        factor: 'Wind Direction',
        currentValue: `${weather.windDirection} (${weather.windDirectionDeg}°)`,
        safeThreshold: 'Away from sensitive downwind zones',
        status: 'review',
        isSafe: false,
        explanation: `Wind is blowing from ${weather.windDirection} (${weather.windDirectionDeg}°). Confirm no neighbouring sensitive crops, homes, apiaries, or water channels lie downwind.`,
      },
      {
        factor: 'Relative Humidity & Evaporation Risk',
        currentValue: `${weather.humidityPercent}% (Delta T ${weather.deltaT}°C)`,
        safeThreshold: 'Product label required',
        status: 'insufficient',
        isSafe: false,
        explanation:
          'Relative humidity and wet-bulb depression (Delta T) were computed from live weather, but acceptable evaporation bounds require verified product-label data.',
      },
      {
        factor: 'Temperature',
        currentValue: `${weather.temperatureC}°C (feels like ${weather.feelsLikeC}°C)`,
        safeThreshold: 'Crop & product label required',
        status: 'insufficient',
        isSafe: false,
        explanation:
          'Ambient temperature affects volatilization and crop phytotoxicity differently across formulations (EC, WP, SC, botanical oils); verified product guidance is required.',
      },
      {
        factor: 'Rainfall Forecast & Rain-Fast Window',
        currentValue: `${weather.rainProbabilityNext6hPercent}% prob / ${weather.rainAmountNext6hMm} mm (6h)`,
        safeThreshold: 'Product rain-fast period required',
        status: 'insufficient',
        isSafe: false,
        explanation: `Current rainfall is ${weather.currentPrecipitationMm} mm with up to ${weather.rainProbabilityNext6hPercent}% rain probability over the next 6 hours. Required rain-fast duration varies by active ingredient and formulation.`,
      },
      {
        factor: 'Crop & Product Label Restrictions',
        currentValue: cleanProduct ? `${cleanProduct} on ${cleanCrop}` : `Missing product (${cleanCrop})`,
        safeThreshold: 'Verified PAU / CIB&RC profile',
        status: 'insufficient',
        isSafe: false,
        explanation: missingReason,
      },
    ];

    return {
      status: 'INSUFFICIENT DATA',
      outcomeLabel: OUTCOME_LABELS['INSUFFICIENT DATA'],
      title: OUTCOME_LABELS['INSUFFICIENT DATA'],
      summary: !cleanProduct
        ? `Enter a registered crop protection product for ${cleanCrop} so conditions can be checked against verified PAU / CIB&RC thresholds.`
        : `Verified crop- and product-specific spray thresholds are unavailable for "${cleanProduct}" on "${cleanCrop}".`,
      reasons,
      weatherFactors,
      recommendations: [
        !cleanProduct
          ? 'Enter the exact registered Chemical / Product name (e.g., Propiconazole 25% EC, Tricyclazole 75% WP, Mancozeb 75% WP) and re-evaluate.'
          : 'Verify the physical CIB&RC registered product label for approved crop listing, rain-fast period, wind drift limits, and Pre-Harvest Interval (PHI).',
        'Consult your nearest Krishi Vigyan Kendra (KVK), PAU extension officer, or state agriculture university Package of Practices before spraying.',
        'Confirm downwind buffer zones and wear standard PPE (gloves, mask, eye protection) during any field application.',
      ],
      guidanceSource: 'No verified crop-product threshold profile matched (PAU / CIB&RC Registry)',
      weatherTimestamp: weather.observedAt,
      dataSource: weather.dataSource,
      isDemoData: weather.isDemoData,
      legalDisclaimer: LEGAL_DISCLAIMER,
    };
  }

  // Case B: Verified crop- and product-specific PAU / CIB&RC profile matched
  const factors: SprayEvaluationFactor[] = [];
  const reasons: string[] = [];

  // 1. Wind Speed & Spray Drift
  let windStatus: SprayFactorAssessmentStatus = 'suitable';
  let windExplanation = '';

  if (
    weather.windSpeedKmh > profile.windMaxKmh ||
    weather.windGustsKmh > profile.windGustMaxKmh
  ) {
    windStatus = 'unsuitable';
    windExplanation = `Sustained wind (${weather.windSpeedKmh} km/h) or gusts (${weather.windGustsKmh} km/h) exceed the verified drift limit (≤ ${profile.windMaxKmh} km/h sustained, ≤ ${profile.windGustMaxKmh} km/h gusts) for ${profile.productName}, creating high off-target spray drift risk.`;
    reasons.push(
      `High wind drift risk: ${weather.windSpeedKmh} km/h sustained (gusts ${weather.windGustsKmh} km/h) exceeds the ${profile.windMaxKmh} km/h ceiling for ${profile.productName}.`
    );
  } else if (weather.windSpeedKmh < profile.windMinInversionKmh) {
    windStatus = 'review';
    windExplanation = `Very calm air (${weather.windSpeedKmh} km/h) can indicate a surface temperature inversion where fine spray droplets remain suspended and drift unpredictably. Verify upward smoke/air movement before spraying.`;
    reasons.push(
      `Very calm air (${weather.windSpeedKmh} km/h) poses potential temperature inversion drift risk; inspect field air movement before spraying.`
    );
  } else if (
    weather.windSpeedKmh > profile.windReviewKmh ||
    weather.maxWindNext6hKmh > profile.windMaxKmh
  ) {
    windStatus = 'review';
    windExplanation = `Current wind (${weather.windSpeedKmh} km/h; forecast peak ${weather.maxWindNext6hKmh} km/h in 6h) is near the upper limit (${profile.windMaxKmh} km/h). Use low-drift nozzles, keep boom height low, and monitor gusts closely.`;
    reasons.push(
      `Moderate wind (${weather.windSpeedKmh} km/h, next 6h peak ${weather.maxWindNext6hKmh} km/h) requires low-drift nozzle precautions and careful boundary checks.`
    );
  } else {
    windStatus = 'suitable';
    windExplanation = `Steady light breeze (${weather.windSpeedKmh} km/h, gusts ${weather.windGustsKmh} km/h) sits within the verified drift-safe window (${profile.windMinInversionKmh}–${profile.windMaxKmh} km/h) for ${profile.productName}.`;
  }

  factors.push({
    factor: 'Wind Speed & Drift Risk',
    currentValue: `${weather.windSpeedKmh} km/h (gusts ${weather.windGustsKmh} km/h)`,
    safeThreshold: `${profile.windMinInversionKmh}–${profile.windMaxKmh} km/h (gusts ≤ ${profile.windGustMaxKmh} km/h)`,
    status: windStatus,
    isSafe: windStatus === 'suitable',
    explanation: windExplanation,
    sourceReference: profile.sourceCitation,
  });

  // 2. Wind Direction
  const windDirStatus: SprayFactorAssessmentStatus =
    windStatus === 'unsuitable' ? 'unsuitable' : 'suitable';
  const windDirExplanation =
    windStatus === 'unsuitable'
      ? `Wind from ${weather.windDirection} (${weather.windDirectionDeg}°) combined with high speed will carry droplets significantly downwind. Postpone spraying.`
      : `Wind is blowing from ${weather.windDirection} (${weather.windDirectionDeg}°). Spray walking crosswind so drift moves away from the operator, and ensure downwind margins have no sensitive crops, water bodies, or beehives.`;

  factors.push({
    factor: 'Wind Direction',
    currentValue: `${weather.windDirection} (${weather.windDirectionDeg}°)`,
    safeThreshold: 'Crosswind operator path; clear downwind buffer',
    status: windDirStatus,
    isSafe: windDirStatus === 'suitable',
    explanation: windDirExplanation,
    sourceReference: 'PAU Safe Spraying & Drift Management Practice',
  });

  // 3. Relative Humidity & Droplet Evaporation (Delta T)
  let humidityStatus: SprayFactorAssessmentStatus = 'suitable';
  let humidityExplanation = '';

  if (
    weather.humidityPercent < profile.rhMinPercent ||
    weather.deltaT > profile.deltaTUnsuitableMaxC
  ) {
    humidityStatus = 'unsuitable';
    humidityExplanation = `Low humidity (${weather.humidityPercent}%) and/or high Delta T (${weather.deltaT}°C) accelerate rapid droplet evaporation before deposition on ${matchedCropName} foliage, reducing efficacy and increasing fine-droplet drift.`;
    reasons.push(
      `High droplet evaporation risk: humidity ${weather.humidityPercent}% and Delta T ${weather.deltaT}°C exceed safe thresholds (RH ≥ ${profile.rhMinPercent}%, Delta T ≤ ${profile.deltaTUnsuitableMaxC}°C).`
    );
  } else if (
    weather.humidityPercent > profile.rhReviewMaxPercent ||
    weather.deltaT > profile.deltaTReviewMaxC ||
    weather.deltaT < 2
  ) {
    humidityStatus = 'review';
    humidityExplanation =
      weather.humidityPercent > profile.rhReviewMaxPercent || weather.deltaT < 2
        ? `High humidity (${weather.humidityPercent}%, Delta T ${weather.deltaT}°C) slows spray drying and may coincide with wet foliage or dew, increasing run-off risk. Confirm leaves are dry before spraying.`
        : `Elevated Delta T (${weather.deltaT}°C) at ${weather.humidityPercent}% humidity increases droplet evaporation risk; prefer larger droplet nozzles and cooler hours.`;
    reasons.push(
      weather.humidityPercent > profile.rhReviewMaxPercent || weather.deltaT < 2
        ? `Elevated humidity (${weather.humidityPercent}%, Delta T ${weather.deltaT}°C) may slow drying or indicate leaf dew — inspect foliage dryness first.`
        : `Moderate evaporation risk (Delta T ${weather.deltaT}°C) warrants review of nozzle droplet size.`
    );
  } else {
    humidityStatus = 'suitable';
    humidityExplanation = `Relative humidity (${weather.humidityPercent}%) and Delta T (${weather.deltaT}°C) support stable droplet deposition and absorption on ${matchedCropName} leaves.`;
  }

  factors.push({
    factor: 'Relative Humidity & Evaporation Risk',
    currentValue: `${weather.humidityPercent}% (Delta T ${weather.deltaT}°C)`,
    safeThreshold: `RH ${profile.rhMinPercent}%–${profile.rhReviewMaxPercent}%, Delta T 2–${profile.deltaTReviewMaxC}°C`,
    status: humidityStatus,
    isSafe: humidityStatus === 'suitable',
    explanation: humidityExplanation,
    sourceReference: profile.sourceCitation,
  });

  // 4. Rainfall Forecast & Rain-Fast Window
  const rainFastWindowHours = weather.hourlyNext12h.slice(0, Math.max(1, profile.rainFastHours));
  const maxRainProbInWindow = rainFastWindowHours.reduce(
    (max, h) => Math.max(max, h.precipitationProbabilityPercent),
    0
  );
  const totalRainMmInWindow = Number(
    rainFastWindowHours.reduce((sum, h) => sum + h.precipitationMm, 0).toFixed(2)
  );

  let rainStatus: SprayFactorAssessmentStatus = 'suitable';
  let rainExplanation = '';

  if (
    weather.currentPrecipitationMm > 0.1 ||
    totalRainMmInWindow >= 0.5 ||
    maxRainProbInWindow >= profile.rainProbUnsuitablePercent
  ) {
    rainStatus = 'unsuitable';
    rainExplanation =
      weather.currentPrecipitationMm > 0.1
        ? `Active precipitation (${weather.currentPrecipitationMm} mm) detected now. Applying ${profile.productName} during rainfall will wash product off foliage and contaminate soil/waterways.`
        : `Rain is forecast within the ${profile.rainFastHours}-hour rain-fast window for ${profile.productName} (${maxRainProbInWindow}% probability, ${totalRainMmInWindow} mm expected), risking severe wash-off before absorption.`;
    reasons.push(
      weather.currentPrecipitationMm > 0.1
        ? `Active rainfall (${weather.currentPrecipitationMm} mm) prevents foliar retention.`
        : `Rain expected within the ${profile.rainFastHours}-hour rain-fast window (${maxRainProbInWindow}% probability, ${totalRainMmInWindow} mm forecast), risking wash-off.`
    );
  } else if (
    maxRainProbInWindow >= profile.rainProbReviewPercent ||
    weather.rainProbabilityNext6hPercent >= profile.rainProbUnsuitablePercent ||
    weather.rainAmountNext6hMm >= 0.5
  ) {
    rainStatus = 'review';
    rainExplanation = `Moderate rain risk observed (${maxRainProbInWindow}% within ${profile.rainFastHours}h rain-fast window; ${weather.rainProbabilityNext6hPercent}% / ${weather.rainAmountNext6hMm} mm within 6h). Verify local cloud cover and radar before mixing spray solution.`;
    reasons.push(
      `Forecast shows ${maxRainProbInWindow}% rain probability in the ${profile.rainFastHours}h rain-fast window (${weather.rainProbabilityNext6hPercent}% in 6h); review sky conditions before proceeding.`
    );
  } else {
    rainStatus = 'suitable';
    rainExplanation = `Low precipitation risk (${maxRainProbInWindow}% probability, ${totalRainMmInWindow} mm) across the documented ${profile.rainFastHours}-hour rain-fast period for ${profile.productName}.`;
  }

  factors.push({
    factor: 'Rainfall Forecast & Rain-Fast Window',
    currentValue: `${maxRainProbInWindow}% prob / ${totalRainMmInWindow} mm (next ${profile.rainFastHours}h)`,
    safeThreshold: `< ${profile.rainProbReviewPercent}% prob, < 0.5 mm during ${profile.rainFastHours}h rain-fast window`,
    status: rainStatus,
    isSafe: rainStatus === 'suitable',
    explanation: rainExplanation,
    sourceReference: profile.sourceCitation,
  });

  // 5. Ambient Temperature
  let tempStatus: SprayFactorAssessmentStatus = 'suitable';
  let tempExplanation = '';

  if (weather.temperatureC > profile.tempMaxC || weather.temperatureC < profile.tempMinC) {
    tempStatus = 'unsuitable';
    tempExplanation =
      weather.temperatureC > profile.tempMaxC
        ? `Temperature (${weather.temperatureC}°C) exceeds the safe maximum (${profile.tempMaxC}°C) for ${profile.productName} on ${matchedCropName}, elevating foliage scorching (phytotoxicity) and vapour drift risks.`
        : `Temperature (${weather.temperatureC}°C) is below the effective minimum (${profile.tempMinC}°C), reducing foliar uptake and efficacy.`;
    reasons.push(
      weather.temperatureC > profile.tempMaxC
        ? `High temperature (${weather.temperatureC}°C > ${profile.tempMaxC}°C ceiling) risks phytotoxicity and volatilization.`
        : `Low temperature (${weather.temperatureC}°C < ${profile.tempMinC}°C minimum) reduces product absorption.`
    );
  } else if (weather.temperatureC > profile.tempReviewMaxC) {
    tempStatus = 'review';
    tempExplanation = `Temperature (${weather.temperatureC}°C) is approaching the upper thermal ceiling (${profile.tempMaxC}°C). Schedule spraying during cooler early morning or late afternoon hours.`;
    reasons.push(
      `Warm ambient temperature (${weather.temperatureC}°C) approaches the ${profile.tempMaxC}°C limit; prefer early morning or late afternoon spraying.`
    );
  } else {
    tempStatus = 'suitable';
    tempExplanation = `Ambient temperature (${weather.temperatureC}°C) is within the verified safe foliar application range (${profile.tempMinC}°C–${profile.tempReviewMaxC}°C) for ${profile.productName}.`;
  }

  factors.push({
    factor: 'Temperature',
    currentValue: `${weather.temperatureC}°C (feels like ${weather.feelsLikeC}°C)`,
    safeThreshold: `${profile.tempMinC}°C–${profile.tempReviewMaxC}°C (max ${profile.tempMaxC}°C)`,
    status: tempStatus,
    isSafe: tempStatus === 'suitable',
    explanation: tempExplanation,
    sourceReference: profile.sourceCitation,
  });

  // 6. Crop & Product Restrictions
  const isPollinatorSensitive = profile.category === 'Insecticide';
  const restrictionStatus: SprayFactorAssessmentStatus = isPollinatorSensitive
    ? 'review'
    : 'suitable';

  if (isPollinatorSensitive) {
    reasons.push(
      `${profile.productName} is an insecticide — confirm crop is not in active flowering/bee-foraging hours and pest count exceeds PAU Economic Threshold Level (ETL).`
    );
  }

  factors.push({
    factor: 'Crop & Product Restrictions',
    currentValue: `${profile.productName} → ${matchedCropName}`,
    safeThreshold: 'PAU / CIB&RC verified crop-label match',
    status: restrictionStatus,
    isSafe: restrictionStatus === 'suitable',
    explanation: `${profile.restrictions.join(' ')} (Target pest/disease entered: ${cleanTarget}.)`,
    sourceReference: profile.sourceCitation,
  });

  // Aggregate overall decision strictly from evaluated factors
  const hasUnsuitable = factors.some((f) => f.status === 'unsuitable');
  const hasReview = factors.some((f) => f.status === 'review');

  let overallStatus: SprayEvaluationStatus = 'SUITABLE';
  if (hasUnsuitable) {
    overallStatus = 'UNSUITABLE';
  } else if (hasReview) {
    overallStatus = 'REVIEW REQUIRED';
  }

  if (reasons.length === 0) {
    reasons.push(
      `Wind (${weather.windSpeedKmh} km/h ${weather.windDirection}), humidity (${weather.humidityPercent}%, Delta T ${weather.deltaT}°C), temperature (${weather.temperatureC}°C), and ${profile.rainFastHours}-hour rain forecast (${maxRainProbInWindow}% prob) align with verified ${profile.productName} guidance on ${matchedCropName}.`
    );
  }

  const recommendations: string[] = [];
  if (overallStatus === 'UNSUITABLE') {
    recommendations.push(
      `Postpone foliar application of ${profile.productName} on ${matchedCropName} until unsuitable weather parameters return within verified label limits.`
    );
    recommendations.push(
      'Re-check live local weather conditions during early morning or late afternoon windows before preparing any tank mix.'
    );
  } else if (overallStatus === 'REVIEW REQUIRED') {
    recommendations.push(
      'Inspect field microclimate (canopy dew, gusts at crop height, nearby flowering/bees, and cloud build-up) before initiating spraying.'
    );
    recommendations.push(
      'Use properly calibrated low-drift nozzles and maintain recommended spray boom height above the crop canopy.'
    );
  } else {
    recommendations.push(
      `Proceed only after confirming field-level wind gusts, dry leaf surfaces, and downwind buffer clearance away from neighbouring crops and water sources.`
    );
    recommendations.push(
      `Verify exact application instructions, water volume, and Pre-Harvest Interval (PHI) directly from the CIB&RC printed label on the ${profile.productName} container.`
    );
  }

  // Append profile-specific verified restriction notes (strictly non-dosage)
  recommendations.push(profile.restrictions[0]);
  recommendations.push(
    'Wear standard Personal Protective Equipment (nitrile gloves, face mask, eye protection, and full-sleeve clothing) and never spray against the wind.'
  );

  const summaryByStatus: Record<Exclude<SprayEvaluationStatus, 'INSUFFICIENT DATA'>, string> = {
    SUITABLE: `Live weather at ${weather.location.displayName} currently falls within verified PAU / CIB&RC meteorological boundaries for ${profile.productName} on ${matchedCropName}. Confirm field-level conditions and product label before spraying.`,
    'REVIEW REQUIRED': `One or more atmospheric or product-restriction factors at ${weather.location.displayName} require field-level verification before applying ${profile.productName} on ${matchedCropName}.`,
    UNSUITABLE: `One or more critical weather thresholds are exceeded at ${weather.location.displayName}. Applying ${profile.productName} on ${matchedCropName} now risks drift, wash-off, or crop injury.`,
  };

  return {
    status: overallStatus,
    outcomeLabel: OUTCOME_LABELS[overallStatus],
    title: OUTCOME_LABELS[overallStatus],
    summary: summaryByStatus[overallStatus],
    reasons,
    weatherFactors: factors,
    recommendations,
    guidanceSource: profile.sourceCitation,
    weatherTimestamp: weather.observedAt,
    dataSource: weather.dataSource,
    isDemoData: weather.isDemoData,
    legalDisclaimer: LEGAL_DISCLAIMER,
  };
};

export interface LiveSprayEvaluationResponse {
  weather: LiveSprayWeather;
  evaluation: SprayEvaluation;
  evaluationMode?: 'verified-registry' | 'ai-assisted';
}

export interface RunLiveSprayOptions {
  /** Automatically call server-side AI spray analysis (/api/spray-advisory) for crops/products outside the static PAU/CIB&RC registry. Defaults to true in browser environments. */
  enableAiFallback?: boolean;
  /** Optional custom API endpoint URL (defaults to '/api/spray-advisory'). */
  aiEndpointUrl?: string;
}

/**
 * Calls server-side Gemini AI (/api/spray-advisory) with live Open-Meteo weather telemetry
 * to generate a structured 6-factor weather-aware spray assessment for ANY crop or product
 * not present in the local PAU/CIB&RC static registry.
 */
export const requestAiSprayEvaluation = async (
  req: SprayAdvisoryRequest,
  weather: LiveSprayWeather,
  fetchImpl: typeof fetch = fetch,
  endpointUrl: string = '/api/spray-advisory'
): Promise<SprayEvaluation> => {
  const response = await fetchImpl(endpointUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      crop: req.crop.trim(),
      location: req.location.trim(),
      chemicalName: sanitizeProductInput(req.chemicalName),
      targetPest: req.targetPest?.trim() || '',
      weather: {
        locationDisplayName: weather.location.displayName,
        temperatureC: weather.temperatureC,
        feelsLikeC: weather.feelsLikeC,
        condition: weather.condition,
        humidityPercent: weather.humidityPercent,
        windSpeedKmh: weather.windSpeedKmh,
        windGustsKmh: weather.windGustsKmh,
        windDirection: weather.windDirection,
        windDirectionDeg: weather.windDirectionDeg,
        currentPrecipitationMm: weather.currentPrecipitationMm,
        rainProbabilityNext6hPercent: weather.rainProbabilityNext6hPercent,
        rainAmountNext6hMm: weather.rainAmountNext6hMm,
        maxWindNext6hKmh: weather.maxWindNext6hKmh,
        deltaT: weather.deltaT,
        observedAt: weather.observedAt,
        timezone: weather.timezone,
        dataSource: weather.dataSource,
        isDemoData: weather.isDemoData,
        hourlyNext6h: weather.hourlyNext12h.slice(0, 6),
      },
    }),
  });

  if (!response.ok) {
    let errorMsg = `AI spray evaluation failed (HTTP ${response.status}).`;
    try {
      const errBody = await response.json();
      if (errBody && typeof errBody.error === 'string' && errBody.error.trim()) {
        errorMsg = errBody.error.trim();
      }
    } catch {
      // Ignore JSON parse errors on error responses
    }
    throw new Error(errorMsg);
  }

  const data = (await response.json()) as SprayEvaluation;
  return {
    ...data,
    weatherTimestamp: weather.observedAt,
    dataSource: weather.dataSource,
    isDemoData: weather.isDemoData,
    legalDisclaimer: data.legalDisclaimer || LEGAL_DISCLAIMER,
  };
};

/**
 * End-to-end asynchronous Spray Advisory pipeline:
 * 1. Validates required inputs (Target Crop, Farm Location)
 * 2. Geocodes farm location via Open-Meteo Geocoding API
 * 3. Fetches live current & hourly weather via Open-Meteo Forecast API
 * 4. Evaluates spray conditions against verified PAU / CIB&RC crop-product profiles
 * 5. For any other crop/product, invokes server-side Gemini AI (/api/spray-advisory) with live Open-Meteo telemetry
 */
export const runLiveSprayEvaluation = async (
  req: SprayAdvisoryRequest,
  fetchImpl: typeof fetch = fetch,
  options: RunLiveSprayOptions = {}
): Promise<LiveSprayEvaluationResponse> => {
  const fieldErrors = validateSprayInputs(req);
  if (Object.keys(fieldErrors).length > 0) {
    throw new SprayInputValidationError(fieldErrors);
  }

  const geocodedLocation = await geocodeLocation(req.location, fetchImpl);
  const weather = await fetchLiveSprayWeather(geocodedLocation, fetchImpl);
  const evaluation = evaluateSprayConditions(req, weather);

  const shouldUseAi =
    evaluation.status === 'INSUFFICIENT DATA' &&
    (options.enableAiFallback ?? typeof window !== 'undefined');

  if (shouldUseAi) {
    try {
      const aiEvaluation = await requestAiSprayEvaluation(
        req,
        weather,
        fetchImpl,
        options.aiEndpointUrl
      );
      return {
        weather,
        evaluation: aiEvaluation,
        evaluationMode: 'ai-assisted',
      };
    } catch (aiErr) {
      const aiReason =
        aiErr instanceof Error
          ? `AI custom-crop advisory unavailable: ${aiErr.message}`
          : 'AI custom-crop advisory was temporarily unavailable.';
      return {
        weather,
        evaluation: {
          ...evaluation,
          reasons: [...evaluation.reasons, aiReason],
        },
        evaluationMode: 'verified-registry',
      };
    }
  }

  return { weather, evaluation, evaluationMode: 'verified-registry' };
};
