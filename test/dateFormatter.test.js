// -----------------------------------------------------------------------------
// Date formatters are created once and reused: a new Intl.DateTimeFormat at
// every call keeps native memory, freed too late for a small container.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clockTime, localHour } from '../src/pacing.js';

const START = Date.parse('2026-10-14T12:05:00.000Z');
const HOUR = 3_600_000;

/** How many formatters `run` creates over 200 calls, one hour apart. */
function created(run) {
  const Original = Intl.DateTimeFormat;
  let count = 0;
  Intl.DateTimeFormat = class extends Original {
    constructor(...args) {
      super(...args);
      count += 1;
    }
  };
  try {
    for (let i = 0; i < 200; i += 1) run(START + i * HOUR);
  } finally {
    Intl.DateTimeFormat = Original;
  }
  return count;
}

test('the hour of the active period', () => {
  const count = created((at) => localHour(at, 'Europe/Paris'));
  assert.ok(count <= 1, `${count} formatters created`);
});

test('the times shown', () => {
  const count = created((at) => clockTime(at, 'Europe/Paris'));
  assert.ok(count <= 1, `${count} formatters created`);
});

test('an unknown time zone still falls back on UTC, a known one is right', () => {
  assert.equal(clockTime(START, 'Not/AZone'), '12:05');
  assert.equal(clockTime(START, 'Europe/Paris'), '14:05');
  assert.equal(clockTime(START, 'Asia/Tokyo'), '21:05');
});
