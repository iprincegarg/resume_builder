import {
  AtSign,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Code2,
  Compass,
  Facebook,
  FileText,
  Github,
  Globe,
  Home,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Smartphone,
  Twitter,
  Youtube,
  type LucideIcon,
} from 'lucide-react';
import type { ContactFieldKey, ResumeHeader, ResumeSettings } from '../types/resume';

export interface ContactIconOption {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const CONTACT_ICON_OPTIONS: ContactIconOption[] = [
  { id: 'mail', label: 'Mail', icon: Mail },
  { id: 'at-sign', label: 'At Sign', icon: AtSign },
  { id: 'phone', label: 'Phone', icon: Phone },
  { id: 'smartphone', label: 'Mobile', icon: Smartphone },
  { id: 'map-pin', label: 'Location', icon: MapPin },
  { id: 'home', label: 'Home', icon: Home },
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { id: 'globe', label: 'Website', icon: Globe },
  { id: 'link', label: 'Link', icon: Link2 },
  { id: 'github', label: 'GitHub', icon: Github },
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'twitter', label: 'X / Twitter', icon: Twitter },
  { id: 'youtube', label: 'YouTube', icon: Youtube },
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'message', label: 'Message', icon: MessageCircle },
  { id: 'send', label: 'Telegram', icon: Send },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'briefcase', label: 'Work', icon: Briefcase },
  { id: 'building', label: 'Company', icon: Building2 },
  { id: 'award', label: 'Award', icon: Award },
  { id: 'book', label: 'Blog / Docs', icon: BookOpen },
  { id: 'file', label: 'Portfolio', icon: FileText },
  { id: 'compass', label: 'Explore', icon: Compass },
];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  CONTACT_ICON_OPTIONS.map((opt) => [opt.id, opt.icon]),
);

export function getContactIconComponent(iconId?: string): LucideIcon {
  if (!iconId) return Link2;
  return ICON_MAP[iconId] || Link2;
}

export interface ContactFieldMeta {
  key: ContactFieldKey;
  label: string;
  placeholder: string;
  defaultIcon: string;
  defaultVisibleWhenEmpty: boolean;
}

export const CONTACT_FIELD_LIST: ContactFieldMeta[] = [
  { key: 'email', label: 'Email', placeholder: 'email@domain.com', defaultIcon: 'mail', defaultVisibleWhenEmpty: true },
  { key: 'phone', label: 'Phone', placeholder: '+1 555-0100', defaultIcon: 'phone', defaultVisibleWhenEmpty: true },
  { key: 'location', label: 'Location', placeholder: 'City, Country', defaultIcon: 'map-pin', defaultVisibleWhenEmpty: true },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/you', defaultIcon: 'linkedin', defaultVisibleWhenEmpty: true },
  { key: 'website', label: 'Website', placeholder: 'portfolio.dev', defaultIcon: 'globe', defaultVisibleWhenEmpty: false },
  { key: 'github', label: 'GitHub', placeholder: 'github.com/you', defaultIcon: 'github', defaultVisibleWhenEmpty: false },
];

export function isContactFieldVisible(
  key: ContactFieldKey,
  header: ResumeHeader,
  settings: ResumeSettings,
): boolean {
  const cfg = settings.contactFields?.[key];
  if (cfg?.show !== undefined) return cfg.show;
  const val = (header[key] || '').trim();
  if (val) return true;
  const meta = CONTACT_FIELD_LIST.find((f) => f.key === key);
  return meta?.defaultVisibleWhenEmpty ?? false;
}

export function isContactIconVisible(
  key: ContactFieldKey,
  settings: ResumeSettings,
): boolean {
  if (!settings.showIcons) return false;
  const cfg = settings.contactFields?.[key];
  return cfg?.showIcon !== false;
}

export function getBuiltInContactIconId(
  key: ContactFieldKey,
  settings: ResumeSettings,
): string {
  const cfg = settings.contactFields?.[key];
  if (cfg?.icon) return cfg.icon;
  return CONTACT_FIELD_LIST.find((f) => f.key === key)?.defaultIcon || 'link';
}

export function getVisibleContactValues(
  header: ResumeHeader,
  settings: ResumeSettings,
): string[] {
  const builtIn = CONTACT_FIELD_LIST
    .filter((f) => isContactFieldVisible(f.key, header, settings))
    .map((f) => (header[f.key] || '').trim())
    .filter(Boolean);
  const custom = (header.customContacts || [])
    .filter((c) => c.show && c.value.trim())
    .map((c) => c.value.trim());
  return [...builtIn, ...custom];
}
