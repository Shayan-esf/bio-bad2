/* Reflexion & Self-Correction Loop for AI Assistant Harness.
 * Validates output against biomechanical contraindications and catalogue IDs.
 * If severe violations are detected, performs a single-shot fast correction pass
 * with specific validator feedback to produce an immaculate final response.
 */

import { checkInjuryContraindication } from '../rag/guardrails.js';

export function evaluateResponseQuality(parsedExercises = [], userProfile = {}) {
  const injuries = userProfile?.injuries || [];
  const violations = [];

  for (const ex of parsedExercises) {
    const id = ex.id;
    const contra = checkInjuryContraindication(id, injuries);
    if (!contra.safe) {
      violations.push(`حرکت پیشنهادی با شناسه ${id} به دلیل آسیب «${contra.injury}» پرخطر است. باید با حرکت ایمن کاتالوگ مانند ${contra.substituteId} (${contra.substituteName}) جایگزین شود.`);
    }
  }

  return {
    needsCorrection: violations.length > 0,
    feedback: violations.join(' ')
  };
}

/**
 * Builds a fast reflexion turn to send back to the LLM for self-correction
 */
export function buildReflexionPrompt(originalMessage, originalReply, feedback) {
  return [
    { role: 'user', content: originalMessage },
    { role: 'assistant', content: originalReply },
    {
      role: 'user',
      content: `[سیستم گاردریل بیومکانیک و نظارت کیفیت]:\nپاسخ شما دارای اشکال است:\n${feedback}\nلطفاً پاسخ را دقیقاً مطابق با قوانین ایمنی کاتالوگ اصلاح کرده و با همان فرمت مختصر ارسال فرمایید.`
    }
  ];
}
