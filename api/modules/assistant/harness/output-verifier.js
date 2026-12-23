/* Unified Output Verifier for AI Assistant Harness.
 * Combines secret/prompt-leak redaction, biomechanical injury evaluation,
 * readiness intensity checks, and optional numeric grounding into a single
 * deterministic verification report with a 0-100 quality score.
 */

import { evaluateResponseQuality, evaluateNumericGrounding } from './reflexion.js';

const SECRET_PATTERNS = [
  /sk-[A-Za-z0-9_-]{16,}/g,
  /Bearer\s+[A-Za-z0-9._-]{16,}/gi,
  /(?:GEMINI_API_KEY|THK_API_KEY|API_KEY)\s*[:=]\s*\S+/gi,
  /<\|(?:im_start|im_end|system|endoftext)\|>/gi
];

/**
 * Redacts accidental API keys, bearer tokens, or control tokens from model output.
 */
export function redactSensitiveOutput(text) {
  let cleaned = String(text || '');
  let redacted = false;
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(cleaned)) {
      redacted = true;
      pattern.lastIndex = 0;
      cleaned = cleaned.replace(pattern, '[REDACTED]');
    }
  }
  return { text: cleaned, redacted };
}

/**
 * Verifies a parsed assistant turn and computes a deterministic harness score.
 * @returns {{
 *   reply: string,
 *   score: number,
 *   passed: boolean,
 *   needsReflexion: boolean,
 *   feedback: string,
 *   issues: Array<{ code: string, severity: 'high'|'medium', detail: string }>
 * }}
 */
export function verifyAssistantOutput({
  reply = '',
  exercises = [],
  userProfile = {},
  allowedNumbers = []
} = {}) {
  const issues = [];
  const { text: safeReply, redacted } = redactSensitiveOutput(reply);

  if (redacted) {
    issues.push({
      code: 'secret_redacted',
      severity: 'high',
      detail: 'الگوی حساس یا توکن کنترلی از خروجی حذف شد.'
    });
  }

  const bio = evaluateResponseQuality(exercises, userProfile);
  if (bio.needsCorrection) {
    issues.push({
      code: 'biomechanical_safety',
      severity: 'high',
      detail: bio.feedback
    });
  }

  if (allowedNumbers.length > 0) {
    const grounding = evaluateNumericGrounding(safeReply, allowedNumbers);
    if (!grounding.grounded) {
      issues.push({
        code: 'unverified_numbers',
        severity: 'medium',
        detail: `اعداد تأییدنشده در پاسخ: ${grounding.unverified.join('، ')}`
      });
    }
  }

  if (!safeReply.trim()) {
    issues.push({
      code: 'empty_reply',
      severity: 'high',
      detail: 'پاسخ تولیدشده خالی است.'
    });
  }

  const penalty = issues.reduce((sum, item) => sum + (item.severity === 'high' ? 30 : 12), 0);
  const score = Math.max(0, 100 - penalty);
  const needsReflexion = bio.needsCorrection;

  return {
    reply: safeReply,
    score,
    passed: issues.every(i => i.severity !== 'high'),
    needsReflexion,
    feedback: bio.feedback || '',
    issues
  };
}
