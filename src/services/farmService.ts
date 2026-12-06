import { FarmPlot } from '../types';

export const INITIAL_FARMS: FarmPlot[] = [
  {
    id: 'farm_01',
    name: 'Main Canal Plot (Farm 01)',
    location: 'Nurpur Bedi, Jalandhar, Punjab',
    areaAcres: 5.5,
    soilType: 'Loamy',
    irrigationType: 'Tube Well',
    activeCrops: ['Wheat (HD-2967)', 'Rice (PR-126)']
  },
  {
    id: 'farm_02',
    name: 'South Tubewell Block (Farm 02)',
    location: 'Bhogpur Road, Jalandhar, Punjab',
    areaAcres: 3.2,
    soilType: 'Clay Loam',
    irrigationType: 'Drip Irrigation',
    activeCrops: ['Maize (DKC 9108)', 'Mustard (Pusa Bold)']
  }
];

export const getFarms = (): FarmPlot[] => {
  const saved = localStorage.getItem('agronexa_farms');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_FARMS;
    }
  }
  return INITIAL_FARMS;
};

export const saveFarms = (farms: FarmPlot[]) => {
  localStorage.setItem('agronexa_farms', JSON.stringify(farms));
};

export const addFarm = (farm: Omit<FarmPlot, 'id'>): FarmPlot => {
  const current = getFarms();
  const newFarm: FarmPlot = {
    ...farm,
    id: 'farm_' + Date.now().toString(36),
  };
  const updated = [newFarm, ...current];
  saveFarms(updated);
  return newFarm;
};
