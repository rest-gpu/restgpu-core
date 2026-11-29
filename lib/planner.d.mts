export const presets: { sleep: number[]; work: number[]; always: number[] };
export function normalizeHours(value: unknown): number[];
export function toggleHour(hours: number[], hour: number): number[];
export function summarizeHours(hours: number[]): {
  daily: number;
  weekly: number;
  available: number;
};
export function scheduleSegments(
  value: number[],
): { start: number; end: number; idle: boolean }[];
