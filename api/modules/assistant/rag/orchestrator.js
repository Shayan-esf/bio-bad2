/* RAG Orchestrator and Context Builder for AI Assistant.
 * Blends user app history (workouts, sleep, nutrition) with durable memory,
 * intent-aware token budgeting, and sports science / movement catalogue retrieval.
 */

import { extractFullUserRagProfile } from './user-data-reader.js';
import {
  searchExercises,
  getSmartSubstitutions,
  getSportsScienceKnowledgeChunk
} from './knowledge-retriever.js';
import { pruneAugmentedContext } from '../harness/pruner.js';
import { classifyAssistantIntent } from '../context/intent.js';
import {
  loadUserMemory,
  saveUserMemory,
  extractDurableMemoryPatch,
  formatMemoryBlock
} from '../context/memory-store.js';
import { assessDataConfidence, buildContextPacket } from '../context/packet-builder.js';

export function buildRagPrompt({ uid, message, clientContext = null, readHealthStore = null }) {
  const q = (message || '').trim();
  const intentInfo = classifyAssistantIntent(q);

  // 1. Load (and gently learn from explicit cues in) durable user memory
  let memory = loadUserMemory(uid);
  if (uid) {
    const patch = extractDurableMemoryPatch(q);
    if (patch) {
      memory = saveUserMemory(uid, patch);
    }
  }
  const memoryBlock = formatMemoryBlock(memory);

  // 2. Extract Live User Data (workouts, sleep, caffeine, nutrition)
  const userRag = extractFullUserRagProfile(uid, clientContext, { readHealthStore, message: q });

  // Merge durable memory injuries into userProfile so guardrails always see them
  const mergedInjuries = [...new Set([
    ...((userRag.raw?.injuries) || []),
    ...((memory?.injuries) || [])
  ])];
  const userProfile = {
    ...(userRag.raw || {}),
    injuries: mergedInjuries
  };

  // 3. Apply intent-aware pruning only when NOT asking about fatigue during a workout
  const shouldPruneByTopic = Boolean(intentInfo.topic) && intentInfo.intent !== 'recovery' && !intentInfo.needs.includeHealthJson;
  const userChunk = shouldPruneByTopic
    ? pruneAugmentedContext(userRag.textChunk, intentInfo.topic)
    : userRag.textChunk;

  // 4. Retrieve Relevant Catalogue Exercises (when needed)
  let exercisesChunk = '';
  if (intentInfo.needs.includeExercises) {
    const matchedExercises = searchExercises(q, { limit: 5 });
    if (matchedExercises.length > 0) {
      const list = matchedExercises.map(e => `• شناسه کاتالوگ [${e.id}]: ${e.name} (عضله: ${e.bodyPart} | تجهیزات: ${e.equipment})`).join('\n');
      exercisesChunk = `[حرکات مرتبط در کاتالوگ اپلیکیشن برای استفاده در بلوک EXERCISES]:\n${list}`;
    }
  }

  // 5. Retrieve Substitutions if applicable
  let swapsChunk = '';
  if (intentInfo.needs.includeSwaps) {
    const swaps = getSmartSubstitutions(q);
    if (swaps.length > 0) {
      const list = swaps.map(s => `• شناسه کاتالوگ [${s.id || ''}]: ${s.name} - ${s.rationale}`).join('\n');
      swapsChunk = `[پیشنهادهای تعویض هوشمند حرکت (Smart Swap)]:\n${list}`;
    }
  }

  // 6. Retrieve Sports Science Heuristics (when needed)
  const scienceChunk = intentInfo.needs.includeScience ? getSportsScienceKnowledgeChunk(q) : '';

  // 7. Build Confidence & Freshness Metadata
  const confidence = assessDataConfidence(userProfile, userRag.hasData);
  const sources = [];
  if (userProfile.workoutsCount > 0) sources.push({ type: 'workouts', label: 'سوابق تمرین' });
  if (userProfile.routinesCount > 0) sources.push({ type: 'routines', label: 'برنامه تمرینی' });
  if (userProfile.sleepHours != null) sources.push({ type: 'sleep', label: 'خواب' });
  if (userProfile.battery != null) sources.push({ type: 'readiness', label: 'باتری ریکاوری' });
  if (memory.updatedAt) sources.push({ type: 'memory', label: 'حافظه ترجیحات', updatedAt: memory.updatedAt });

  // 8. Assemble prioritized token-budgeted Context Packet
  const packet = buildContextPacket({
    tokenBudget: intentInfo.needs.tokenBudget,
    sections: [
      { id: 'memory', priority: 10, text: memoryBlock },
      { id: 'user_data', priority: 20, text: userChunk },
      { id: 'swaps', priority: 30, text: swapsChunk },
      { id: 'exercises', priority: 35, text: exercisesChunk },
      { id: 'science', priority: 50, text: scienceChunk }
    ]
  });

  return {
    augmentedContext: packet.augmentedContext,
    userProfile,
    hasPersonalData: userRag.hasData,
    intentInfo,
    confidence,
    sources,
    memory,
    estimatedTokens: packet.estimatedTokens,
    tokenBudget: packet.tokenBudget,
    trimmedSections: packet.trimmedSections
  };
}
