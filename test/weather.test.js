import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/weather.js';
import { THEMES } from '../src/themes.js';
import { KINDS } from '../src/backdrop.js';

test('the weather for a round comes from its seed unless the player picks one', () => {
  assert.equal(W.weatherFor(5, 'rain').id, 'rain'); assert.equal(W.weatherFor(5, 'nonsense').id, W.weatherFor(5, 'auto').id);
  assert.equal(W.weatherFor(123456, 'auto').id, W.weatherFor(123456, 'auto').id);
  const n = { clear: 0, overcast: 0, mist: 0, rain: 0 }; for (let s = 1; s <= 2000; s++) n[W.weatherFor(s * 7919, 'auto').id]++;
  assert.ok(n.clear > n.overcast && n.overcast > n.rain * 0.9 && n.rain > 100, JSON.stringify(n));
});

test('weather dims the sun, tints the light and pulls the fog in', () => {
  const light = { tint: [1, 0.9, 0.8], sun: 1, ambient: 1, low: 1 }, l = W.withWeather(light, W.WEATHER.rain);
  assert.ok(l.sun < 0.4 && l.tint[0] < 1 && l.tint[2] < 0.8 && l.low === 1);
  assert.deepEqual(W.withWeather(light, W.WEATHER.clear).tint, [1, 0.9, 0.8]);
  const [n, f] = W.fogRange(170, 600, W.WEATHER.mist); assert.ok(n >= 12 && f < 600 * 0.4);
  assert.ok(W.WEATHER.rain.rain === 1 && W.WEATHER.clear.rain === 0);
});

test('rain falls, slants and wraps inside its box', () => {
  const d = W.makeRain(50); for (let i = 0; i < 600; i++) W.rainStep(d, 1 / 30);
  assert.ok(d.every((p) => p.y >= 0 && p.y <= 40 && Math.abs(p.x) <= 35.01 && Math.abs(p.z) <= 35.01));
});

test('every theme names a backdrop that exists', () => { for (const t of Object.values(THEMES)) assert.ok(KINDS.includes(t.backdrop), t.id); });
