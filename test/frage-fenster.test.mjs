/*
	AI Raccoon (web/src/frage.js) fragt nie nach einem privaten Schluessel oder
	einer Seed Phrase. Jeder feste Text im Fenster, der davon spricht, muss
	verneinen. Die Antworten selbst kommen aus dem Katalog auf assecura.xyz und
	werden dort mit derselben Regel geprueft (scripts/frage-sicherheit.mjs).
*/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEED_WOERTER } from '../web/src/seed-woerter.js';

const quelle = readFileSync(new URL('../web/src/frage.js', import.meta.url), 'utf8');
const texte = [...quelle.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]);
const HEIKEL = /seed(?![-_]woerter)|mnemonic|privat\w*\s+schl(?:ü|ue)ssel|private key/i;
const NEIN = /\b(?:nie|niemals|kein\w*|nicht|niemand\w*)\b/i;

test('FRAGE-FENSTER kein fester Text fragt nach Seed Phrase oder privatem Schluessel', () => {
	const saetze = texte.flatMap((t) => t.split(/(?<=[.!?])\s+/)).filter((s) => HEIKEL.test(s));
	assert.ok(saetze.length >= 2, 'die Warnungen vor Seed Phrase und Schluessel muessen im Fenster stehen');
	for (const s of saetze) assert.match(s, NEIN, s);
});

test('FRAGE-FENSTER Seed Phrases und Schluessel werden vor dem Senden abgefangen', () => {
	assert.equal(SEED_WOERTER.size, 2048);
	assert.ok(['abandon', 'zoo', 'legal', 'winner'].every((w) => SEED_WOERTER.has(w)));
	assert.match(quelle, /var geheim = siehtNachSeed\(text\) \|\| /);
	assert.match(quelle, /if \(geheim \|\| PERSOENLICH\.some/);
	assert.match(quelle, /blase\(geheim \? /);
});
