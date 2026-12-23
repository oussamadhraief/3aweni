import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cn, formatCurrency, formatRelativeTime, truncate } from './utils';

test('cn resolves conflicting Tailwind utility classes and filters false values', () => {
  assert.equal(cn('px-2', false, 'px-4', { 'text-sm': true }), 'px-4 text-sm');
});

test('formats Tunisian dinars as whole-number currency by default', () => {
  assert.equal(formatCurrency(1250), new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'TND', maximumFractionDigits: 0,
  }).format(1250));
});

test('formats relative time and handles missing values', () => {
  assert.equal(formatRelativeTime(null), '—');
  assert.equal(formatRelativeTime(new Date(Date.now() - 2 * 60 * 60 * 1000)), '2 hours ago');
});

test('truncates using the configured maximum length', () => {
  assert.equal(truncate('abcd', 4), 'abcd');
  assert.equal(truncate('abcde', 4), 'abc…');
  assert.equal(truncate('abcde', 1), '…');
});
