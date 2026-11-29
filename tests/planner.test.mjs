import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeHours,
  presets,
  summarizeHours,
  toggleHour,
} from "../lib/planner.mjs";
test("sleep, work, and always presets give correct weekly availability", () => {
  assert.deepEqual(summarizeHours(presets.sleep), {
    daily: 8,
    weekly: 56,
    available: 16,
  });
  assert.deepEqual(summarizeHours(presets.work), {
    daily: 16,
    weekly: 112,
    available: 8,
  });
  assert.deepEqual(summarizeHours(presets.always), {
    daily: 24,
    weekly: 168,
    available: 0,
  });
});
test("untrusted persisted data is bounded, unique, and sorted", () => {
  assert.deepEqual(
    normalizeHours([4, 4, -1, 24, "2", 1.5, null, 0, 23]),
    [0, 4, 23],
  );
  assert.deepEqual(normalizeHours({ hours: 25 }), presets.work);
  assert.deepEqual(normalizeHours([]), []);
});
test("hour toggling is reversible and does not mutate shared presets", () => {
  const before = [...presets.sleep];
  const next = toggleHour(presets.sleep, 8);
  assert.equal(next.length, 9);
  assert.deepEqual(toggleHour(next, 8), before);
  assert.deepEqual(presets.sleep, before);
});
