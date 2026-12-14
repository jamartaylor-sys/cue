// Date helpers. Due dates are stored as local "YYYY-MM-DD" strings ("date keys"),
// which avoids time-zone surprises and lets us compare dates as plain strings.

const DAY_MS = 86_400_000;
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Format a Date as a local "YYYY-MM-DD" key. */
export function toDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Turn a "YYYY-MM-DD" key back into a local Date (midnight). */
export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** True when the value is a real calendar date in "YYYY-MM-DD" form. */
export function isDateKey(value) {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) return false;
  return toDateKey(parseDateKey(value)) === value;
}

/** Whole days from one key to another (positive when `toKey` is later). */
export function daysBetween(fromKey, toKey) {
  return Math.round((parseDateKey(toKey) - parseDateKey(fromKey)) / DAY_MS);
}

export function addDays(key, amount) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function formatShortDate(key, todayKey) {
  const sameYear = key.slice(0, 4) === todayKey.slice(0, 4);
  return parseDateKey(key).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

/** Human-friendly description of a due date relative to today. */
export function describeDueDate(key, todayKey) {
  const diff = daysBetween(todayKey, key);
  let label;
  if (diff === 0) label = 'Today';
  else if (diff === 1) label = 'Tomorrow';
  else if (diff === -1) label = 'Yesterday';
  else if (diff > 1 && diff < 7) label = parseDateKey(key).toLocaleDateString(undefined, { weekday: 'long' });
  else label = formatShortDate(key, todayKey);

  return { label, diff, isOverdue: diff < 0, isToday: diff === 0 };
}
