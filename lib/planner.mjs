export const presets = {
  sleep: [0, 1, 2, 3, 4, 5, 6, 7],
  work: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16],
  always: Array.from({ length: 24 }, (_, i) => i),
};
export function normalizeHours(value) {
  return Array.isArray(value)
    ? [
        ...new Set(
          value.filter((v) => Number.isInteger(v) && v >= 0 && v < 24),
        ),
      ].sort((a, b) => a - b)
    : presets.work;
}
export function toggleHour(hours, hour) {
  return normalizeHours(
    hours.includes(hour) ? hours.filter((h) => h !== hour) : [...hours, hour],
  );
}
export function summarizeHours(hours) {
  const count = normalizeHours(hours).length;
  return { daily: count, weekly: count * 7, available: 24 - count };
}
export function scheduleSegments(value) {
  const hours = normalizeHours(value);
  const segments = [];
  for (let h = 0; h < 24; h++) {
    const idle = hours.includes(h);
    const last = segments.at(-1);
    if (last && last.idle === idle) last.end = h + 1;
    else segments.push({ start: h, end: h + 1, idle });
  }
  return segments;
}
