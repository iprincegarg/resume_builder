import type { DateFormat } from '../types/resume';

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const LONG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatResumeDate(raw: string | undefined, format: DateFormat): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^present$/i.test(trimmed) || /^current$/i.test(trimmed)) return 'Present';

  // Match YYYY-MM
  const ym = trimmed.match(/^(\d{4})-(\d{1,2})$/);
  if (ym) {
    const year = ym[1];
    const monthIdx = Math.min(11, Math.max(0, parseInt(ym[2], 10) - 1));
    switch (format) {
      case 'MMM YYYY':
        return `${SHORT_MONTHS[monthIdx]} ${year}`;
      case 'MM/YYYY':
        return `${String(monthIdx + 1).padStart(2, '0')}/${year}`;
      case 'MMMM YYYY':
        return `${LONG_MONTHS[monthIdx]} ${year}`;
      case 'YYYY':
        return year;
    }
  }

  // Match YYYY only
  if (/^\d{4}$/.test(trimmed)) return trimmed;

  // Fallback for freeform text
  return trimmed;
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  current: boolean,
  format: DateFormat,
): string {
  const start = formatResumeDate(startDate, format);
  const end = current ? 'Present' : formatResumeDate(endDate, format);
  if (start && end) return `${start} - ${end}`;
  return start || end || '';
}
