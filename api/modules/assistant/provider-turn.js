/* The live turn — one provider call, and everything that answer goes through before it leaves.
 *
 * The reflexion correction, the catalogue and injury guardrails, the cache write, the telemetry and
 * the fire-and-forget shadow comparison all belong to the provider's own answer, so they live here.
 * It returns the finished turn or throws; the engine keeps the Tier 2 failover and the local
 * fallback for the throw.
 */
import { applyOutputGuardrails } from './rag/guardrails.js';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { assistantCache } from './harness/cache.js';
import { evaluateResponseQuality, buildReflexionPrompt } from './harness/reflexion.js';
import { assistantTelemetry } from './harness/telemetry.js';
import { assistantShadowRouter } from './harness/shadow.js';
import { parseReplyAndSuggestions } from './turn-parse.js';
import { generateLocalAssistantResponse } from './local/replies.js';
import { callExternalLlm, thkDeepseekConfig } from './provider-client.js';
import { ASSISTANT_TOOL_SCHEMAS, executeTool } from './tools.js';
import { log } from '../../kernel/log.js';

export async function runProviderTurn({ startTime, config, message, history, context, ragContext, userProfile, modelId, contextSig, hasPersonalData, uid = null, readHealthStore = null }) {
  const result = await callExternalLlm({
    config,
    message,
    history,
    context: {
      userBiometrics: context,
      retrievedAppKnowledge: ragContext
    },
    tools: ASSISTANT_TOOL_SCHEMAS,
    toolExecutor: (name, args) => executeTool(name, args, { uid, clientContext: context, readHealthStore })
  });
  assistantCircuitBreaker.recordSuccess(config.provider);

  // Parse suggestions and clean reply text from external LLM
  const localAnalysis = generateLocalAssistantResponse(message, context);
  let parsed = parseReplyAndSuggestions(result.reply, localAnalysis.suggestions);
  let finalLlmReply = result.reply;
  let reflexionTriggered = false;

  // 4. Reflexion / Self-Correction Loop for Biomechanical Violations
  const reflexionEval = evaluateResponseQuality(parsed.exercises, userProfile);
  if (reflexionEval.needsCorrection) {
    try {
      const reflexionTurns = buildReflexionPrompt(message, result.reply, reflexionEval.feedback);
      const correctedTurn = await callExternalLlm({
        config,
        message: reflexionTurns[2].content,
        history: [reflexionTurns[0], reflexionTurns[1]],
        context: {
          userBiometrics: context,
          retrievedAppKnowledge: ragContext
        }
      });
      if (correctedTurn?.reply) {
        finalLlmReply = correctedTurn.reply;
        parsed = parseReplyAndSuggestions(finalLlmReply, localAnalysis.suggestions);
        reflexionTriggered = true;
      }
    } catch (refErr) {
      log.warn('[assistant-reflexion] Reflexion turn failed, falling back to deterministic guardrails:', refErr.message);
    }
  }

  // Apply Strict Catalogue ID Enforcer & Injury Guardrails
  const guarded = applyOutputGuardrails({
    rawReply: parsed.reply,
    parsedExercises: parsed.exercises,
    parsedSuggestions: parsed.suggestions,
    userProfile
  });

  const totalLatencyMs = Date.now() - startTime;
  const finalResult = {
    reply: guarded.reply,
    metrics: [],
    suggestions: guarded.suggestions,
    exercises: guarded.exercises,
    action: parsed.action || null,
    provider: result.provider,
    isLiveLlm: true,
    ragLoaded: !!ragContext,
    guardrailAlerts: guarded.guardrailAlerts,
    latencyMs: totalLatencyMs,
    reflexionTriggered
  };

  // 5. Save to Cache
  if (contextSig !== null) assistantCache.set(message, finalResult, modelId || config.model, contextSig);

  // 6. Record Telemetry
  assistantTelemetry.record({
    provider: result.provider,
    modelId: config.model,
    totalLatencyMs,
    promptLength: message.length + ragContext.length,
    replyLength: guarded.reply.length,
    reflexionTriggered,
    success: true
  });

  // 7. Background Shadow Routing (Fire-and-forget, zero latency cost)
  if (!hasPersonalData && !history.length && assistantShadowRouter.shouldSample() && config.model !== 'deepseek-chat') {
    const shadowConfig = thkDeepseekConfig();
    assistantShadowRouter.runShadowEvaluation({
      primaryModel: config.model,
      primaryResult: finalResult,
      shadowConfig,
      callFn: callExternalLlm,
      message,
      history,
      context: {
        userBiometrics: context,
        retrievedAppKnowledge: ragContext
      },
      userProfile
    }).catch(() => {});
  }

  return finalResult;
}

/* Tier 2: the same question to TokenHarbor's DeepSeek-V3, and null when it cannot answer — the
   engine then falls back to the deterministic rules. */
export async function runThkFailoverTurn({ startTime, config, message, history, context, ragContext, userProfile }) {
  // Server Tier 2 Failover: TokenHarbor DeepSeek-V3
  if (config.model !== 'deepseek-chat' && assistantCircuitBreaker.canExecute('thk')) {
    try {
      log.info('[assistant] Server Tier 2 Failover: Trying TokenHarbor DeepSeek-V3...');
      const thkConfig = thkDeepseekConfig();
      const thkResult = await callExternalLlm({
        config: thkConfig,
        message,
        history,
        context: {
          userBiometrics: context,
          retrievedAppKnowledge: ragContext
        }
      });
      assistantCircuitBreaker.recordSuccess('thk');

      const localAnalysis = generateLocalAssistantResponse(message, context);
      const parsed = parseReplyAndSuggestions(thkResult.reply, localAnalysis.suggestions);
      const guarded = applyOutputGuardrails({
        rawReply: parsed.reply,
        parsedExercises: parsed.exercises,
        parsedSuggestions: parsed.suggestions,
        userProfile
      });

      const totalLatencyMs = Date.now() - startTime;
      const thkFinal = {
        reply: guarded.reply,
        metrics: [],
        suggestions: guarded.suggestions,
        exercises: guarded.exercises,
        action: null,
        provider: 'deepseek-chat (TokenHarbor Failover)',
        isLiveLlm: true,
        ragLoaded: !!ragContext,
        guardrailAlerts: guarded.guardrailAlerts,
        latencyMs: totalLatencyMs
      };

      assistantTelemetry.record({
        provider: 'deepseek-chat (failover)',
        modelId: 'deepseek-chat',
        totalLatencyMs,
        promptLength: message.length + ragContext.length,
        replyLength: guarded.reply.length,
        success: true
      });

      return thkFinal;
    } catch (thkErr) {
      assistantCircuitBreaker.recordFailure('thk', thkErr);
      log.warn('[assistant] Server Tier 2 Failover failed:', thkErr.message);
    }
  }
  return null;
}
