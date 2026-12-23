/* Automated Benchmark and Evaluation Suite for AI Assistant Harness
 * Verifies strict Catalogue ID grounding, Biomechanical Injury Guardrails,
 * Function Calling Tools, Circuit Breaker State Machine, and SSE Streaming.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  resolveToCatalogueId,
  checkInjuryContraindication,
  applyOutputGuardrails
} from '../modules/assistant/rag/guardrails.js';
import { executeTool, ASSISTANT_TOOL_SCHEMAS } from '../modules/assistant/tools.js';
import { CircuitBreaker, CircuitState } from '../modules/assistant/circuit-breaker.js';
import { streamAssistantChat } from '../modules/assistant/engine.js';
import { libraryHas, LIB_BY_ID } from '../modules/exercises/library.js';

test('1. Strict Catalogue ID Grounding & Anti-Hallucination', () => {
  // Direct 4-digit ID
  const direct = resolveToCatalogueId('0025');
  assert.equal(direct.id, '0025');
  assert.equal(direct.valid, true);
  assert.ok(libraryHas('0025'));

  // Inline tag
  const tagged = resolveToCatalogueId('[ex:0314]');
  assert.equal(tagged.id, '0314');
  assert.equal(tagged.valid, true);

  // Persian keyword: Bench press
  const faBench = resolveToCatalogueId('پرس سینه با هالتر');
  assert.equal(faBench.id, '0025');
  assert.equal(faBench.valid, true);

  // Persian keyword: Hack squat
  const faHack = resolveToCatalogueId('هاک اسکوات دستگاه');
  assert.equal(faHack.id, '0743');
  assert.equal(faHack.valid, true);

  // English full name
  const enDeadlift = resolveToCatalogueId('barbell deadlift');
  assert.equal(enDeadlift.id, '0032');
  assert.equal(enDeadlift.valid, true);

  // Hallucinated invalid name
  const hallucinated = resolveToCatalogueId('unknown_alien_movement_9999');
  assert.ok(/^[0-9]{4}$/.test(hallucinated.id));
  assert.ok(libraryHas(hallucinated.id));
  assert.equal(hallucinated.valid, false);
  assert.deepEqual(applyOutputGuardrails({
    rawReply: 'Unknown movement',
    parsedExercises: [{ id: 'unknown_alien_movement_9999' }],
  }).exercises, []);
});

test('2. Biomechanical Joint-Safety & Injury Contraindications', () => {
  // Lower back injury: Deadlift (0032) must be intercepted and swapped
  const backCheck = checkInjuryContraindication('0032', ['lower_back']);
  assert.equal(backCheck.safe, false);
  assert.equal(backCheck.substituteId, '1459'); // Dumbbell RDL
  assert.ok(libraryHas(backCheck.substituteId));
  assert.ok(backCheck.reason.includes('کاهش بار محوری'));

  // Lower back injury: Bench Press (0025) is safe
  const benchBackCheck = checkInjuryContraindication('0025', ['lower_back']);
  assert.equal(benchBackCheck.safe, true);

  // Knee injury: Heavy leg extension (0584) must be intercepted
  const kneeCheck = checkInjuryContraindication('0585', ['knee']);
  assert.equal(kneeCheck.safe, false);
  assert.equal(kneeCheck.substituteId, '2290'); // Bulgarian Split Squat
  assert.ok(libraryHas(kneeCheck.substituteId));

  // Shoulder injury: Behind-the-neck press (0086) intercepted
  const shoulderCheck = checkInjuryContraindication('0086', ['shoulder']);
  assert.equal(shoulderCheck.safe, false);
  assert.equal(shoulderCheck.substituteId, '0405'); // DB shoulder press scapular plane
  assert.ok(libraryHas(shoulderCheck.substituteId));
});

test('3. Full Output Guardrails (ID Sanitization & Strictly 3 Suggestions)', () => {
  const rawReply = `این یک برنامه فوق‌العاده برای بالاتنه است.
[EXERCISES]
- 0032: ۴ ست × ۶ تکرار | ددلیفت سنگین
- 0025: ۳ ست × ۸ تکرار | پرس سینه
[/EXERCISES]
[SUGGESTIONS]
- پیشنهاد اول
- پیشنهاد دوم
- پیشنهاد سوم
- پیشنهاد چهارم اضافی`;

  // Athlete has lower_back injury -> 0032 should be replaced with safe substitute
  const guarded = applyOutputGuardrails({
    rawReply,
    parsedExercises: [
      { id: '0032', note: 'ددلیفت سنگین' },
      { id: '0025', note: 'پرس سینه' }
    ],
    parsedSuggestions: ['پیشنهاد اول', 'پیشنهاد دوم', 'پیشنهاد سوم', 'پیشنهاد چهارم اضافی'],
    userProfile: { injuries: ['lower_back'] }
  });

  // Exactly 2 exercises, all with valid 4-digit IDs
  assert.equal(guarded.exercises.length, 2);
  for (const ex of guarded.exercises) {
    assert.ok(/^[0-9]{4}$/.test(ex.id));
    assert.ok(libraryHas(ex.id));
  }

  // 0032 replaced with 0380
  assert.equal(guarded.exercises[0].id, '1459');
  assert.ok(guarded.guardrailAlerts && guarded.guardrailAlerts.length > 0);

  // Strictly 3 suggestions
  assert.equal(guarded.suggestions.length, 3);
  assert.equal(guarded.suggestions[0], 'پیشنهاد اول');
  assert.equal(guarded.suggestions[2], 'پیشنهاد سوم');

  // Raw tags stripped from visible reply
  assert.ok(!guarded.reply.includes('[EXERCISES]'));
  assert.ok(!guarded.reply.includes('[/EXERCISES]'));
  assert.ok(!guarded.reply.includes('[SUGGESTIONS]'));
});

test('4. Assistant Function & Tool Calling Engine', async () => {
  assert.equal(ASSISTANT_TOOL_SCHEMAS.length, 5);

  // Tool: lookup_catalogue_exercise
  const lookup = await executeTool('lookup_catalogue_exercise', { query: 'bench press', limit: 3 });
  assert.ok(lookup.count > 0);
  assert.ok(lookup.exercises[0].id);
  assert.ok(libraryHas(lookup.exercises[0].id));

  // Tool: find_smart_substitution
  const swap = await executeTool('find_smart_substitution', { exerciseId: '0025', reason: 'joint_pain', injury: 'shoulder' });
  assert.ok(swap.substitutions.length > 0);
  assert.ok(libraryHas(swap.substitutions[0].id));

  // Tool: calculate_1rm_and_overload (Epley formula: 100kg x 10 reps = 133.3kg)
  const math = await executeTool('calculate_1rm_and_overload', { weight: 100, reps: 10, targetRir: 2 });
  assert.equal(math.inputWeightKg, 100);
  assert.equal(math.estimated1RmKg, 133.3);
  assert.equal(math.nextProgressionStepKg, 102.5); // +2.5% progression
  assert.ok(math.suggestedRepRanges.hypertrophy_8reps > 0);

  // Tool: get_biometric_recovery_status
  const bio = await executeTool('get_biometric_recovery_status', {}, { clientContext: { sleepHours: 7.5, battery: 85 } });
  assert.equal(bio.sleepHours, 7.5);
  assert.equal(bio.battery, 85);
});

test('5. Circuit Breaker State Transitions & Fast-Fail', () => {
  const cb = new CircuitBreaker({ failureThreshold: 3, resetTimeoutMs: 100 });

  // Initial state: CLOSED
  assert.equal(cb.canExecute('gemini'), true);

  // 1st and 2nd failure: still CLOSED
  cb.recordFailure('gemini', new Error('Timeout 1'));
  assert.equal(cb.canExecute('gemini'), true);
  cb.recordFailure('gemini', new Error('Timeout 2'));
  assert.equal(cb.canExecute('gemini'), true);

  // 3rd failure: trips to OPEN
  cb.recordFailure('gemini', new Error('Timeout 3'));
  assert.equal(cb.canExecute('gemini'), false);

  const metrics = cb.getMetrics();
  assert.equal(metrics.gemini.state, CircuitState.OPEN);
  assert.equal(metrics.gemini.consecutiveFailures, 3);

  // Manual reset restores to CLOSED
  cb.reset('gemini');
  assert.equal(cb.canExecute('gemini'), true);
  assert.equal(cb.getMetrics().gemini.state, CircuitState.CLOSED);
});

test('6. SSE Streaming Assistant Chat Generator', async () => {
  const stream = streamAssistantChat({
    message: 'حرکات تعویض پرس سینه',
    context: { sleepHours: 8, battery: 90 }
  });

  const chunks = [];
  let donePacket = null;

  for await (const packet of stream) {
    if (packet.type === 'chunk') {
      chunks.push(packet.text);
    } else if (packet.type === 'done') {
      donePacket = packet;
    }
  }

  assert.ok(chunks.length > 0);
  assert.ok(donePacket);
  assert.ok(donePacket.reply.length > 0);
  assert.equal(donePacket.suggestions.length, 3);
  assert.ok(donePacket.exercises.length > 0);
  for (const ex of donePacket.exercises) {
    assert.ok(libraryHas(ex.id));
  }
});
