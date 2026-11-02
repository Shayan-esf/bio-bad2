/* Shadow Routing & A-B Model Evaluation Harness.
 * Executes secondary LLM in the background (fire-and-forget, zero user latency impact).
 * Samples 10% of live traffic or admin requests to compare primary model vs
 * secondary model (e.g., Gemini vs DeepSeek-V3 / Gemma) on latency, catalogue grounding,
 * and biomechanical safety.
 */

import { parseReplyAndSuggestions } from '../turn-parse.js';
import { applyOutputGuardrails } from '../rag/guardrails.js';
import { log } from '../../../kernel/log.js';

export class ShadowRouter {
  constructor(options = {}) {
    this.sampleRate = options.sampleRate ?? 0.15; // 15% sampling by default
    this.history = [];
    this.maxHistory = options.maxHistory || 50;
  }

  shouldSample(explicitShadow = false) {
    if (explicitShadow) return true;
    return Math.random() < this.sampleRate;
  }

  /**
   * Executes shadow evaluation in background without blocking user response
   */
  async runShadowEvaluation({
    primaryModel,
    primaryResult,
    shadowConfig,
    callFn,
    message,
    history,
    context,
    userProfile
  }) {
    const startTime = Date.now();
    try {
      const shadowCall = await callFn({
        config: shadowConfig,
        message,
        history,
        context
      });
      const latencyMs = Date.now() - startTime;

      const parsed = parseReplyAndSuggestions(shadowCall.reply);
      const guarded = applyOutputGuardrails({
        rawReply: parsed.reply,
        parsedExercises: parsed.exercises,
        parsedSuggestions: parsed.suggestions,
        userProfile
      });

      const entry = {
        id: 'eval_' + Date.now(),
        timestamp: new Date().toISOString(),
        query: message.slice(0, 80),
        primary: {
          model: primaryModel,
          latencyMs: primaryResult?.latencyMs || null,
          exerciseCount: primaryResult?.exercises?.length || 0,
          guardrailAlerts: primaryResult?.guardrailAlerts?.length || 0,
          replyLength: (primaryResult?.reply || '').length
        },
        shadow: {
          model: shadowConfig.model,
          latencyMs,
          exerciseCount: guarded.exercises.length,
          guardrailAlerts: guarded.guardrailAlerts?.length || 0,
          replyLength: (guarded.reply || '').length
        },
        winner: (guarded.guardrailAlerts?.length || 0) < (primaryResult?.guardrailAlerts?.length || 0)
          ? shadowConfig.model
          : primaryModel
      };

      this.history.push(entry);
      if (this.history.length > this.maxHistory) {
        this.history.shift();
      }

      log.info(`[shadow-eval] Completed background A/B comparison: Primary (${primaryModel}) vs Shadow (${shadowConfig.model}) in ${latencyMs}ms`);
      return entry;
    } catch (err) {
      log.warn(`[shadow-eval] Background shadow execution failed for ${shadowConfig?.model}:`, err.message);
      return null;
    }
  }

  getComparisons() {
    return {
      sampleRate: this.sampleRate,
      totalEvaluations: this.history.length,
      recent: this.history.slice(-15).reverse()
    };
  }

  clear() {
    this.history = [];
  }
}

export const assistantShadowRouter = new ShadowRouter();
