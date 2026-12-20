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

export function normalizeWebUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(mailto|tel):/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getContactHref(
  key: ContactFieldKey | 'custom',
  value: string,
): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (key === 'location') return null;
  if (key === 'email') return `mailto:${trimmed}`;
  if (key === 'phone') {
    const cleaned = trimmed.replace(/[^\d+]/g, '');
    return cleaned.length >= 6 ? `tel:${cleaned}` : null;
  }
  if (key === 'linkedin' || key === 'website' || key === 'github') {
    return normalizeWebUrl(trimmed);
  }
  // Custom contact field auto-detection
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return `mailto:${trimmed}`;
  if (/^(\+?\d[\d\s().-]{6,})$/.test(trimmed)) {
    return `tel:${trimmed.replace(/[^\d+]/g, '')}`;
  }
  if (/^(https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(\/|\b))/i.test(trimmed)) {
    return normalizeWebUrl(trimmed);
  }
  return null;
}

export function getVisibleContactEntries(
  header: ResumeHeader,
  settings: ResumeSettings,
): { value: string; href: string | null }[] {
  const builtIn = CONTACT_FIELD_LIST
    .filter((f) => isContactFieldVisible(f.key, header, settings))
    .map((f) => {
      const value = (header[f.key] || '').trim();
      return { value, href: value ? getContactHref(f.key, value) : null };
    })
    .filter((e) => Boolean(e.value));
  const custom = (header.customContacts || [])
    .filter((c) => c.show && c.value.trim())
    .map((c) => {
      const value = c.value.trim();
      return { value, href: getContactHref('custom', value) };
    });
  return [...builtIn, ...custom];
}

export function getVisibleContactValues(
  header: ResumeHeader,
  settings: ResumeSettings,
): string[] {
  return getVisibleContactEntries(header, settings).map((e) => e.value);
}
