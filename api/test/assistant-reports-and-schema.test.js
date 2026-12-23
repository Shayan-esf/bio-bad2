import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResponseEnvelope } from '../modules/assistant/response-schema.js';
import { parseReplyAndSuggestions } from '../modules/assistant/turn-parse.js';
import { generateStructuredReport, isExplicitReportRequest } from '../modules/assistant/reports/report-engine.js';
import { executeTool } from '../modules/assistant/tools.js';
import { processAssistantChat, streamAssistantChat } from '../modules/assistant/engine.js';
import { evaluateNumericGrounding } from '../modules/assistant/harness/reflexion.js';

test('Phase 3: buildResponseEnvelope sanitizes blocks, stages, and multiple actions', () => {
  const env = buildResponseEnvelope({
    kind: 'report',
    reply: '## گزارش هفتگی\nدر ۷ روز اخیر ۴ جلسه تمرین ثبت شده است.',
    blocks: [
      { type: 'kpi_grid', items: [{ label: 'جلسات', value: '4' }] },
      { type: 'unknown_widget', items: [] },
      { type: 'checklist', items: ['گام اول', { text: 'گام دوم', done: true }] }
    ],
    actions: [
      { type: 'start_rest', value: '90', label: 'شروع استراحت' },
      { type: 'log_water', value: '300', label: 'ثبت آب' },
      { type: 'start_rest', value: '90', label: 'شروع استراحت' }
    ]
  });

  assert.equal(env.kind, 'report');
  assert.equal(env.blocks.length, 2);
  assert.equal(env.blocks[1].items[0].text, 'گام اول');
  assert.equal(env.actions.length, 2);
  assert.equal(env.action.label, 'شروع استراحت');
});

test('Phase 3: parseReplyAndSuggestions extracts multiple ACTION blocks', () => {
  const raw = `پاسخ کوتاه
[ACTION] start_rest:90 | تایمر ۹۰ ثانیه [/ACTION]
[ACTION] log_water:300 | ثبت ۳۰۰ میلی‌لیتر آب [/ACTION]`;
  const parsed = parseReplyAndSuggestions(raw);
  assert.equal(parsed.actions.length, 2);
  assert.equal(parsed.action.type, 'start_rest');
  assert.equal(parsed.actions[1].type, 'log_water');
});

test('Phase 4: report engine computes deterministic weekly training, nutrition, recovery, and progress reports', () => {
  assert.equal(isExplicitReportRequest('گزارش هفتگی تمرین منو بساز'), true);

  const clientContext = {
    date: '2026-12-23',
    battery: 68,
    sleepHours: 7.5,
    workouts: [
      {
        d: '2026-12-22',
        durationMin: 50,
        exercises: [{ id: '0025', sets: [{ done: true }, { done: true }, { done: true }] }]
      },
      {
        d: '2026-12-12',
        durationMin: 45,
        exercises: [{ id: '0043', sets: [{ done: true }, { done: true }] }]
      }
    ],
    calories: {
      days: {
        '2026-12-22': {
          breakfast: [{ kcal: 500, protein: 35, consumed: true }],
          lunch: [{ kcal: 800, protein: 55, consumed: true }]
        }
      },
      goals: { targetKcal: 2200 }
    },
    bodyweight: [
      { d: '2026-12-17', w: 80.5 },
      { d: '2026-12-23', w: 79.8 }
    ]
  };

  const training = generateStructuredReport({ clientContext, reportType: 'weekly-training', periodDays: 7 });
  assert.equal(training.kind, 'report');
  assert.equal(training.report.type, 'weekly-training');
  assert.equal(training.stages.length, 3);
  assert.equal(training.blocks[0].items[0].value, '1');
  assert.match(training.report.markdown, /گزارش تمرینی/);

  const nutrition = generateStructuredReport({ clientContext, reportType: 'energy-nutrition', periodDays: 7 });
  assert.equal(nutrition.report.type, 'energy-nutrition');
  assert.equal(nutrition.blocks[0].items[0].value, '1300');

  const recovery = generateStructuredReport({ clientContext, reportType: 'sleep-recovery', periodDays: 7 });
  assert.equal(recovery.confidence.level, 'high');

  const progress = generateStructuredReport({ clientContext, reportType: 'progress-summary', periodDays: 7 });
  assert.equal(progress.blocks[0].items[1].value, '-0.7 kg');

  // Empty data discloses data gaps honestly
  const empty = generateStructuredReport({ clientContext: { date: '2026-12-23' }, reportType: 'weekly-training', periodDays: 7 });
  assert.equal(empty.confidence.level, 'low');
  assert.ok(empty.confidence.dataGaps.length > 0);
});

test('Phase 4 & 5: generate_structured_report tool and streamAssistantChat emit stages + report envelope', async () => {
  const toolRes = await executeTool('generate_structured_report', { reportType: 'weekly-training', periodDays: 7 }, {
    clientContext: { date: '2026-12-23', workouts: [] }
  });
  assert.equal(toolRes.kind, 'report');

  const direct = await processAssistantChat({
    uid: null,
    message: 'گزارش هفتگی تمرین منو بده',
    context: { date: '2026-12-23', workouts: [] }
  });
  assert.equal(direct.provider, 'report-engine');
  assert.equal(direct.kind, 'report');
  assert.equal(direct.stages.length, 3);

  const packets = [];
  for await (const packet of streamAssistantChat({
    uid: null,
    message: 'گزارش هفتگی تمرین منو بده',
    context: { date: '2026-12-23', workouts: [] }
  })) {
    packets.push(packet);
  }
  assert.ok(packets.some(p => p.type === 'stage' && p.stage === 'intent'));
  assert.ok(packets.some(p => p.type === 'stage' && p.stage === 'context'));
  assert.ok(packets.some(p => p.type === 'stage' && p.stage === 'report'));
  const done = packets.find(p => p.type === 'done');
  assert.ok(done?.report);
  assert.equal(done.stages.length, 3);
});

test('Phase 6: numeric grounding validator flags unverified numbers', () => {
  const ok = evaluateNumericGrounding('در ۷ روز اخیر 1300 کالری مصرف شده', [1300, 7]);
  assert.equal(ok.grounded, true);

  const bad = evaluateNumericGrounding('مصرف روزانه شما 9999 کالری بوده است', [1300]);
  assert.equal(bad.grounded, false);
  assert.deepEqual(bad.unverified, ['9999']);
});
