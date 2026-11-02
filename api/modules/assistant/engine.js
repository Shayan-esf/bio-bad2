/* AI Assistant Engine — the dispatcher for one chat turn.
 * It decides who answers: the safety shield, the cache, the live turn in provider-turn.js, or the
 * deterministic local answers in local/replies.js — and it owns the failover between the last two.
 */

import { buildRagPrompt } from './rag/orchestrator.js';
import { applyOutputGuardrails, resolveToCatalogueId } from './rag/guardrails.js';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { ASSISTANT_TOOL_SCHEMAS, executeTool } from './tools.js';
import { assistantCache } from './harness/cache.js';
import { checkSafetyAndDomain } from './harness/shield.js';
import { detectQueryTopic, pruneAugmentedContext } from './harness/pruner.js';
import { assistantTelemetry } from './harness/telemetry.js';
import { generateLocalAssistantResponse } from './local/replies.js';
import { getAssistantConfig, resolveSmartModelForQuery } from './provider-client.js';
import { runProviderTurn, runThkFailoverTurn } from './provider-turn.js';
import { log } from '../../kernel/log.js';

/**
 * Main Chat Processing Dispatcher with RAG Context Augmentation, Cache, Shield, and Reflexion
 */
export async function processAssistantChat({ uid, message, history = [], context = {}, modelId = null, provider = null, isAdmin = false, readHealthStore = null }) {
  const startTime = Date.now();

  // Smart Query Switcher: dynamically route to best specialized model/API based on query intent
  const smartRoute = resolveSmartModelForQuery(message, modelId, provider);
  const effectiveModel = smartRoute.modelId;
  const effectiveProvider = smartRoute.provider;
  const config = getAssistantConfig(effectiveModel, effectiveProvider);
  const contextSig = `${context.currentWeightKg || ''}:${(context.userProfile?.injuries || []).join(',')}`;

  // 1. Off-Topic & Safety Shield Barrier
  const shield = checkSafetyAndDomain(message);
  if (shield.blocked) {
    assistantTelemetry.record({
      provider: 'safety-shield',
      modelId: config.model,
      totalLatencyMs: Date.now() - startTime,
      promptLength: message.length,
      replyLength: shield.reply.length,
      shieldBlocked: true,
      success: true
    });
    return {
      reply: shield.reply,
      metrics: shield.metrics || [],
      suggestions: shield.suggestions || [],
      exercises: shield.exercises || [],
      action: null,
      provider: 'safety-shield',
      isLiveLlm: false,
      shieldBlocked: true
    };
  }

  // 2. Exact & Semantic Query Cache Check
  const cached = assistantCache.get(message, modelId || config.model, contextSig);
  if (cached) {
    assistantTelemetry.record({
      provider: cached.provider || config.model,
      modelId: config.model,
      totalLatencyMs: Date.now() - startTime,
      promptLength: message.length,
      replyLength: cached.reply.length,
      cacheHit: true,
      success: true
    });
    return cached;
  }

  // 3. Dynamic Intent & Context Pruning
  const topic = detectQueryTopic(message);

  // Run RAG pipeline to pull personal logs and exercise knowledge
  let ragResult = null;
  try {
    ragResult = buildRagPrompt({ uid, message, clientContext: context, readHealthStore });
  } catch (err) {
    log.warn('[assistant-rag] RAG builder error:', err.message);
  }

  const rawRagContext = ragResult?.augmentedContext || '';
  const ragContext = pruneAugmentedContext(rawRagContext, topic);

  const enrichedContext = {
    ...context,
    ...(ragResult?.userProfile || {}),
    ragKnowledge: ragContext
  };

  const userProfile = {
    ...(context.userProfile || {}),
    ...(ragResult?.userProfile || {})
  };

  if (config.hasApiKey && assistantCircuitBreaker.canExecute(config.provider)) {
    try {
      // Awaited inside the try: a provider failure has to reach the failover below, not the caller.
      return await runProviderTurn({ startTime, config, message, history, context, ragContext, userProfile, modelId, contextSig });
    } catch (err) {
      assistantCircuitBreaker.recordFailure(config.provider, err);
      log.warn(`[assistant] Primary LLM (${config.model}) error:`, err.message);

      // Server Tier 2 Failover: TokenHarbor DeepSeek-V3
      const failover = await runThkFailoverTurn({ startTime, config, message, history, context, ragContext, userProfile });
      if (failover) return failover;

      const fallback = generateLocalAssistantResponse(message, enrichedContext);
      const totalLatencyMs = Date.now() - startTime;
      // Only the server-decided flag opens this branch: the block below prints the model, base URL and
      // breaker state, and `context` is whatever the client posted.
      const userIsAdmin = Boolean(isAdmin);

      // If the deterministic offline rules can answer the question reliably
      if (!fallback.isUnhandled) {
        const guardedFallback = applyOutputGuardrails({
          rawReply: fallback.reply,
          parsedExercises: fallback.exercises || [],
          parsedSuggestions: fallback.suggestions || [],
          userProfile
        });

        assistantTelemetry.record({
          provider: 'local-rule',
          modelId: 'local',
          totalLatencyMs,
          promptLength: message.length,
          replyLength: guardedFallback.reply.length,
          success: true
        });

        return {
          ...fallback,
          reply: guardedFallback.reply,
          exercises: guardedFallback.exercises,
          suggestions: guardedFallback.suggestions,
          provider: 'local-rule',
          warning: userIsAdmin ? `[Admin]: API Error (${err.message}) — Handled by deterministic offline rule` : null,
          ragLoaded: !!ragContext,
          guardrailAlerts: guardedFallback.guardrailAlerts,
          latencyMs: totalLatencyMs
        };
      }

      // Query has no deterministic rule: Honest error handling without fake canned responses
      assistantTelemetry.record({
        provider: 'api-error',
        modelId: config.model,
        totalLatencyMs,
        promptLength: message.length,
        replyLength: 100,
        success: false,
        error: err.message
      });

      if (userIsAdmin) {
        const isConnRefused = err.cause?.code === 'ECONNREFUSED' || err.message?.includes('ECONNREFUSED');
        const errDetail = isConnRefused
          ? `اتصال رد شد (ECONNREFUSED) — پروکسی محلی روی پورت ۳۰۱۲۸ در حال اجرا نیست`
          : (err.cause?.message ? `${err.message} (${err.cause.message})` : err.message);

        return {
          reply: `⚠️ **خطای اتصال به سرور هوش مصنوعی (حالت مدیر / توسعه‌دهنده):**\n` +
            `• **مدل انتخابی:** \`${config.model}\` (سرویس‌دهنده: \`${config.provider}\`)\n` +
            `• **متن خطای دقیق:** \`${errDetail}\`\n` +
            `• **پایانه درخواستی:** \`${config.baseUrl}\`\n` +
            `• **وضعیت مدار شکن (Circuit Breaker):** ${assistantCircuitBreaker.canExecute(config.provider) ? 'عادی (CLOSED)' : 'قطع موقت (OPEN)'}\n` +
            `• **راهکار:** ${isConnRefused ? 'پروکسی Gemini را روی سیستم اجرا کنید (پورت ۳۰۱۲۸) یا از بالای صفحه مدل را به TokenHarbor تغییر دهید.' : 'لطفاً کلید API معتبر (`THK_API_KEY` یا `GEMINI_API_KEY`) را در فایل `.env` یا منوی مدیریت مدل‌ها بررسی فرمایید.'}`,
          metrics: [{ label: 'وضعیت خطا', value: 'API Failure' }],
          suggestions: ['تست اتصال سرور', 'تغییر مدل به DeepSeek V3', 'استفاده از مدل آفلاین'],
          exercises: [],
          action: null,
          provider: 'system-error-admin',
          isLiveLlm: false,
          error: err.message,
          latencyMs: totalLatencyMs
        };
      }

      // Ordinary athlete user: Polite, honest, reassuring message (no fake placeholder)
      return {
        reply: `متاسفانه در حال حاضر ارتباط با سرور هوش مصنوعی با اختلال مواجه شده است و امکان تولید پاسخ تحلیلی زنده وجود ندارد.\n\n` +
          `پاسخ‌دهنده هوشمند پس از رفع موقت اختلال شبکه در دسترس خواهد بود. پوزش ما را بابت این وقفه بپذیرید. لطفاً دقایقی دیگر مجدداً تلاش فرمایید یا از بخش‌های زیر استفاده کنید:`,
        metrics: [{ label: 'وضعیت سرویس', value: 'اختلال موقت سرور' }],
        suggestions: [
          'برنامه تمرینی امروز',
          'تعویض هوشمند پرس سینه',
          'ثبت آب و ریکاوری'
        ],
        exercises: [],
        action: { label: 'مشاهده برنامه تمرینی', route: '/plan' },
        provider: 'service-unavailable-user',
        isLiveLlm: false,
        latencyMs: totalLatencyMs
      };
    }
  }

  // Local intelligent engine augmented with RAG
  const localResponse = generateLocalAssistantResponse(message, enrichedContext);
  const guardedLocal = applyOutputGuardrails({
    rawReply: localResponse.reply,
    parsedExercises: localResponse.exercises || [],
    parsedSuggestions: localResponse.suggestions || [],
    userProfile
  });

  const totalLatencyMs = Date.now() - startTime;
  assistantTelemetry.record({
    provider: 'local-engine',
    modelId: 'local',
    totalLatencyMs,
    promptLength: message.length,
    replyLength: guardedLocal.reply.length,
    success: true
  });

  return {
    ...localResponse,
    reply: guardedLocal.reply,
    exercises: guardedLocal.exercises,
    suggestions: guardedLocal.suggestions,
    provider: 'local-engine',
    isLiveLlm: false,
    ragLoaded: !!ragContext,
    guardrailAlerts: guardedLocal.guardrailAlerts,
    latencyMs: totalLatencyMs
  };
}

/**
 * SSE Streaming Generator for real-time token delivery to client with TTFT tracking
 */
export async function* streamAssistantChat({ uid, message, history = [], context = {}, modelId = null, provider = null, isAdmin = false, signal = null, readHealthStore = null }) {
  const streamStart = Date.now();
  const fullResult = await processAssistantChat({ uid, message, history, context, modelId, provider, isAdmin, readHealthStore });

  const text = fullResult.reply || '';
  const words = text.split(/(\s+)/);
  let buffer = '';
  let firstChunkYielded = false;
  let ttftMs = null;

  for (let i = 0; i < words.length; i++) {
    if (signal?.aborted) break;
    buffer += words[i];
    if (i % 2 === 1 || i === words.length - 1) {
      if (!firstChunkYielded) {
        firstChunkYielded = true;
        ttftMs = Date.now() - streamStart;
      }
      yield { type: 'chunk', text: buffer };
      buffer = '';
      await new Promise(r => setTimeout(r, 15));
    }
  }

  yield {
    type: 'done',
    reply: fullResult.reply,
    suggestions: fullResult.suggestions,
    exercises: fullResult.exercises,
    metrics: fullResult.metrics || [],
    action: fullResult.action || null,
    provider: fullResult.provider,
    isLiveLlm: fullResult.isLiveLlm,
    guardrailAlerts: fullResult.guardrailAlerts || null,
    latencyMs: fullResult.latencyMs || (Date.now() - streamStart),
    ttftMs: ttftMs || 25,
    isCached: !!fullResult.isCached
  };
}
