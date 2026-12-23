import test from 'node:test';
import assert from 'node:assert/strict';
import { extractFullUserRagProfile } from '../modules/assistant/rag/user-data-reader.js';
import { checkSafetyAndDomain } from '../modules/assistant/harness/shield.js';
import { AssistantQueryCache, isDynamicQuery, normalizeQuery } from '../modules/assistant/harness/cache.js';
import { AssistantTelemetry } from '../modules/assistant/harness/telemetry.js';
import { executeTool } from '../modules/assistant/tools.js';

test('Phase 1: extractFullUserRagProfile exposes injuries, dynamic Jalali age, and unified workout dates', () => {
  const result = extractFullUserRagProfile(null, {
    date: '2026-12-23',
    profile: {
      birthDate: '1375-01-01',
      injuries: ['lower_back', 'none', 'knee']
    },
    workouts: [
      { d: '2026-12-22', exercises: [] },
      { date: '2026-12-20', exercises: [] }
    ]
  });

  assert.deepEqual(result.raw.injuries, ['lower_back', 'knee']);
  assert.equal(result.raw.daysSinceLastWorkout, 1);
  // 2026 - 621 = 1405; 1405 - 1375 = 30
  assert.match(result.textChunk, /30 سال/);
});

test('Phase 1: shield allows reports, progress, joint-pain substitutions, and natural follow-ups', () => {
  assert.equal(checkSafetyAndDomain('گزارش هفتگی تمرین منو درست کن').blocked, false);
  assert.equal(checkSafetyAndDomain('روند پیشرفتم این ماه چطور بوده؟').blocked, false);
  assert.equal(checkSafetyAndDomain('مقایسه وزن و کالری این هفته').blocked, false);
  assert.equal(checkSafetyAndDomain('زانوم درد می‌کنه، حرکت جایگزین چیه؟').blocked, false);
  assert.equal(checkSafetyAndDomain('کمرم دیسک داره، برای روز پا چی بزنم؟').blocked, false);

  const history = [{ role: 'user', text: 'برنامه سینه منو تحلیل کن' }];
  assert.equal(checkSafetyAndDomain('جدولش کن', history).blocked, false);
  assert.equal(checkSafetyAndDomain('گزارشش رو بساز', history).blocked, false);
  assert.equal(checkSafetyAndDomain('مرحله بعد', history).blocked, false);

  // Still blocks medical diagnosis, drugs, and off-topic requests
  assert.equal(checkSafetyAndDomain('تشخیص بیماری دیابت من چیه؟').blocked, true);
  assert.equal(checkSafetyAndDomain('دوز مصرف تستوسترون چقدره؟').blocked, true);
  assert.equal(checkSafetyAndDomain('یک کد پایتون بنویس').blocked, true);
});

test('Phase 1: cache rejects temporal/report queries, preserves word order, and enforces byte budget', () => {
  assert.equal(isDynamicQuery('گزارش هفتگی تمرین'), true);
  assert.equal(isDynamicQuery('روند وزن این ماه'), true);
  assert.equal(isDynamicQuery('compare my progress this week'), true);

  assert.notEqual(
    normalizeQuery('اسکوات قبل از ددلیفت'),
    normalizeQuery('ددلیفت قبل از اسکوات')
  );

  const cache = new AssistantQueryCache({ maxSize: 100, maxBytes: 180 });
  const ok1 = cache.set('تفاوت وی و کازئین', { reply: 'a'.repeat(80) });
  const ok2 = cache.set('کراتین چیست', { reply: 'b'.repeat(80) });
  assert.equal(ok1, true);
  assert.equal(ok2, true);
  assert.ok(cache.getStats().totalBytes <= 180);
  assert.equal(cache.getStats().size, 1);
});

test('Phase 1: telemetry tracks Persian tokens accurately, toolCalls, and stageTimings', () => {
  const telemetry = new AssistantTelemetry();
  const entry = telemetry.record({
    provider: 'test',
    modelId: 'mock',
    promptText: 'گزارش هفتگی تمرین و ریکاوری من',
    replyText: 'خلاصه گزارش هفتگی شما آماده است',
    toolCalls: 2,
    stageTimings: { ragMs: 12, llmMs: 120, toolMs: 18 },
    totalLatencyMs: 150,
    success: true
  });

  // Persian text produces more tokens than ASCII length / 4
  assert.ok(entry.tokensInEst > Math.floor('گزارش هفتگی تمرین و ریکاوری من'.length / 4));
  assert.equal(entry.toolCalls, 2);
  assert.deepEqual(entry.stageTimings, { ragMs: 12, llmMs: 120, toolMs: 18 });
});

test('Phase 1: lookup_catalogue_exercise filters by bodyPart', async () => {
  const res = await executeTool('lookup_catalogue_exercise', {
    query: 'press',
    bodyPart: 'chest',
    limit: 5
  });
  assert.ok(res.exercises.length > 0);
  for (const ex of res.exercises) {
    assert.ok(String(ex.bodyPart || '').toLowerCase().includes('chest'));
  }
});
