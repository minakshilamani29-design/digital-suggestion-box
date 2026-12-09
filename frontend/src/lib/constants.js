export const APP_NAME = 'Digital Suggestion Box';
export const APP_TAGLINE = 'A trusted channel for community voices and local action.';

export const PRELOADER_SESSION_KEY = 'dsb_preloader_seen';
export const PRELOADER_MIN_DURATION_MS = 2500;

export const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Departments', href: '#departments' },
  { label: 'Public suggestions', href: '#track' },
  { label: 'FAQs', href: '#faq' },
];

// Kept in sync with the departments created by backend/prisma/seed.js.
export const DEPARTMENTS = [
  'Public Works Department',
  'Sanitation Department',
  'Water Supply Department',
  'Electricity Department',
  'Public Safety Department',
  'Parks and Recreation Department',
  'Health Department',
  'Education Department',
  'General Administration',
];

// Mirrors the SuggestionCategory enum in the Prisma schema.
export const CATEGORIES = [
  { value: 'ROADS', label: 'Roads & Streets' },
  { value: 'SANITATION', label: 'Sanitation' },
  { value: 'WATER', label: 'Water Supply' },
  { value: 'ELECTRICITY', label: 'Electricity' },
  { value: 'PUBLIC_SAFETY', label: 'Public Safety' },
  { value: 'PARKS', label: 'Parks & Recreation' },
  { value: 'HEALTH', label: 'Health' },
  { value: 'EDUCATION', label: 'Education' },
  { value: 'OTHER', label: 'Other' },
];
