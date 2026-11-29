import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

const dir = mkdtempSync(path.join(tmpdir(), 'biopad-assistant-'));
process.env.DATA_DIR = dir;
const { buildRagPrompt } = await import('../modules/assistant/rag/orchestrator.js');
const { buildLlmMessages } = await import('../modules/assistant/prompt-build.js');
test.after(() => rmSync(dir, { recursive: true, force: true }));

test('the model receives saved plans and logs alongside device and synced telemetry', () => {
  writeFileSync(path.join(dir, 'state-athlete.json'), JSON.stringify({
    routines: [{ id: 'p1', name: 'Saved plan', ex: [] }],
    workouts: [{ d: '2026-11-22', name: 'Completed session', entries: [] }],
    sleep: { '2026-11-22': { totalMinutes: 413, recorded: true } },
    dayPlan: { '2026-11-22': 'p1' },
    calories: { days: { '2026-11-22': { lunch: [{ kcal: 485 }, { kcal: 300, consumed: false }] } } },
  }));
  const readHealthStore = uid => {
    assert.equal(uid, 'athlete');
    return { dailySummaries: {
      '2026-11-22': { oxygenSaturation: 97, hrvRmssd: 38 },
      '2026-11-23': { steps: 0 },
    } };
  };
  const userBiometrics = { battery: 43, activeWorkout: { name: 'Current device session' } };
  const { augmentedContext } = buildRagPrompt({ uid: 'athlete', message: 'Analyze my week', clientContext: userBiometrics, readHealthStore });
  const [systemMessage] = buildLlmMessages({
    message: 'Analyze my week', context: { retrievedAppKnowledge: augmentedContext, userBiometrics },
  });
  for (const value of [
    'Saved plan', 'Completed session', '"totalMinutes":413', '"plannedRoutineIds":["p1"]',
    '"totalCalories":485', '"oxygenSaturation":97', '"hrvRmssd":38', '"steps":0', 'Current device session',
  ]) {
    assert.ok(systemMessage.content.includes(value), value);
  }
});

test('a health-only account can retrieve a dated measurement without app state', () => {
  const rag = buildRagPrompt({ uid: 'health-only', message: '2026-11-01', readHealthStore: () => ({
    records: { oxygen_saturation: [
      { time: Date.parse('2026-11-01T08:00:00Z'), percentage: 97 },
      { time: Date.parse('2026-11-02T08:00:00Z'), percentage: 98 },
    ] },
  }) });
  assert.equal(rag.hasPersonalData, true);
  assert.match(rag.augmentedContext, /"date":"2026-11-01","percentage":97/);
  assert.doesNotMatch(rag.augmentedContext, /"percentage":98/);
});

test('guest requests do not read account telemetry', () => {
  buildRagPrompt({ message: 'How did I sleep?', readHealthStore: () => assert.fail('guest telemetry read') });
});
