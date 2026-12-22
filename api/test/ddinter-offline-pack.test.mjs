import test from 'node:test';
import assert from 'node:assert/strict';
import { createInteractionIndex } from '../modules/medication/ddinter.js';
import { buildOfflineMedicationPack } from '../modules/medication/offline-pack.js';

test('DDInter loads all 8 categories (A, B, D, H, L, P, R, V) with complete=true and builds compact gzipped pack', async () => {
  const load = createInteractionIndex('/data');
  const index = await load();
  assert.ok(index, 'DDInter index should load from data/ddinter');
  assert.equal(index.complete, true, 'All 8 DDInter categories (A,B,D,H,L,P,R,V) must be present');
  assert.ok(index.drugs.size > 1000, `Expected >1000 drugs, got ${index.drugs.size}`);
  assert.ok(index.pairs.size > 50000, `Expected >50000 interaction pairs, got ${index.pairs.size}`);

  const pack = buildOfflineMedicationPack({ index });
  assert.ok(pack);
  assert.equal(pack.meta.complete, true);
  assert.ok(pack.meta.version.length === 12);
  assert.ok(pack.gzipBuffer.length < pack.jsonBuffer.length, 'Gzip buffer should be smaller than raw JSON');
  assert.ok(pack.gzipBuffer.length < 3 * 1024 * 1024, `Gzipped pack should stay compact (<3 MB), got ${pack.gzipBuffer.length}`);
});
