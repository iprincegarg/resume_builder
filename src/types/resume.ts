export type TemplateId =
  | 'royal-single'
  | 'ivy-league'
  | 'double-column'
  | 'minimalist'
  | 'executive'
  | 'sidebar-left'
  | 'tech-accent'
  | 'compact'
  | 'contemporary';

export type PageSize = 'A4' | 'LETTER';

export type DateFormat = 'MMM YYYY' | 'MM/YYYY' | 'MMMM YYYY' | 'YYYY';

export type BackgroundPattern = 'none' | 'dots' | 'grid' | 'accent-wave';

export type SkillsDisplayMode = 'pills' | 'compact' | 'grouped';

export type SectionColumn = 'main' | 'sidebar';

export type SectionType =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'awards'
  | 'publications'
  | 'strengths'
  | 'achievements'
  | 'my_time'
  | 'volunteering'
  | 'custom';

export type ContactFieldKey = 'email' | 'phone' | 'location' | 'linkedin' | 'website' | 'github';

export interface ContactFieldConfig {
  show?: boolean;
  showIcon?: boolean;
  icon?: string;
}

export interface CustomContactItem {
  id: string;
  label: string;
  value: string;
  icon: string;
  show: boolean;
  showIcon: boolean;
}

export interface ResumeHeader {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  github?: string;
  customContacts?: CustomContactItem[];
  photoDataUrl?: string;
}

export interface BulletItem {
  id: string;
  text: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string; // ISO YYYY-MM or YYYY or freeform fallback
  endDate: string; // ISO YYYY-MM or 'Present'
  current: boolean;
  summary?: string;
  bullets: BulletItem[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  gpa?: string;
  highlights: BulletItem[];
}

export interface SkillGroup {
  id: string;
  category: string;
  skills: string[];
}

export interface ListEntryItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  endDate?: string;
  current?: boolean;
  link?: string;
  description: string;
  bullets: BulletItem[];
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
  rating: number; // 1-5
}

export interface CompactItem {
  id: string;
  title: string;
  description: string;
}

export interface MyTimeSlice {
  id: string;
  label: string;
  hours: number;
  color: string;
}

export interface BaseSection {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  column: SectionColumn;
  columns?: 1 | 2;
}

export interface SummarySection extends BaseSection {
  type: 'summary';
  content: string;
}

export interface ExperienceSection extends BaseSection {
  type: 'experience';
  items: ExperienceItem[];
}

export interface EducationSection extends BaseSection {
  type: 'education';
  items: EducationItem[];
}

export interface SkillsSection extends BaseSection {
  type: 'skills';
  groups: SkillGroup[];
}

export interface ListEntrySection extends BaseSection {
  type: 'projects' | 'certifications' | 'awards' | 'publications' | 'volunteering' | 'custom';
  items: ListEntryItem[];
}

export interface LanguagesSection extends BaseSection {
  type: 'languages';
  items: LanguageItem[];
}

export interface CompactSection extends BaseSection {
  type: 'strengths' | 'achievements';
  items: CompactItem[];
}

export interface MyTimeSection extends BaseSection {
  type: 'my_time';
  items: MyTimeSlice[];
}

export type ResumeSection =
  | SummarySection
  | ExperienceSection
  | EducationSection
  | SkillsSection
  | ListEntrySection
  | LanguagesSection
  | CompactSection
  | MyTimeSection;

export interface ResumeSettings {
  pageSize: PageSize;
  fontFamily: string;
  headingFontFamily?: string;
  fontSizeScale: number; // 0.85 - 1.2
  lineHeight: number; // 1.2 - 1.75
  marginMm: number; // 10 - 24
  sectionGapPx: number; // 10 - 28
  accentColor: string;
  backgroundPattern: BackgroundPattern;
  dateFormat: DateFormat;
  skillsDisplayMode: SkillsDisplayMode;
  showIcons: boolean;
  contactFields?: Partial<Record<ContactFieldKey, ContactFieldConfig>>;
  showAchievementIcons?: boolean;
  showDividers: boolean;
  showPhoto: boolean;
  showPageBreaks: boolean;
  smartPageBreak?: boolean;
}

export interface AtsSnapshot {
  lastCheckedAt?: string;
  score?: number;
  targetJobDescription?: string;
}

export interface ResumeDocument {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  templateId: TemplateId;
  settings: ResumeSettings;
  header: ResumeHeader;
  sections: ResumeSection[];
  // Reserved slot for future Section D (ATS Score Checker) & Section E (AI Generator)
  atsMeta?: AtsSnapshot;
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  tagline: string;
  bestFor: string;
  layout: 'single' | 'double' | 'double-left' | 'banner-double' | 'tinted-double';
  sidebarRatio?: string;
  defaultAccent: string;
  defaultFont: string;
  defaultHeadingFont?: string;
  atsTag: string;
}
