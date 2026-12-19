import type {
  BackgroundPattern,
  DateFormat,
  SectionColumn,
  SectionType,
  SkillsDisplayMode,
} from '../types/resume';

export interface FontOption {
  id: string;
  label: string;
  family: string;
  category: 'Sans' | 'Serif';
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'inter', label: 'Inter', family: "'Inter', sans-serif", category: 'Sans' },
  { id: 'source-sans', label: 'Source Sans 3', family: "'Source Sans 3', sans-serif", category: 'Sans' },
  { id: 'ibm-plex', label: 'IBM Plex Sans', family: "'IBM Plex Sans', sans-serif", category: 'Sans' },
  { id: 'lato', label: 'Lato', family: "'Lato', sans-serif", category: 'Sans' },
  { id: 'open-sans', label: 'Open Sans', family: "'Open Sans', sans-serif", category: 'Sans' },
  { id: 'roboto', label: 'Roboto', family: "'Roboto', sans-serif", category: 'Sans' },
  { id: 'merriweather', label: 'Merriweather', family: "'Merriweather', serif", category: 'Serif' },
  { id: 'playfair', label: 'Playfair Display', family: "'Playfair Display', serif", category: 'Serif' },
];

export const ACCENT_PALETTES = [
  { name: 'Emerald', hex: '#0d9488' },
  { name: 'Ocean', hex: '#0369a1' },
  { name: 'Indigo', hex: '#4338ca' },
  { name: 'Slate', hex: '#1e293b' },
  { name: 'Burgundy', hex: '#9f1239' },
  { name: 'Forest', hex: '#15803d' },
  { name: 'Amber', hex: '#b45309' },
  { name: 'Plum', hex: '#7e22ce' },
];

export const DATE_FORMATS: { value: DateFormat; label: string; example: string }[] = [
  { value: 'MMM YYYY', label: 'Short Month', example: 'Jan 2024' },
  { value: 'MM/YYYY', label: 'Numeric', example: '01/2024' },
  { value: 'MMMM YYYY', label: 'Full Month', example: 'January 2024' },
  { value: 'YYYY', label: 'Year Only', example: '2024' },
];

export const BACKGROUND_PATTERNS: { value: BackgroundPattern; label: string }[] = [
  { value: 'none', label: 'Clean' },
  { value: 'dots', label: 'Dots' },
  { value: 'grid', label: 'Grid' },
  { value: 'accent-wave', label: 'Corner Tint' },
];

export const SKILLS_DISPLAY_MODES: { value: SkillsDisplayMode; label: string }[] = [
  { value: 'pills', label: 'Tags / Pills' },
  { value: 'compact', label: 'Compact List' },
  { value: 'grouped', label: 'Grouped' },
];

export const PAGE_DIMENSIONS = {
  A4: { widthMm: 210, heightMm: 297, label: 'A4', sub: '210 × 297 mm' },
  LETTER: { widthMm: 215.9, heightMm: 279.4, label: 'US Letter', sub: '8.5 × 11 in' },
} as const;

export const MY_TIME_COLORS = [
  '#0d9488',
  '#0284c7',
  '#6366f1',
  '#f59e0b',
  '#ec4899',
  '#10b981',
  '#8b5cf6',
];

export interface SectionCatalogItem {
  type: SectionType;
  label: string;
  description: string;
  category: 'Standard' | 'Signature';
  defaultColumn: SectionColumn;
  defaultTitle: string;
  allowMultiple?: boolean;
}

export const SECTION_CATALOG: SectionCatalogItem[] = [
  {
    type: 'summary',
    label: 'Summary',
    description: 'Concise professional pitch highlighting your impact.',
    category: 'Standard',
    defaultColumn: 'main',
    defaultTitle: 'Summary',
  },
  {
    type: 'experience',
    label: 'Work Experience',
    description: 'Chronological roles with measurable bullet points.',
    category: 'Standard',
    defaultColumn: 'main',
    defaultTitle: 'Experience',
  },
  {
    type: 'education',
    label: 'Education',
    description: 'Degrees, universities, GPA, and coursework.',
    category: 'Standard',
    defaultColumn: 'main',
    defaultTitle: 'Education',
  },
  {
    type: 'skills',
    label: 'Skills',
    description: 'Hard & soft skills grouped or shown as tags.',
    category: 'Standard',
    defaultColumn: 'sidebar',
    defaultTitle: 'Skills',
  },
  {
    type: 'projects',
    label: 'Projects',
    description: 'Key portfolio, open-source, or product builds.',
    category: 'Standard',
    defaultColumn: 'main',
    defaultTitle: 'Projects',
  },
  {
    type: 'certifications',
    label: 'Certifications',
    description: 'Licenses, cloud certs, and verified credentials.',
    category: 'Standard',
    defaultColumn: 'sidebar',
    defaultTitle: 'Certifications',
  },
  {
    type: 'languages',
    label: 'Languages',
    description: 'Spoken languages with visual proficiency dots.',
    category: 'Standard',
    defaultColumn: 'sidebar',
    defaultTitle: 'Languages',
  },
  {
    type: 'awards',
    label: 'Awards & Honors',
    description: 'Recognition, scholarships, and competition wins.',
    category: 'Standard',
    defaultColumn: 'sidebar',
    defaultTitle: 'Awards',
  },
  {
    type: 'publications',
    label: 'Publications',
    description: 'Research papers, articles, or conference talks.',
    category: 'Standard',
    defaultColumn: 'main',
    defaultTitle: 'Publications',
  },
  {
    type: 'strengths',
    label: 'Strengths',
    description: 'Signature Enhancv-style core traits with crisp context.',
    category: 'Signature',
    defaultColumn: 'sidebar',
    defaultTitle: 'Strengths',
  },
  {
    type: 'achievements',
    label: 'Key Achievements',
    description: 'Standout career wins with numbers and outcomes.',
    category: 'Signature',
    defaultColumn: 'sidebar',
    defaultTitle: 'Key Achievements',
  },
  {
    type: 'my_time',
    label: 'My Time',
    description: 'Interactive donut chart showing how you spend your work time.',
    category: 'Signature',
    defaultColumn: 'sidebar',
    defaultTitle: 'My Time',
  },
  {
    type: 'volunteering',
    label: 'Volunteering',
    description: 'Community leadership, mentoring, and nonprofit impact.',
    category: 'Signature',
    defaultColumn: 'main',
    defaultTitle: 'Volunteering',
  },
  {
    type: 'custom',
    label: 'Custom Section',
    description: 'Create any tailored block with titles, dates, and bullets.',
    category: 'Signature',
    defaultColumn: 'main',
    defaultTitle: 'Custom Section',
    allowMultiple: true,
  },
];
