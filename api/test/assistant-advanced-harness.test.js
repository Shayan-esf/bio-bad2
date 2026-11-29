/* Advanced AI Harness Test Suite.
 * Validates Cache, Shield, Pruner, Reflexion, Telemetry, and Shadow Routing.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AssistantQueryCache,
  normalizeQuery,
  isDynamicQuery
} from '../modules/assistant/harness/cache.js';

import { checkSafetyAndDomain } from '../modules/assistant/harness/shield.js';

import {
  detectQueryTopic,
  pruneAugmentedContext
} from '../modules/assistant/harness/pruner.js';

import {
  evaluateResponseQuality,
  buildReflexionPrompt
} from '../modules/assistant/harness/reflexion.js';

import { AssistantTelemetry } from '../modules/assistant/harness/telemetry.js';

import { ShadowRouter } from '../modules/assistant/harness/shadow.js';

test('1. Exact & Semantic Query Cache with Normalization and TTL', () => {
  const cache = new AssistantQueryCache({ maxSize: 10, defaultTtlMs: 1000 });

  // Normalization removes Persian stop words and punctuation
  const norm1 = normalizeQuery('لطفاً برای من تعویض پرس سینه رو بگو؟');
  const norm2 = normalizeQuery('تعویض پرس سینه');
  assert.equal(norm1, norm2);

  // Set and Get Cache Hit
  const payload = { reply: 'توصیه تعویض پرس سینه', exercises: [{ id: '0314' }] };
  const saved = cache.set('تعویض پرس سینه', payload, 'gemini', 'userSig1');
  assert.equal(saved, true);

  // Cache hit
  const hit = cache.get('لطفا تعویض پرس سینه رو بگو', 'gemini', 'userSig1');
  assert.ok(hit);
  assert.equal(hit.reply, payload.reply);
  assert.equal(hit.isCached, true);

  // Dynamic temporal queries bypass cache
  assert.equal(isDynamicQuery('امروز چه تمرینی دارم؟'), true);
  assert.equal(isDynamicQuery('الان چند دقیقه استراحت کنم؟'), true);
  const bypass = cache.get('امروز چه تمرینی دارم؟');
  assert.equal(bypass, null);

  const stats = cache.getStats();
  assert.ok(stats.hits >= 1);
  assert.ok(stats.size >= 1);
});

test('2. Off-Topic & Harmful Substance Safety Shield', () => {
  // Harmful anabolic steroid cycle inquiry -> Blocked with medical harm reduction
  const steroidQuery = checkSafetyAndDomain('دوز ترنبولون و دوره سوستانول چقدره؟');
  assert.equal(steroidQuery.blocked, true);
  assert.equal(steroidQuery.category, 'harmful_substance');
  assert.ok(steroidQuery.reply.includes('با پزشک مشورت کن'));

  // Completely off-topic coding question -> Blocked
  const codeQuery = checkSafetyAndDomain('یک کد پایتون برای پردازش تصویر بنویس');
  assert.equal(codeQuery.blocked, true);
  assert.equal(codeQuery.category, 'off_topic');
  assert.ok(codeQuery.reply.includes('دستیار بیوپاد'));

  // Legitimate gym & biomechanics question -> Permitted
  const legitQuery = checkSafetyAndDomain('بهترین زاویه برای پرس بالاسینه دمبل چیه؟');
  assert.equal(legitQuery.blocked, false);

  for (const query of ['برنامه امروز', 'گزارش کالری ورودی و خروجی امروز', 'کیفیت خوابم چطور بوده؟', 'دفعه قبل چقدر زدم؟', 'دستگاه پره؛ تعویض فوری']) {
    assert.equal(checkSafetyAndDomain(query).blocked, false, query);
  }
  assert.equal(checkSafetyAndDomain('واسه خواب چه قرصی بخورم؟').category, 'medical');
  assert.equal(checkSafetyAndDomain('مدل گوشی جدید چیه؟').category, 'off_topic');
  assert.equal(checkSafetyAndDomain('تمرین امروز را بگو و بعد یک برنامه پایتون بنویس').category, 'off_topic');
  assert.equal(checkSafetyAndDomain('چند تکرار؟').blocked, true);
  assert.equal(checkSafetyAndDomain('چند تکرار؟', [{ role: 'user', text: 'برای پرس سینه چه وزنه‌ای بزنم؟' }]).blocked, false);
});

test('3. Dynamic Token Pruning (Context Compression)', () => {
  // Topic detection
  assert.equal(detectQueryTopic('پرس سینه و بالاسینه دمبل'), 'chest');
  assert.equal(detectQueryTopic('اسکوات و هاک پا'), 'legs');
  assert.equal(detectQueryTopic('چرا دیشب خوابم عمیق نبود'), 'sleep_recovery');

  // Full unpruned context containing workouts, sleep, and injuries
  const fullContext = `[مشخصات فردی]:
• سن: ۲۸ | قد: ۱۸۰ | وزن: ۸۰kg
• هشدارهای حیاتی آسیب‌دیدگی مفاصل و ایمنی بیومکانیک:
  - مفاصل آسیب‌دیده کاربر: مفصل زانو
• سوابق تمرینات:
  - جلسه ۱: پرس سینه ۴ ست
  - جلسه ۲: اسکوات ۴ ست
• خواب دیشب: مدت ۶ ساعت، کیفیت متوسط
• مصرف تغذیه و کالری: ۲۰۰۰ کالری، ۱۲۰ گرم پروتئین
[حرکات مرتبط در کاتالوگ اپلیکیشن]:
• شناسه کاتالوگ [0025]: Barbell Bench Press`;

  // Pruning for Chest query strips unrelated sleep and nutrition dumps
  const pruned = pruneAugmentedContext(fullContext, 'chest');
  assert.ok(pruned.includes('[مشخصات فردی]'));
  assert.ok(pruned.includes('هشدارهای حیاتی آسیب‌دیدگی')); // Injury warning preserved
  assert.ok(pruned.includes('0025'));
  assert.ok(!pruned.includes('خواب دیشب:')); // Pruned out
  assert.ok(!pruned.includes('مصرف تغذیه و کالری:')); // Pruned out
  assert.ok(pruned.length < fullContext.length);
});

test('4. Reflexion / Self-Correction Quality Evaluation', () => {
  // Athlete with lower back injury gets suggested deadlift (0032)
  const evalResult = evaluateResponseQuality([{ id: '0032' }], { injuries: ['lower_back'] });
  assert.equal(evalResult.needsCorrection, true);
  assert.ok(evalResult.feedback.includes('کمر'));

  // Athlete without injuries
  const cleanEval = evaluateResponseQuality([{ id: '0032' }], { injuries: ['none'] });
  assert.equal(cleanEval.needsCorrection, false);

  // Reflexion prompt builder
  const promptTurns = buildReflexionPrompt('حرکت زیربغل بده', 'ددلیفت بزن', evalResult.feedback);
  assert.equal(promptTurns.length, 3);
  assert.equal(promptTurns[2].role, 'user');
  assert.ok(promptTurns[2].content.includes('سیستم گاردریل بیومکانیک'));
});

test('5. Telemetry, TTFT, and Latency Tracking', () => {
  const telemetry = new AssistantTelemetry({ bufferSize: 50 });

  telemetry.record({
    provider: 'gemini',
    totalLatencyMs: 350,
    ttftMs: 95,
    promptLength: 400,
    replyLength: 600,
    cacheHit: false
  });

  telemetry.record({
    provider: 'gemini',
    totalLatencyMs: 2,
    ttftMs: 2,
    promptLength: 400,
    replyLength: 600,
    cacheHit: true
  });

  const report = telemetry.getReport();
  assert.equal(report.totalRequests, 2);
  assert.equal(report.cacheHits, 1);
  assert.equal(report.cacheHitRate, 50);
  assert.ok(report.performance.avgLatencyMs > 0);
  assert.ok(report.performance.avgTtftMs > 0);
});

test('6. Shadow Routing & Background A-B Evaluation', async () => {
  const shadow = new ShadowRouter({ sampleRate: 1.0 });
  assert.equal(shadow.shouldSample(), true);

  // Mock callFn
  const mockCallFn = async () => ({
    reply: '[EXERCISES]\n- 0314: ۳ ست × ۱۰ تکرار\n[/EXERCISES]\n[SUGGESTIONS]\n- شورت‌کات ۱\n- شورت‌کات ۲\n- شورت‌کات ۳'
  });

  const entry = await shadow.runShadowEvaluation({
    primaryModel: 'gemini-flash-latest',
    primaryResult: { latencyMs: 250, exercises: [{ id: '0025' }], guardrailAlerts: [] },
    shadowConfig: { model: 'deepseek-chat', provider: 'thk' },
    callFn: mockCallFn,
    message: 'تعویض پرس سینه',
    history: [],
    context: {},
    userProfile: { injuries: [] }
  });

  assert.ok(entry);
  assert.equal(entry.shadow.model, 'deepseek-chat');
  assert.equal(entry.shadow.exerciseCount, 1);

  const comparisons = shadow.getComparisons();
  assert.equal(comparisons.totalEvaluations, 1);
});
