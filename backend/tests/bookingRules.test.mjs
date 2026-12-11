import test from 'node:test';
import assert from 'node:assert/strict';
import { hasEnoughSeats } from '../src/bookingRules.ts';

test('allows a booking when requested tickets equal available seats', () => {
  assert.equal(hasEnoughSeats(4, 4), true);
});

test('rejects a booking when requested tickets exceed available seats', () => {
  assert.equal(hasEnoughSeats(5, 4), false);
});

test('allows a booking when seats remain after booking', () => {
  assert.equal(hasEnoughSeats(2, 4), true);
});
