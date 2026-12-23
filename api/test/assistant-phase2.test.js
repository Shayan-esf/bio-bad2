import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyAssistantIntent } from '../modules/assistant/context/intent.js';
import { extractDurableMemoryPatch, formatMemoryBlock, normalizeMemory } from '../modules/assistant/context/memory-store.js';
import { assessDataConfidence, buildContextPacket, estimatePersianTokens } from '../modules/assistant/context/packet-builder.js';
import { buildRagPrompt } from '../modules/assistant/rag/orchestrator.js';

test('Phase 2: classifyAssistantIntent detects report periods and fatigue-during-workout context needs', () => {
  const report = classifyAssistantIntent('گزارش ماهانه پیشرفت تمرین منو بساز');
  assert.equal(report.intent, 'report');
  assert.equal(report.periodDays, 30);
  assert.equal(report.needs.tokenBudget, 3200);

  const swap = classifyAssistantIntent('دستگاه پرس سینه پره، جایگزین سریع چیه؟');
  assert.equal(swap.intent, 'swap');
  assert.equal(swap.needs.includeSwaps, true);
  assert.equal(swap.needs.includeHealthJson, false);

  const fatigueChest = classifyAssistantIntent('چرا امروز تو تمرین سینه بی‌حالم؟');
  assert.equal(fatigueChest.intent, 'recovery');
  assert.equal(fatigueChest.topic, 'chest');
  assert.equal(fatigueChest.needs.includeHealthJson, true);
  assert.equal(fatigueChest.needs.includeDailyLogsJson, true);
});

test('Phase 2: durable memory extraction, normalization, and formatting', () => {
  const patch = extractDurableMemoryPatch('من تو خونه فقط دمبل دارم و ۴۵ دقیقه وقت دارم، مرحله‌ای بگو');
  assert.equal(patch.trainingEnv, 'home');
  assert.deepEqual(patch.equipment, ['dumbbell']);
  assert.equal(patch.sessionMinutes, 45);
  assert.equal(patch.preferredStyle, 'step_by_step');

  const mem = normalizeMemory({ ...patch, injuries: ['lower_back'], updatedAt: '2026-12-23T10:00:00Z' });
  const block = formatMemoryBlock(mem);
  assert.match(block, /خانه/);
  assert.match(block, /۴۵|45/);
  assert.match(block, /مرحله‌به‌مرحله/);
  assert.match(block, /lower_back/);
});

test('Phase 2: context packet enforces token budget while retaining priority <= 20 sections', () => {
  const packet = buildContextPacket({
    tokenBudget: 120,
    sections: [
      { id: 'science', priority: 50, text: 'علم تمرین '.repeat(120) },
      { id: 'memory', priority: 10, text: 'محیط تمرین: خانه' },
      { id: 'user_data', priority: 20, text: 'باتری ریکاوری: ۸۰٪' }
    ]
  });

  assert.ok(packet.includedSections.includes('memory'));
  assert.ok(packet.includedSections.includes('user_data'));
  assert.ok(packet.trimmedSections.some(x => x.startsWith('science:')));
  assert.ok(estimatePersianTokens(packet.augmentedContext) > 0);
});

test('Phase 2: buildRagPrompt returns confidence, dataGaps, sources, and intentInfo', () => {
  const rag = buildRagPrompt({
    uid: null,
    message: 'گزارش هفتگی تمرین منو بده',
    clientContext: {
      battery: 72,
      sleepHours: null,
      workouts: [{ d: '2026-12-22', exercises: [] }],
      routines: [{ name: 'بالاتنه', exercises: [] }]
    }
  });

  assert.equal(rag.intentInfo.intent, 'report');
  assert.equal(rag.confidence.level, 'medium');
  assert.ok(rag.confidence.dataGaps.some(g => g.includes('خواب')));
  assert.ok(rag.sources.some(s => s.type === 'workouts'));
  assert.ok(rag.estimatedTokens > 0);
});
