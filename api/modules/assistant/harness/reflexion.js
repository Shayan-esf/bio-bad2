/* Reflexion & Self-Correction Loop for AI Assistant Harness.
 * Validates output against biomechanical contraindications and catalogue IDs.
 * If severe violations are detected, performs a single-shot fast correction pass
 * with specific validator feedback to produce an immaculate final response.
 */

import { checkInjuryContraindication } from '../rag/guardrails.js';

export function evaluateResponseQuality(parsedExercises = [], userProfile = {}) {
  const injuries = userProfile?.injuries || [];
  const battery = userProfile?.battery ?? null;
  const stress = userProfile?.stress ?? null;
  const violations = [];

  for (const ex of parsedExercises) {
    const id = ex.id;
    const contra = checkInjuryContraindication(id, injuries);
    if (!contra.safe) {
      violations.push(`حرکت پیشنهادی با شناسه ${id} به دلیل آسیب «${contra.injury}» پرخطر است. باید با حرکت ایمن کاتالوگ مانند ${contra.substituteId} (${contra.substituteName}) جایگزین شود.`);
    }
    if ((battery !== null && battery < 40 || (stress !== null && Number(stress) >= 4)) && ex.note && /(?:RIR\s*0|شکست|failure|ماکزیمم|1RM|حداکثر توان)/i.test(ex.note)) {
      violations.push(`آمادگی کاربر پایین یا استرس او بالاست؛ نباید برای حرکت ${id} تمرین تا شکست (RIR 0) یا فشار ماکزیمم تجویز شود. شدت را به RIR 2-3 کاهش دهید.`);
    }
  }

  return {
    needsCorrection: violations.length > 0,
    feedback: violations.join(' ')
  };
}

export function evaluateNumericGrounding(replyText, allowedNumbers = []) {
  const allowed = new Set((allowedNumbers || []).filter(Number.isFinite).map(n => String(Math.round(n))));
  if (!allowed.size) return { grounded: true, unverified: [] };
  const norm = String(replyText || '').replace(/[۰-۹٠-٩]/g, d => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(d) % 10));
  const matches = norm.match(/\b\d{2,5}\b/g) || [];
  const unverified = [...new Set(matches.filter(n => !allowed.has(n)))];
  return { grounded: unverified.length === 0, unverified };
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
