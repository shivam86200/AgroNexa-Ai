import { AdvisoryHistoryItem } from '../types';

export const INITIAL_HISTORY: AdvisoryHistoryItem[] = [
  {
    id: 'hist_01',
    date: '25 Sep 2025',
    type: 'Diagnosis',
    title: 'Crop Diagnosis: Wheat Leaf Rust Analysis',
    summary: 'Analyzed wheat leaf sample; detected Stripe Rust (Puccinia striiformis) at 91% confidence. Cultural separation and KVK escalation advised.',
    crop: 'Wheat (HD-2967)',
    statusBadge: 'Analyzed',
  },
  {
    id: 'hist_02',
    date: '24 Sep 2025',
    type: 'Weather',
    title: 'Weather Advisory: High Humidity Spore Alert',
    summary: '74% atmospheric humidity in Jalandhar created elevated microclimate fungal incubation risk. Advisory dispatched to monitor flag leaves.',
    crop: 'Wheat & Rice',
    statusBadge: 'Alert Issued',
  },
  {
    id: 'hist_03',
    date: '24 Sep 2025',
    type: 'Expert',
    title: 'Expert Escalation: PAU Pathologist Review',
    summary: 'Ticket #TICK-2025-081 assigned to PAU Extension Desk. Review completed with preliminary feedback.',
    crop: 'Wheat',
    statusBadge: 'In Review',
  },
  {
    id: 'hist_04',
    date: '23 Sep 2025',
    type: 'Spray',
    title: 'Spray Advisory: Pre-Emergence Weedicide Window',
    summary: 'Wind speed 12 km/h, humidity 72%, zero rain forecast in 6 hours. Condition evaluated as "Review Conditions".',
    crop: 'Wheat',
    statusBadge: 'Reviewed',
  },
  {
    id: 'hist_05',
    date: '22 Sep 2025',
    type: 'AI Chat',
    title: 'AI Question: Soil Fertilizer Split Schedule',
    summary: 'Voice query in Punjabi regarding PAU-recommended urea and SSP split application stages for irrigated Rabi wheat.',
    crop: 'Wheat',
    statusBadge: 'Answered',
  },
  {
    id: 'hist_06',
    date: '20 Sep 2025',
    type: 'Diagnosis',
    title: 'Crop Diagnosis: Rice Foliar Inspection',
    summary: 'Routine field check. Image scan returned healthy foliage with 96% confidence.',
    crop: 'Rice (PR-126)',
    statusBadge: 'Healthy',
  }
];

export const getHistoryItems = (): AdvisoryHistoryItem[] => {
  const saved = localStorage.getItem('agronexa_history');
  if (saved) {
    try {
      const parsed: AdvisoryHistoryItem[] = JSON.parse(saved);
      const migrated = parsed.map((item) => ({
        ...item,
        summary: item.summary.replace('Dr. H.S. Dhillon (PAU)', 'PAU Extension Desk'),
      }));
      localStorage.setItem('agronexa_history', JSON.stringify(migrated));
      return migrated;
    } catch {
      return INITIAL_HISTORY;
    }
  }
  return INITIAL_HISTORY;
};

export const addHistoryItem = (item: Omit<AdvisoryHistoryItem, 'id'>) => {
  const current = getHistoryItems();
  const newItem: AdvisoryHistoryItem = {
    ...item,
    id: 'hist_' + Date.now().toString(36),
  };
  const updated = [newItem, ...current];
  localStorage.setItem('agronexa_history', JSON.stringify(updated));
  return newItem;
};
