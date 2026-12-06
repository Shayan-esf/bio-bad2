/* RAG Orchestrator and Context Builder for AI Assistant.
 * Blends user app history (workouts, sleep, nutrition) with sports science
 * and movement catalogue retrieval into an optimized prompt block.
 */

import { extractFullUserRagProfile } from './user-data-reader.js';
import {
  searchExercises,
  getSmartSubstitutions,
  getSportsScienceKnowledgeChunk
} from './knowledge-retriever.js';
import { detectQueryTopic, pruneAugmentedContext } from '../harness/pruner.js';

export function buildRagPrompt({ uid, message, clientContext = null, readHealthStore = null }) {
  const q = (message || '').trim();

  // 1. Extract Live User Data (workouts, sleep, caffeine, nutrition)
  const userRag = extractFullUserRagProfile(uid, clientContext, { readHealthStore, message: q });

  // 2. Retrieve Relevant Catalogue Exercises
  const matchedExercises = searchExercises(q, { limit: 5 });
  let exercisesChunk = '';
  if (matchedExercises.length > 0) {
    const list = matchedExercises.map(e => `• شناسه کاتالوگ [${e.id}]: ${e.name} (عضله: ${e.bodyPart} | تجهیزات: ${e.equipment})`).join('\n');
    exercisesChunk = `[حرکات مرتبط در کاتالوگ اپلیکیشن برای استفاده در بلوک EXERCISES]:\n${list}`;
  }

  // 3. Retrieve Substitutions if applicable
  const swaps = getSmartSubstitutions(q);
  let swapsChunk = '';
  if (swaps.length > 0) {
    const list = swaps.map(s => `• شناسه کاتالوگ [${s.id || ''}]: ${s.name} - ${s.rationale}`).join('\n');
    swapsChunk = `[پیشنهادهای تعویض هوشمند حرکت (Smart Swap)]:\n${list}`;
  }

  // 4. Retrieve Sports Science Heuristics
  const scienceChunk = getSportsScienceKnowledgeChunk(q);

  const topic = detectQueryTopic(q);
  const prunedUserChunk = topic ? pruneAugmentedContext(userRag.textChunk, topic) : userRag.textChunk;

  // 5. Combine and Assemble Context
  const contextSections = [
    prunedUserChunk,
    swapsChunk,
    exercisesChunk,
    scienceChunk
  ].filter(Boolean);

  const fullAugmentedContext = contextSections.join('\n\n');

  return {
    augmentedContext: fullAugmentedContext,
    userProfile: userRag.raw,
    hasPersonalData: userRag.hasData
  };
}
