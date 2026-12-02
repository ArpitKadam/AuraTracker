// Run: node scripts/check-load.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { defaultBar, formatLoad, loadMode, platesPerSide, stepKg } from '../src/fitness/load.ts';

assert.equal(loadMode({ equipment: 'dumbbell' }), 'pair');
assert.equal(loadMode({ equipment: 'ez-bar' }), 'bar');
assert.equal(loadMode({ equipment: 'cable' }), 'single');
assert.equal(loadMode({ equipment: 'dumbbell', load: 'single' }), 'single');
assert.equal(stepKg('pair', 2.5), 5);
assert.equal(stepKg('bar', 2.5), 2.5);
assert.equal(defaultBar('barbell', 'lb'), 45);
assert.equal(platesPerSide(20, 20), 0);
assert.equal(platesPerSide(10, 20), 0);
assert.equal(formatLoad(30, 'pair', 'kg'), '2 × 15 kg');
assert.equal(formatLoad(30, 'sides', 'kg'), '15 kg per side');
assert.equal(formatLoad(60, 'bar', 'kg', 20), '60 kg (20 bar + 20 per side)');
assert.equal(formatLoad(20, 'bar', 'kg', 20), '20 kg (20 bar + 0 per side)');
assert.equal(formatLoad(25, 'single', 'kg'), '25 kg');

// The classification on must-have exercises that must not drift (needs the built catalog).
const catalog = JSON.parse(readFileSync(new URL('../assets/catalog/catalog.json', import.meta.url), 'utf8')) as (Parameters<typeof loadMode>[0] & { name: string; curated: number | null })[];
for (const [name, mode] of [
  ['Flat Barbell Bench Press', 'bar'],
  ['Smith Machine Squats', 'bar'],
  ['Flat Dumbbell Bench Press', 'pair'],
  ['Single Arm Rows', 'single'],
  ['Chest Cable Fly: Mid Cable Fly', 'sides'],
  ['Cable Straight Bar Triceps Press Down', 'single'],
]) {
  const e = catalog.find((c) => c.name === name && c.curated !== null);
  assert.ok(e, `${name} is not in the catalog`);
  assert.equal(loadMode(e), mode, name);
}
console.log('load ok');
