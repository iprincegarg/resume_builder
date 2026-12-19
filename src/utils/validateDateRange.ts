export interface DateRangeValidation {
  valid: boolean;
  error?: string;
}

function parseYM(raw: string): { year: number; month: number } | null {
  const trimmed = (raw || '').trim();
  const ym = trimmed.match(/^(\d{4})-(\d{1,2})$/);
  if (ym) {
    return { year: parseInt(ym[1], 10), month: parseInt(ym[2], 10) };
  }
  const y = trimmed.match(/^(\d{4})$/);
  if (y) {
    return { year: parseInt(y[1], 10), month: 1 };
  }
  return null;
}

/**
 * Validates that End Date is not earlier than Start Date (checks year first, then month if same year).
 */
export function validateDateRange(
  startDate: string,
  endDate: string,
  current: boolean,
): DateRangeValidation {
  if (current) return { valid: true };
  if (!startDate || !endDate) return { valid: true };

  const start = parseYM(startDate);
  const end = parseYM(endDate);
  if (!start || !end) return { valid: true };

  if (end.year < start.year) {
    return {
      valid: false,
      error: `End year (${end.year}) cannot be earlier than start year (${start.year}).`,
    };
  }

  if (end.year === start.year && end.month < start.month) {
    return {
      valid: false,
      error: `End month cannot be earlier than start month in ${start.year}.`,
    };
  }

  return { valid: true };
}
