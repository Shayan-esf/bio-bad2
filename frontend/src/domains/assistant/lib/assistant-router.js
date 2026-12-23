/* Single-Model Router for the AI Assistant.
 * Hard-locks every assistant request onto one endpoint: Gemini 3.8 Flash Low
 * (`gemini-3.8-flash-low`) served by the local OpenAI-compatible proxy.
 *
 * Unlike `assistant-api.js`, which fans out across Gemini / TokenHarbor / local
 * models, this router is intentionally narrow:
 *   - the model id cannot be switched by the caller, localStorage, or a request body
 *   - non-Gemini model ids are coerced instead of honoured
 *   - a health tracker short-circuits a dead proxy instead of retrying it on every keystroke
 *
 * It is added alongside the existing assistant modules, so nothing else changes.
 */

import {
  answerTodayPlan,
  extractUserBiometricContext,
  generateClientAssistantResponse,
  resolveExerciseFromCatalogue
} from './assistant-engine.js';
import { extractAllExercisesFromText } from './assistant-exercise-matcher.js';
import { readRouterSseStream, executeRouterProbe } from './assistant-router-stream.js';
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js';
import {
  DEFAULT_API_KEYS,
  SYSTEM_PROMPT,
  getApiKeys,
  isDevOrAdmin
} from './ai-models-manager.js';
import {
  ROUTER_MODEL_ID,
  ROUTER_PROVIDER,
  DEFAULT_ROUTER_BASE_URL,
  DEFAULT_TIMEOUT_MS,
  FAILURE_THRESHOLD,
  COOLDOWN_MS,
  lockModelId,
  buildChatCompletionsUrl,
  buildFallbackUrl,
  classifyIntent,
  profileForIntent,
  planRoute,
  createRouteHealth,
  isProxyBenched,
  recordSuccess,
  recordFailure,
} from './assistant-router-policy.js';
export {
  ROUTER_MODEL_ID,
  ROUTER_PROVIDER,
  DEFAULT_ROUTER_BASE_URL,
  DEFAULT_TIMEOUT_MS,
  FAILURE_THRESHOLD,
  COOLDOWN_MS,
  lockModelId,
  buildChatCompletionsUrl,
  buildFallbackUrl,
  classifyIntent,
  profileForIntent,
  planRoute,
  createRouteHealth,
  isProxyBenched,
  recordSuccess,
  recordFailure,
};

const STORAGE_ROUTER_BASE = 'biopod_router_base_url_v1';
const STORAGE_ROUTER_KEY = 'biopod_router_api_key_v1';

/** Live circuit-breaker state for this router instance. */
const routerHealth = createRouteHealth();

/* ------------------------------------------------------------------ *
 * Configuration
 * ------------------------------------------------------------------ */

function readStorage(key) {
  try {
    if (typeof localStorage === 'undefined') return '';
    return (localStorage.getItem(key) || '').trim();
  } catch {
    return '';
  }
}

function writeStorage(key, value) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    /* storage unavailable (private mode, SSR) - non fatal */
  }
}

/**
 * Resolve the live router config. The model is always Gemini 3.8 Flash Low.
 */
export function getRouterConfig() {
  const customKey = readStorage(STORAGE_ROUTER_KEY);
  const keys = getApiKeys?.() || {};
  return {
    modelId: ROUTER_MODEL_ID,
    provider: ROUTER_PROVIDER,
    baseUrl: readStorage(STORAGE_ROUTER_BASE) || DEFAULT_ROUTER_BASE_URL,
    apiKey: customKey || keys.gemini || DEFAULT_API_KEYS?.gemini || '',
    temperature: 0.7,
    maxTokens: 1100
  };
}

/**
 * Point the router at a different proxy url (still Gemini 3.8 Flash Low only).
 */
export function setRouterBaseUrl(url) {
  const clean = String(url || '').trim().replace(/\/+$/, '');
  writeStorage(STORAGE_ROUTER_BASE, clean);
  return getRouterConfig();
}

/**
 * Override the proxy bearer key without touching the shared model keys.
 */
export function setRouterApiKey(key) {
  const clean = String(key || '').trim();
  writeStorage(STORAGE_ROUTER_KEY, clean);
  return getRouterConfig();
}

export function resetRouterOverrides() {
  writeStorage(STORAGE_ROUTER_BASE, '');
  writeStorage(STORAGE_ROUTER_KEY, '');
  return getRouterConfig();
}

/* ------------------------------------------------------------------ *
 * Request plumbing
 * ------------------------------------------------------------------ */

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS, signal = null) {
  const controller = new AbortController();
  if (signal) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    signal.addEventListener('abort', () => {
      controller.abort(signal.reason || new DOMException('Aborted', 'AbortError'));
    });
  }
  const timer = setTimeout(() => {
    controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
  }, timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function formatContextForPrompt(context) {
  if (!context || typeof context !== 'object' || Object.keys(context).length === 0) return '';
  const lines = [];
  const up = context.userProfile;

  if (up) {
    lines.push('[مشخصات فردی و هدف ورزشکار]:');
    if (up.age) lines.push(`• سن: ${up.age} سال`);
    if (up.currentWeightKg) {
      lines.push(`• وزن فعلی: ${up.currentWeightKg}kg${up.targetWeightKg ? ` (هدف: ${up.targetWeightKg}kg)` : ''}`);
    }
    if (up.trainingLevel) lines.push(`• سطح سابقه: ${up.trainingLevel}`);
    const injuries = (up.injuries || []).filter(id => id && id !== 'none');
    if (injuries.length) lines.push(`• هشدارهای آسیب مفاصل: ${injuries.join('، ')}`);
  }

  if (context.battery !== null && context.battery !== undefined) {
    lines.push(`• باتری آمادگی امروز: ${context.battery}٪`);
  }
  if (context.sleepHours !== null && context.sleepHours !== undefined) {
    lines.push(`• خواب دیشب: ${context.sleepHours} ساعت`);
  }
  if (context.caffeineMg) lines.push(`• کافئین مصرفی امروز: ${context.caffeineMg} میلی‌گرم`);

  const wp = context.workoutPlan;
  if (wp?.todayRoutine) {
    lines.push(`• برنامه امروز: «${wp.todayRoutine.name}»`);
  }

  return lines.length ? `\n${lines.join('\n')}` : '';
}

function buildMessages({ message, history = [], context = {}, systemPrompt = SYSTEM_PROMPT }) {
  const prior = history
    .filter(h => (h?.text || h?.content || '').trim().length > 0)
    .slice(-6)
    .map(h => ({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: String(h.text || h.content || '').trim()
    }));
  return [
    { role: 'system', content: `${systemPrompt}${formatContextForPrompt(context)}` },
    ...prior,
    { role: 'user', content: message }
  ];
}

const FALLBACK_SUGGESTIONS = [
  'برنامه تمرینی امروز',
  'تعویض هوشمند حرکت',
  'تحلیل ریکاوری و خواب'
];

function resolveExerciseCard(idOrName, note) {
  const resolved = resolveExerciseFromCatalogue(idOrName);
  if (!resolved) return null;
  return {
    id: resolved.id,
    name: exerciseNameFor(resolved) || resolved.n,
    note: note || null,
    ex: resolved
  };
}

/**
 * Pull the `[EXERCISES]` and `[SUGGESTIONS]` blocks out of the model reply so
 * the chat can render interactive exercise cards and follow-up chips.
 */
export function parseRouterReply(text, { maxExercises = 4 } = {}) {
  let replyText = text || '';
  let suggestions = [];
  const exercises = [];
  const seen = new Set();

  const exMatch = replyText.match(/(?:---\s*)?\[EXERCISES\]\s*([\s\S]*?)(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/i);
  if (exMatch) {
    replyText = replyText.replace(exMatch[0], '').trim();
    for (const rawLine of exMatch[1].split('\n')) {
      // Strip only real list markers: `- `, `* `, `• `, `1) `. Never strip digits,
      // otherwise catalogue ids like "0025" get eaten before resolution.
      const cleaned = rawLine.trim().replace(/^(?:[-*•]\s*|\d+[.)]\s*)/, '').trim();
      if (!cleaned) continue;
      const colonIdx = cleaned.indexOf(':');
      const idOrName = (colonIdx > -1 ? cleaned.slice(0, colonIdx) : cleaned).replace(/^\[(?:id:\s*)?|\]$/gi, '').trim();
      const note = colonIdx > -1 ? cleaned.slice(colonIdx + 1).trim() : '';
      const card = resolveExerciseCard(idOrName, note);
      if (card && !seen.has(card.id)) {
        seen.add(card.id);
        exercises.push(card);
      }
    }
  }

  const inlineRegex = /\[(?:ex|exercise):\s*([a-zA-Z0-9_-]+)(?:\s*\|\s*([^\]]+))?\]/gi;
  let inlineMatch;
  while ((inlineMatch = inlineRegex.exec(replyText)) !== null) {
    const card = resolveExerciseCard(inlineMatch[1], inlineMatch[2] || '');
    if (card && !seen.has(card.id)) {
      seen.add(card.id);
      exercises.push(card);
    }
  }
  replyText = replyText.replace(inlineRegex, '$1');

  if (exercises.length === 0) {
    for (const item of extractAllExercisesFromText(replyText)) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        exercises.push(item);
      }
    }
  }

  const sugMatch = replyText.match(/(?:---\s*)?(?:\[SUGGESTIONS\]|SUGGESTIONS:|پیشنهادهای بعدی:|شورت‌کات‌ها:|پیشنهادات:)\s*([\s\S]*?)$/i);
  if (sugMatch) {
    replyText = replyText.replace(sugMatch[0], '').trim();
    const lines = sugMatch[1]
      .split('\n')
      .map(l => l.replace(/^[-*•\d.)\]\s]+/, '').trim())
      .filter(l => l.length > 0 && !l.startsWith('[') && !l.startsWith('{'));
    if (lines.length) suggestions = lines.slice(0, 3);
  }

  if (suggestions.length < 3) {
    const existing = new Set(suggestions);
    for (const f of FALLBACK_SUGGESTIONS) {
      if (suggestions.length >= 3) break;
      if (!existing.has(f)) suggestions.push(f);
    }
  }

  return {
    reply: replyText.trim(),
    suggestions: suggestions.slice(0, 3),
    exercises: exercises.slice(0, maxExercises)
  };
}

/**
 * Single direct call to the Gemini 3.8 Flash Low proxy.
 * Tries the configured host, then the loopback alias when the host is unreachable.
 */
async function callProxy({ url, apiKey, model, messages, profile, signal }) {
  const payload = JSON.stringify({
    model,
    messages,
    temperature: profile.temperature,
    max_tokens: profile.maxTokens
  });

  const request = url => fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {})
    },
    body: payload
  }, profile.timeoutMs, signal);

  let res;
  try {
    res = await request(url);
  } catch (err) {
    if (signal?.aborted) throw err;
    const alt = buildFallbackUrl(url);
    if (!alt) throw err;
    res = await request(alt);
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Gemini 3.8 Flash Low proxy error (${res.status}): ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Empty reply from Gemini 3.8 Flash Low proxy');
  return text;
}

function offlineResult(message, context, isAdmin) {
  const local = generateClientAssistantResponse(message, context);
  if (!local?.isUnhandled) {
    return {
      ...local,
      metrics: local.metrics || [],
      provider: ROUTER_MODEL_ID,
      route: 'offline',
      isLiveLlm: false
    };
  }
  return {
    reply: isAdmin
      ? '⚠️ **پروکسی محلی در دسترس نیست (حالت ادمین):**\n' +
        `• سرویس \`${ROUTER_MODEL_ID}\` روی پروکسی لوکال پاسخ نداد.\n` +
        '• ابتدا سرویس پروکسی را بالا بیاورید یا آدرس آن را در تنظیمات روتر تغییر دهید.'
      : 'ارتباط با دستیار هوشمند برقرار نیست و پاسخ آنلاین در دسترس نیست.\n' +
        'لطفاً لحظاتی دیگر دوباره تلاش کنید یا از میانبرهای آماده استفاده کنید:',
    metrics: [{ label: 'وضعیت', value: 'آفلاین' }],
    suggestions: FALLBACK_SUGGESTIONS,
    exercises: [],
    action: { label: 'مشاهده برنامه تمرینی', route: '/plan' },
    provider: 'offline-router-fallback',
    route: 'offline',
    isLiveLlm: false
  };
}

/* ------------------------------------------------------------------ *
 * Public API
 * ------------------------------------------------------------------ */

/**
 * Route one assistant message to Gemini 3.8 Flash Low and return a normalised
 * result. Never rejects for network reasons: the last tier is the offline engine.
 *
 * @param {object}  opts
 * @param {string}  opts.message        user message (required)
 * @param {Array}   [opts.history]      prior turns
 * @param {object}  [opts.context]      biometric/workout context
 * @param {AbortSignal} [opts.signal]   cancel signal
 * @param {boolean} [opts.offlineOnly]  skip all network tiers
 * @param {string}  [opts.modelId]      accepted but always coerced to Gemini 3.8 Flash Low
 * @returns {Promise<{reply, suggestions, exercises, metrics, action, provider, route, isLiveLlm}>}
 */
export async function routeAssistantMessage({
  message,
  history = [],
  context = null,
  signal = null,
  offlineOnly = false,
  modelId = null,
  systemPrompt = SYSTEM_PROMPT
} = {}) {
  const text = String(message || '').trim();
  if (!text) {
    return {
      reply: '',
      suggestions: FALLBACK_SUGGESTIONS,
      exercises: [],
      metrics: [],
      action: null,
      provider: ROUTER_MODEL_ID,
      route: 'offline',
      isLiveLlm: false
    };
  }

  const userContext = context || extractUserBiometricContext();
  const savedPlan = answerTodayPlan(text, userContext);
  if (savedPlan) return { ...savedPlan, route: 'offline' };
  const intent = classifyIntent(text);
  const profile = profileForIntent(intent.latency);
  const config = getRouterConfig();
  const route = planRoute({ offlineOnly, proxyDown: isProxyBenched(routerHealth) });

  // Tier: offline
  if (route[0] === 'offline') {
    return offlineResult(text, userContext, isDevOrAdmin());
  }

  const messages = buildMessages({ message: text, history, context: userContext, systemPrompt });
  const body = {
    message: text,
    history,
    context: userContext,
    modelId: ROUTER_MODEL_ID,
    provider: ROUTER_PROVIDER,
    isAdmin: isDevOrAdmin()
  };

  // Tier: backend /api/assistant/chat (RAG, guardrails, shadow harness)
  if (route.includes('server')) {
    const started = Date.now();
    try {
      const res = await fetchWithTimeout('/api/assistant/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
      }, profile.timeoutMs, signal);

      if (res.ok) {
        const data = await res.json();
        const isSystemError =
          data?.ok === false ||
          data?.provider === 'system-error-admin' ||
          data?.provider === 'service-unavailable-user';

        if (data?.ok && !isSystemError) {
          let reply = data.reply || '';
          let suggestions = data.suggestions || [];
          let exercises = (data.exercises || [])
            .map(e => resolveExerciseCard(e.id || e.name, e.note))
            .filter(Boolean);

          // Server sometimes returns the raw markup; parse it client-side too.
          if (reply.includes('[EXERCISES]') || reply.includes('[SUGGESTIONS]')) {
            const parsed = parseRouterReply(reply);
            reply = parsed.reply;
            if (!exercises.length) exercises = parsed.exercises;
            if (!suggestions.length) suggestions = parsed.suggestions;
          }
          if (suggestions.length < 3) suggestions = parseRouterReply(`${reply}\n[SUGGESTIONS]`).suggestions;

          recordSuccess(routerHealth, 'server', Date.now() - started);
          return {
            reply,
            metrics: data.metrics || [],
            suggestions: suggestions.slice(0, 3),
            exercises: exercises.slice(0, 4),
            action: data.action || null,
            provider: ROUTER_MODEL_ID,
            route: 'server',
            intent: intent.id,
            latencyMs: data.latencyMs ?? Date.now() - started,
            guardrailAlerts: data.guardrailAlerts || null,
            isLiveLlm: !!data.isLiveLlm
          };
        }
      } else {
        recordFailure(routerHealth, 'server', `HTTP ${res.status}`);
      }
    } catch (err) {
      if (signal?.aborted) throw err;
      recordFailure(routerHealth, 'server', err.message);
    }
  }

  // Tier: direct call to the Gemini 3.8 Flash Low proxy
  if (route.includes('proxy')) {
    const started = Date.now();
    try {
      const raw = await callProxy({
        url: buildChatCompletionsUrl(config.baseUrl),
        apiKey: config.apiKey,
        model: ROUTER_MODEL_ID,
        messages,
        profile,
        signal
      });
      const parsed = parseRouterReply(raw);
      recordSuccess(routerHealth, 'proxy', Date.now() - started);
      return {
        reply: parsed.reply,
        metrics: [],
        suggestions: parsed.suggestions,
        exercises: parsed.exercises,
        action: null,
        provider: ROUTER_MODEL_ID,
        route: 'proxy',
        intent: intent.id,
        latencyMs: Date.now() - started,
        isLiveLlm: true
      };
    } catch (err) {
      if (signal?.aborted) throw err;
      recordFailure(routerHealth, 'proxy', err.message);
    }
  }

  // Tier: offline engine (always answers)
  return offlineResult(text, userContext, isDevOrAdmin());
}

/**
 * Streaming variant. Uses the backend SSE endpoint first, then the direct proxy
 * stream, then falls back to the buffered path above.
 *
 * @param {object}   opts
 * @param {(chunk: string) => void} [opts.onChunk] called per text delta
 */
export async function streamAssistantRoute({
  message,
  history = [],
  context = null,
  signal = null,
  onChunk = null,
  onStage = null,
  offlineOnly = false,
  systemPrompt = SYSTEM_PROMPT
} = {}) {
  const text = String(message || '').trim();
  if (!text || offlineOnly) {
    return routeAssistantMessage({ message, history, context, signal, offlineOnly });
  }

  const userContext = context || extractUserBiometricContext();
  const savedPlan = answerTodayPlan(text, userContext);
  if (savedPlan) {
    onChunk?.(savedPlan.reply);
    return { ...savedPlan, route: 'offline' };
  }
  const intent = classifyIntent(text);
  const profile = profileForIntent(intent.latency);

  try {
    const res = await fetch('/api/assistant/chat-stream', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        message: text,
        history,
        context: userContext,
        modelId: ROUTER_MODEL_ID,
        provider: ROUTER_PROVIDER,
        isAdmin: isDevOrAdmin()
      }),
      signal
    });
    if (!res.ok || !res.body) throw new Error(`Stream HTTP ${res.status}`);

    const done = await readRouterSseStream(res.body, onChunk, onStage);

    if (done) {
      const exercises = (done.exercises || [])
        .map(e => resolveExerciseCard(e.id || e.name, e.note))
        .filter(Boolean);
      return {
        reply: done.reply,
        kind: done.kind || 'answer',
        summary: done.summary || null,
        confidence: done.confidence || null,
        sources: done.sources || [],
        stages: done.stages || [],
        blocks: done.blocks || [],
        report: done.report || null,
        metrics: done.metrics || [],
        suggestions: done.suggestions || FALLBACK_SUGGESTIONS,
        exercises,
        action: done.action || null,
        actions: done.actions || (done.action ? [done.action] : []),
        provider: ROUTER_MODEL_ID,
        route: 'server-stream',
        intent: intent.id,
        guardrailAlerts: done.guardrailAlerts || null,
        isLiveLlm: !!done.isLiveLlm
      };
    }
  } catch (err) {
    if (signal?.aborted) throw err;
  }

  const result = await routeAssistantMessage({
    message,
    history,
    context: userContext,
    signal,
    systemPrompt
  });
  if (result.isLiveLlm && onChunk && result.reply) onChunk(result.reply);
  return result;
}

/**
 * Cheap liveness probe against the Gemini 3.8 Flash Low proxy.
 * @returns {Promise<{ok, baseUrl, modelId, latencyMs, error?}>}
 */
export async function probeRouter({ timeoutMs = 6000 } = {}) {
  return executeRouterProbe({
    config: getRouterConfig(),
    buildChatCompletionsUrl,
    fetchWithTimeout,
    routerModelId: ROUTER_MODEL_ID,
    routerHealth,
    recordSuccess,
    recordFailure,
    timeoutMs,
  });
}

/**
 * Introspect the router: locked model, active endpoint, tier ladder, health.
 */
export function getRouterStatus() {
  const config = getRouterConfig();
  return {
    modelId: ROUTER_MODEL_ID,
    provider: ROUTER_PROVIDER,
    locked: true,
    baseUrl: config.baseUrl,
    completionsUrl: buildChatCompletionsUrl(config.baseUrl),
    hasApiKey: !!config.apiKey,
    defaultPlan: planRoute({}),
    benchedPlan: planRoute({ proxyDown: true }),
    health: { ...routerHealth },
    benched: isProxyBenched(routerHealth)
  };
}

/** Reset the circuit breaker (e.g. after restarting the local proxy). */
export function resetRouterHealth() {
  Object.assign(routerHealth, createRouteHealth());
  return getRouterStatus();
}
