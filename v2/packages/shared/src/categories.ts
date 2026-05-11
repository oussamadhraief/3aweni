export const FUNDRAISER_CATEGORIES = [
  'animals',
  'education',
  'environment',
  'event',
  'family',
  'funerals',
  'religion',
  'health',
  'sports',
  'emergencies',
  'other',
] as const;

export type FundraiserCategory = (typeof FUNDRAISER_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<FundraiserCategory, string> = {
  animals: 'Animals',
  education: 'Education',
  environment: 'Environment',
  event: 'Events',
  family: 'Family',
  funerals: 'Funerals',
  religion: 'Religion',
  health: 'Health',
  sports: 'Sports',
  emergencies: 'Emergencies',
  other: 'Other',
};
