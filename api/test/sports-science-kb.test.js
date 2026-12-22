import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPORTS_SCIENCE_KB,
  searchSportsScienceKB,
  getSportsScienceKnowledgeChunk,
} from '../modules/assistant/rag/knowledge-retriever.js';
import { getSportsScienceEntry } from '../modules/assistant/rag/sports-science-kb.js';
import { generateLocalAssistantResponse } from '../modules/assistant/local/replies.js';
import { assistantRoutes } from '../modules/assistant/routes.js';

function invokeRoute(handler, url) {
  return new Promise((resolve) => {
    const req = { url, headers: {} };
    const res = {};
    const json = (_res, status, body) => resolve({ status, body });
    handler(req, res, json);
  });
}

test('SPORTS_SCIENCE_KB has 14 complete entries with protocol, caution, and citations', () => {
  assert.equal(SPORTS_SCIENCE_KB.length, 14);
  for (const entry of SPORTS_SCIENCE_KB) {
    assert.ok(entry.id, 'entry has id');
    assert.ok(entry.titleFa, 'entry has Persian title');
    assert.ok(entry.citation, 'entry has real citation');
    assert.ok(entry.summaryFa.length > 40, 'entry has concise summary');
    assert.ok(entry.protocolFa.length > 30, 'entry has actionable protocol');
    assert.ok(entry.cautionFa.length > 25, 'entry has honest caution');
    assert.ok(['strong', 'moderate'].includes(entry.evidenceLevel), 'entry has valid evidence level');
  }
  assert.equal(getSportsScienceEntry('creatine_monohydrate')?.id, 'creatine_monohydrate');
  assert.equal(getSportsScienceEntry('non_existent'), null);
});

test('searchSportsScienceKB retrieves relevant Persian and English sports science topics', () => {
  const caffeine = searchSportsScienceKB('کافئین قبل از تمرین چه زمانی بخورم؟');
  assert.ok(caffeine.length >= 1);
  assert.equal(caffeine[0].id, 'caffeine_timing');

  const creatine = searchSportsScienceKB('آیا کراتین نیاز به بارگیری دارد؟');
  assert.equal(creatine[0].id, 'creatine_monohydrate');

  const volume = searchSportsScienceKB('حجم هفتگی مناسب هایپرتروفی و اسپلیت PPL');
  assert.equal(volume[0].id, 'hypertrophy_volume_frequency');

  const protein = searchSportsScienceKB('protein intake per kg for muscle');
  assert.equal(protein[0].id, 'protein_intake_distribution');

  assert.deepEqual(searchSportsScienceKB(''), []);
});

test('getSportsScienceKnowledgeChunk returns cited formatted block with protocol and caution', () => {
  const chunk = getSportsScienceKnowledgeChunk('بهترین زمان استراحت بین ست برای قدرت');
  assert.ok(chunk.includes('پروتکل عملی:'));
  assert.ok(chunk.includes('احتیاط:'));
  assert.ok(chunk.includes('منبع:'));
  assert.equal(getSportsScienceKnowledgeChunk('سلام خوبی'), '');
});

test('generateLocalAssistantResponse answers scientific questions without LLM tokens', () => {
  const res = generateLocalAssistantResponse('تداخل هوازی و بدنسازی چطور مدیریت می‌شود؟');
  assert.equal(res.isUnhandled, undefined);
  assert.equal(res.source, 'sports-science-kb');
  assert.ok(Array.isArray(res.citations) && res.citations.length >= 1);
  assert.ok(res.reply.includes('Schumann'));
});

test('GET /api/assistant/knowledge supports id, q, category, limit clamping, and 404', async () => {
  let lastCall = null;
  const routes = assistantRoutes({
    json: (_res, status, body) => { lastCall = { status, body }; },
    readSession: () => null,
    readBody: async () => ({}),
    readHealthStore: () => null,
  });
  const handler = routes['GET /api/assistant/knowledge'];
  assert.ok(typeof handler === 'function');

  await handler({ url: '/api/assistant/knowledge?id=caffeine_timing' }, {});
  assert.equal(lastCall.status, 200);
  assert.equal(lastCall.body.items[0].id, 'caffeine_timing');
  assert.ok(lastCall.body.items[0].protocolFa);

  await handler({ url: '/api/assistant/knowledge?id=does_not_exist' }, {});
  assert.equal(lastCall.status, 404);
  assert.equal(lastCall.body.ok, false);

  await handler({ url: '/api/assistant/knowledge?category=supplements&limit=2' }, {});
  assert.equal(lastCall.status, 200);
  assert.equal(lastCall.body.items.length, 2);
  assert.ok(lastCall.body.items.every(i => i.category === 'supplements'));

  await handler({ url: '/api/assistant/knowledge?q=' + encodeURIComponent('کراتین') }, {});
  assert.equal(lastCall.status, 200);
  assert.equal(lastCall.body.items[0].id, 'creatine_monohydrate');
});
