/**
 * Timezone-safe date utility functions for Nightingale Lodge.
 * Prevents UTC date shifts caused by .toISOString().split('T')[0],
 * ensuring booking dates are accurately recorded and displayed on the exact calendar day.
 */

/**
 * Formats a Date object to YYYY-MM-DD using local year, month, and day.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's local date formatted as YYYY-MM-DD.
 */
export function getTodayDateStr(): string {
  return formatLocalDate(new Date());
}

/**
 * Adds or subtracts days to a YYYY-MM-DD date string safely in local time.
 */
export function addDaysToDateStr(dateStr: string, days: number): string {
  if (!dateStr) return getTodayDateStr();
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const date = new Date(year, month, day + days);
  return formatLocalDate(date);
}

/**
 * Parses a YYYY-MM-DD string into a local Date object.
 */
export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return new Date();
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return new Date(year, month, day);
}

/**
 * Calculates number of nights between check-in and check-out date strings.
 */
export function calculateNightsBetween(checkInStr: string, checkOutStr: string): number {
  const inDate = parseLocalDate(checkInStr).getTime();
  const outDate = parseLocalDate(checkOutStr).getTime();
  return Math.max(1, Math.round((outDate - inDate) / (1000 * 60 * 60 * 24)));
}
