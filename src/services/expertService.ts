import { ExpertTicket } from '../types';

export const INITIAL_TICKETS: ExpertTicket[] = [
  {
    id: 'TICK-2025-081',
    farmerName: 'Shivam Kumar Singh',
    farmerPhone: '+91 98765 43210',
    location: 'Nurpur Bedi, Jalandhar, Punjab',
    crop: 'Wheat (HD-2967)',
    problemSubject: 'Unusual yellowing near flag leaf tips during grain filling',
    description: 'Noticed slight linear stripes on approximately 12 plants in low-lying area. Applied light irrigation 3 days ago. Need confirmation whether this is Stripe Rust or zinc chlorosis.',
    preferredLanguage: 'Punjabi (ਪੰਜਾਬੀ)',
    urgency: 'Urgent',
    status: 'In Review',
    createdAt: '24 Sep 2025, 04:30 PM',
    assignedExpert: {
      name: 'PAU Extension Desk',
      designation: 'Senior Plant Pathologist',
      institution: 'Punjab Agricultural University (PAU), Ludhiana'
    },
    expertResponse: 'Preliminary review of field photos indicates early yellow rust sporulation foci. Recommended sending 3 leaf samples to nearest KVK center. Hold heavy nitrogen application.'
  },
  {
    id: 'TICK-2025-079',
    farmerName: 'Shivam Kumar Singh',
    farmerPhone: '+91 98765 43210',
    location: 'Nurpur Bedi, Jalandhar, Punjab',
    crop: 'Rice (PR-126)',
    problemSubject: 'Brown margin spots after sudden evening humidity spike',
    description: 'Need advice on post-heading blast prevention before harvest drainage.',
    preferredLanguage: 'Punjabi (ਪੰਜਾਬੀ)',
    urgency: 'Standard',
    status: 'Resolved',
    createdAt: '21 Sep 2025, 11:15 AM',
    assignedExpert: {
      name: 'KVK Extension Desk',
      designation: 'Extension Agronomist',
      institution: 'Krishi Vigyan Kendra (KVK), Jalandhar'
    },
    expertResponse: 'Crop is approaching maturity. Chemical fungicide is not advised within 15 days of harvest. Ensure complete drainage of standing water to promote uniform grain ripening.'
  }
];

export const getExpertTickets = (): ExpertTicket[] => {
  const saved = localStorage.getItem('agronexa_expert_tickets');
  if (saved) {
    try {
      const parsed: ExpertTicket[] = JSON.parse(saved);
      const migrated = parsed.map((t) => ({
        ...t,
        farmerName: t.farmerName === 'Gurpreet Singh' ? 'Shivam Kumar Singh' : t.farmerName,
        assignedExpert: t.assignedExpert
          ? {
              ...t.assignedExpert,
              name:
                t.assignedExpert.name === 'Dr. H.S. Dhillon'
                  ? 'PAU Extension Desk'
                  : t.assignedExpert.name === 'Dr. Anita Sharma'
                  ? 'KVK Extension Desk'
                  : t.assignedExpert.name,
            }
          : undefined,
      }));
      localStorage.setItem('agronexa_expert_tickets', JSON.stringify(migrated));
      return migrated;
    } catch {
      return INITIAL_TICKETS;
    }
  }
  return INITIAL_TICKETS;
};

export const saveExpertTickets = (tickets: ExpertTicket[]) => {
  localStorage.setItem('agronexa_expert_tickets', JSON.stringify(tickets));
};

export const createExpertTicket = (
  ticketData: Omit<ExpertTicket, 'id' | 'createdAt' | 'status'>
): ExpertTicket => {
  const current = getExpertTickets();
  const newTicket: ExpertTicket = {
    ...ticketData,
    id: `TICK-2025-${Math.floor(100 + Math.random() * 900)}`,
    status: 'Pending',
    createdAt: 'Just now',
  };
  const updated = [newTicket, ...current];
  saveExpertTickets(updated);
  return newTicket;
};
