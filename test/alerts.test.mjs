import test from 'node:test';
import assert from 'node:assert/strict';
import { dueThreshold, formatExpiryAlert } from '../src/alerts.mjs';

const DAY = 86_400_000;
const NOW = Date.parse('2026-08-13T08:00:00.000Z');

test('dueThreshold respects each wallet selection', () => {
	assert.equal(dueThreshold(new Date(NOW + 6 * DAY).toISOString(), NOW, [30, 7, 1, 0]), 7);
	assert.equal(dueThreshold(new Date(NOW + 6 * DAY).toISOString(), NOW, [3, 1, 0]), null);
	// NOW ist 10:00 in Wien; +12 h ist 22:00 desselben Tages, also Ablauftag.
	assert.equal(dueThreshold(new Date(NOW + DAY / 2).toISOString(), NOW, [1, 0]), 0);
});

test('dueThreshold: der Ablauftag greift beim taeglichen Lauf', () => {
	// Lauf 08:00 UTC = 10:00 Wien. Ablauf heute 23:30 Wien.
	const heuteAbend = '2026-08-13T21:30:00.000Z';
	assert.equal(dueThreshold(heuteAbend, NOW, [0]), 0, 'nur Ablauftag gewaehlt');
	assert.equal(dueThreshold(heuteAbend, NOW, [1, 3]), 1, 'ohne Ablauftag greift 1 Tag');
	// Ablauf morgen 18:00 Wien: Stufe 1, nicht 0.
	assert.equal(dueThreshold('2026-08-14T16:00:00.000Z', NOW, [0, 1]), 1);
	assert.equal(dueThreshold('2026-08-14T16:00:00.000Z', NOW, [0]), null);
	// Bereits abgelaufen: keine Warnung.
	assert.equal(dueThreshold('2026-08-13T07:00:00.000Z', NOW, [0, 1]), null);
	// Kalendertage, nicht Stunden: in 7 Tagen um 23:00 Wien zaehlt als 7.
	assert.equal(dueThreshold('2026-08-20T21:00:00.000Z', NOW, [7, 14]), 7);
});

test('dueThreshold: Kalendertag in Wien auch ueber Mitternacht UTC', () => {
	// 23:30 UTC am 13.08. ist in Wien schon der 14.08.
	const spaet = Date.parse('2026-08-13T23:30:00.000Z');
	assert.equal(dueThreshold('2026-08-14T20:00:00.000Z', spaet, [0]), 0);
});

test('expiry messages include cover identity and selected threshold', () => {
	const text = formatExpiryAlert({ coverId: 42, productId: 1, productName: 'Aave v3', amount: '15000', asset: { symbol: 'USDC' }, endsAt: new Date(NOW + 7 * DAY).toISOString() }, 7, 'de');
	assert.match(text, /Cover: #42/);
	assert.match(text, /7 Tage/);
	assert.match(text, /15(?:\.|\s| )000 USDC/);
});
