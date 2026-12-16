import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults and empty credentials', () => {
  assert.deepEqual(normalizeConfig(), { ...DEFAULT_CONFIG, email: '', password: '' });
});

test('normalizeConfig trims the email and coerces the interval', () => {
  const config = normalizeConfig({ email: ' a@b.c ', password: 'x', poll_frequency: '600' });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back on a bad interval', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 900);
});
