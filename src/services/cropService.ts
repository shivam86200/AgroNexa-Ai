import { Crop } from '../types';

const INITIAL_CROPS: Crop[] = [
  {
    id: 'crop_wheat_01',
    name: 'Wheat',
    variety: 'HD-2967 (Pusa Wheat)',
    areaAcres: 2.5,
    plantingDate: '12 Nov 2024',
    growthStage: 'Grain Filling',
    health: 'Healthy',
    lastDiagnosis: '20 Sep 2025: No fungal pustules observed. Foliage vigorous.',
    targetHarvestDate: '10 Apr 2025',
    notes: 'Pre-sowing superphosphate applied. Irrigation schedule synchronized with canal turn.'
  },
  {
    id: 'crop_rice_02',
    name: 'Rice (Paddy)',
    variety: 'PR-126 (Short Duration PAU)',
    areaAcres: 1.8,
    plantingDate: '20 Jun 2024',
    growthStage: 'Maturity',
    health: 'Monitor',
    lastDiagnosis: '24 Sep 2025: Minor marginal leaf discoloration observed near field border.',
    targetHarvestDate: '05 Oct 2025',
    notes: 'Water drained 10 days before planned combine harvesting.'
  },
  {
    id: 'crop_maize_03',
    name: 'Maize',
    variety: 'DKC 9108 (High Yielding)',
    areaAcres: 1.2,
    plantingDate: '15 Jul 2024',
    growthStage: 'Vegetative',
    health: 'Healthy',
    lastDiagnosis: '18 Sep 2025: Clear of Fall Armyworm infestation.',
    targetHarvestDate: '25 Oct 2025',
    notes: 'Intercropped with pulses on perimeter ridges.'
  },
  {
    id: 'crop_mustard_04',
    name: 'Mustard',
    variety: 'Pusa Bold',
    areaAcres: 0.8,
    plantingDate: '05 Oct 2024',
    growthStage: 'Vegetative',
    health: 'Healthy',
    lastDiagnosis: '22 Sep 2025: Aphid monitoring traps show low counts.',
    targetHarvestDate: '20 Feb 2025',
    notes: 'Organic neem oil spray applied preventively at 21 days.'
  }
];

export const getCrops = (): Crop[] => {
  const stored = localStorage.getItem('agronexa_crops');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return INITIAL_CROPS;
    }
  }
  return INITIAL_CROPS;
};

export const saveCrops = (crops: Crop[]) => {
  localStorage.setItem('agronexa_crops', JSON.stringify(crops));
};

export const addCrop = (crop: Omit<Crop, 'id'>): Crop => {
  const current = getCrops();
  const newCrop: Crop = {
    ...crop,
    id: 'crop_' + Date.now().toString(36),
  };
  const updated = [newCrop, ...current];
  saveCrops(updated);
  return newCrop;
};

export const updateCrop = (id: string, updates: Partial<Crop>): Crop | null => {
  const current = getCrops();
  const idx = current.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  current[idx] = { ...current[idx], ...updates };
  saveCrops(current);
  return current[idx];
};

export const deleteCrop = (id: string): boolean => {
  const current = getCrops();
  const filtered = current.filter((c) => c.id !== id);
  saveCrops(filtered);
  return filtered.length !== current.length;
};
