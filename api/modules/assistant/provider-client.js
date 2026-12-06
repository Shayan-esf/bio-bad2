/* The provider side of the assistant: which model answers, how the request is made, and
 * what comes back. It is told what to say — the prompt and the RAG block are handed in — and it
 * knows nothing about biometrics, the cache or the guardrails.
 */
import { fetch as undiciFetch } from 'undici';
import path from 'node:path';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { buildLlmMessages } from './prompt-build.js';
import { dataDir, envValue, reloadEnvFile } from '../../kernel/config.js';

const DATA = dataDir();
const rawFetch = typeof globalThis.fetch === 'function' ? globalThis.fetch : undiciFetch;

async function fetchFn(url, options = {}, timeoutMs = 25000) {
  // If calling local proxy (127.0.0.1:30128), fail fast (2.5s) so closed port does not stall chat
  const effectiveTimeout = url.includes('30128') ? 2500 : timeoutMs;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(new Error(`API request timed out after ${effectiveTimeout}ms`));
  }, effectiveTimeout);

  try {
    const res = await rawFetch(url, {
      ...options,
      signal: options.signal || controller.signal
    });
    return res;
  } finally {
    clearTimeout(timeoutId);
  }
}

const DEFAULT_GEMINI_KEY = 'sk-96937840db2cb11f-lr26wh-c1077fbd';
const DEFAULT_GEMINI_BASE = 'http://127.0.0.1:30128/v1';
const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash-low';

const DEFAULT_THK_KEY = 'thk_live_u4y1yFRtDo5GPn9PBOVqvYs6809XNUqyMu33UHHxFi7ouB0csf7lZwqu6zE_1RgY';
const DEFAULT_THK_BASE = 'https://tokenharbor.ai/v1';
const DEFAULT_THK_MODEL = 'deepseek-v4-flash:free';

const DEFAULT_GONKA_KEY = 'sk_c7a5a1df370f46a898ee327e9eec2b3d8e2482a1da6243dba3384b4c5bcbb972';
const DEFAULT_GONKA_BASE = 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka';
const DEFAULT_GONKA_MODEL = 'deepseek-ai/DeepSeek-V4-Flash-0731';

// Reset circuit breakers on start
assistantCircuitBreaker.reset('gemini');
assistantCircuitBreaker.reset('thk');
assistantCircuitBreaker.reset('gonka');

/* Re-read the .env on every call, and let the file win over the inherited environment — this is
   how an admin who edits .env mid-session is heard without a restart. Beside the process, one
   level above it, and inside DATA_DIR: the first file that exists is the one read. */
function loadEnvIfPresent() {
  reloadEnvFile([
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '..', '.env'),
    path.join(DATA, '.env')
  ]);
}

export function resolveSmartModelForQuery(query = '', requestedModel = null, requestedProvider = null) {
  loadEnvIfPresent();
  const defaultProvider = envValue('AI_PROVIDER', 'gonka');
  const defaultModel = envValue('AI_MODEL', DEFAULT_GONKA_MODEL);

  // If user explicitly chose a model or provider
  if ((requestedModel && requestedModel !== 'auto') || requestedProvider) {
    if (requestedProvider === 'gonka' || requestedModel === 'shayan' || requestedModel === DEFAULT_GONKA_MODEL || requestedModel?.includes('0731')) {
      const resolvedModel = (!requestedModel || requestedModel === 'shayan' || requestedModel === 'auto')
        ? DEFAULT_GONKA_MODEL
        : requestedModel;
      return {
        modelId: resolvedModel,
        provider: 'gonka',
        routerReason: 'مدل و ارائه‌دهنده اختصاصی گون‌کا (دیپ‌سیک V4)'
      };
    }

    const isThk = requestedProvider === 'thk' ||
      (requestedModel && (
        requestedModel.startsWith('deepseek') ||
        requestedModel.startsWith('llama') ||
        requestedModel.startsWith('meta-llama') ||
        requestedModel.startsWith('gpt')
      ));
    let finalModel = requestedModel || (isThk ? 'deepseek-v4-flash:free' : defaultModel);
    if (finalModel === 'deepseek-chat' || finalModel === 'deepseek') {
      finalModel = 'deepseek-v4-flash:free';
    }
    return {
      modelId: finalModel,
      provider: requestedProvider || (isThk ? 'thk' : defaultProvider),
      routerReason: 'مدل انتخابی کاربر'
    };
  }

  // Default optimal model: DeepSeek V4 on Gonka Provider
  return {
    modelId: defaultModel,
    provider: defaultProvider,
    routerReason: 'مدل پیش‌فرض گون‌کا دیپ‌سیک (DeepSeek V4 Flash)'
  };
}

export function getAssistantConfig(requestedModel = null, requestedProvider = null) {
  loadEnvIfPresent();

  const defaultProvider = envValue('AI_PROVIDER', 'gonka');
  const defaultModel = envValue('AI_MODEL', DEFAULT_GONKA_MODEL);
  let cleanModel = requestedModel;
  if (!cleanModel || cleanModel === 'auto') {
    cleanModel = defaultModel;
  }
  const cleanProvider = requestedProvider || (cleanModel === DEFAULT_GONKA_MODEL ? 'gonka' : defaultProvider);

  // Gonka AI / Supabase Edge Function
  const isGonka = cleanProvider === 'gonka' || cleanModel === 'shayan' || cleanModel === DEFAULT_GONKA_MODEL || cleanModel?.includes('0731');
  if (isGonka) {
    const apiKey = envValue('GONKA_API_KEY', DEFAULT_GONKA_KEY);
    const baseUrl = envValue('GONKA_BASE_URL', DEFAULT_GONKA_BASE);
    return {
      provider: 'gonka',
      apiKey,
      baseUrl,
      model: (!cleanModel || cleanModel === 'shayan') ? DEFAULT_GONKA_MODEL : cleanModel,
      hasApiKey: !!apiKey
    };
  }

  // TokenHarbor specific models
  const isThk = cleanModel.startsWith('deepseek') ||
    cleanModel.startsWith('llama') ||
    cleanModel.startsWith('meta-llama') ||
    cleanModel.startsWith('gpt') ||
    requestedProvider === 'thk';

  if (isThk) {
    const apiKey = envValue('THK_API_KEY', DEFAULT_THK_KEY);
    const baseUrl = envValue('THK_BASE_URL', DEFAULT_THK_BASE);
    // Strip maker prefixes (e.g. meta-llama/ or openai/) for TokenHarbor compatibility
    let callableModel = cleanModel.includes('/') ? cleanModel.split('/').pop() : cleanModel;
    if (callableModel === 'deepseek-chat' || callableModel === 'deepseek') {
      callableModel = 'deepseek-v4-flash:free';
    }
    return {
      provider: 'thk',
      apiKey,
      baseUrl,
      model: callableModel,
      hasApiKey: !!apiKey
    };
  }

  // Primary Gemini Proxy (http://127.0.0.1:30128/v1)
  const apiKey = envValue('GEMINI_API_KEY', envValue('AI_API_KEY', DEFAULT_GEMINI_KEY));
  const baseUrl = envValue('GEMINI_BASE_URL', envValue('AI_BASE_URL', DEFAULT_GEMINI_BASE));
  const model = cleanModel;

  return {
    provider: 'gemini',
    apiKey,
    baseUrl,
    model,
    hasApiKey: !!apiKey
  };
}

/**
 * Call external LLM endpoint
 */
export async function callExternalLlm({ config, message, history = [], context = {}, tools = null, toolExecutor = null }) {
  const { provider, apiKey, baseUrl, model } = config;
  const messages = buildLlmMessages({ message, history, context });

  // TokenHarbor AI / Gonka / OpenAI-compatible Chat Completions
  const cleanBase = (baseUrl || '').trim().replace(/\/+$/, '');
  let completionsUrl;
  if (cleanBase.endsWith('/chat/completions')) {
    completionsUrl = cleanBase;
  } else if (cleanBase.endsWith('/v1') || cleanBase.includes('/functions/v1/')) {
    completionsUrl = `${cleanBase}/chat/completions`;
  } else {
    completionsUrl = `${cleanBase}/v1/chat/completions`;
  }

  let callableModel = (provider === 'thk' || completionsUrl.includes('tokenharbor.ai')) && (model || '').includes('/')
    ? model.split('/').pop()
    : (model || 'deepseek-v4-flash:free');

  if (callableModel === 'deepseek-chat' || callableModel === 'deepseek') {
    callableModel = 'deepseek-v4-flash:free';
  }

  const formattedTools = Array.isArray(tools) && tools.length > 0
    ? tools.map(t => ({ type: 'function', function: t }))
    : undefined;

  const sendCompletion = async (msgs, includeTools = true) => {
    const bodyObj = {
      model: callableModel,
      messages: msgs,
      temperature: 0.7,
      max_tokens: 1200
    };
    if (includeTools && formattedTools) {
      bodyObj.tools = formattedTools;
      bodyObj.tool_choice = 'auto';
    }
    const requestPayload = {
      method: 'POST',
      headers: {
        'authorization': `Bearer ${apiKey}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify(bodyObj)
    };

    let res;
    try {
      res = await fetchFn(completionsUrl, requestPayload);
    } catch (primaryErr) {
      if (completionsUrl.includes('127.0.0.1')) {
        const altUrl = completionsUrl.replace('127.0.0.1', 'localhost');
        try {
          res = await fetchFn(altUrl, requestPayload);
        } catch {
          throw primaryErr;
        }
      } else {
        throw primaryErr;
      }
    }

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`LLM error (${res.status}): ${err}`);
    }
    return res.json();
  };

  let data = await sendCompletion(messages, true);
  let choiceMsg = data.choices?.[0]?.message;

  // Bounded tool-calling loop (max 2 rounds)
  let rounds = 0;
  while (choiceMsg?.tool_calls?.length && typeof toolExecutor === 'function' && rounds < 2) {
    rounds += 1;
    messages.push({
      role: 'assistant',
      content: choiceMsg.content || null,
      tool_calls: choiceMsg.tool_calls
    });

    for (const tc of choiceMsg.tool_calls) {
      let args = {};
      try {
        args = typeof tc.function?.arguments === 'string'
          ? JSON.parse(tc.function.arguments || '{}')
          : (tc.function?.arguments || {});
      } catch {
        args = {};
      }
      const toolResult = await toolExecutor(tc.function?.name, args);
      messages.push({
        role: 'tool',
        tool_call_id: tc.id,
        content: JSON.stringify(toolResult)
      });
    }

    data = await sendCompletion(messages, rounds < 2);
    choiceMsg = data.choices?.[0]?.message;
  }

  const reply = choiceMsg?.content || data.reply || data.response || data.message || (typeof data === 'string' ? data : '');
  return { reply, provider: provider || 'openai', toolRounds: rounds };
}

/* Tier 2 failover and the shadow comparison want the same thing: TokenHarbor's DeepSeek-V3. The
   .env was already re-read by whoever resolved the primary config for this request. */
export function thkDeepseekConfig() {
  return {
    provider: 'thk',
    apiKey: envValue('THK_API_KEY', DEFAULT_THK_KEY),
    baseUrl: envValue('THK_BASE_URL', DEFAULT_THK_BASE),
    model: envValue('THK_MODEL', 'deepseek-v4-flash:free')
  };
}
