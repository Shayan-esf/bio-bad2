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

async function fetchFn(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(new Error(`API request timed out after ${timeoutMs}ms`));
  }, timeoutMs);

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

// Reset circuit breakers on start
assistantCircuitBreaker.reset('gemini');
assistantCircuitBreaker.reset('thk');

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
  const defaultModel = envValue('AI_MODEL', DEFAULT_GEMINI_MODEL);

  // If user explicitly chose a model
  if (requestedModel && requestedModel !== 'auto') {
    const isThk = requestedProvider === 'thk' ||
      requestedModel.startsWith('deepseek') ||
      requestedModel.startsWith('llama') ||
      requestedModel.startsWith('meta-llama') ||
      requestedModel.startsWith('gpt');
    return {
      modelId: requestedModel,
      provider: requestedProvider || (isThk ? 'thk' : 'gemini'),
      routerReason: 'مدل انتخابی کاربر'
    };
  }

  // Default optimal model: Gemini 3.8 Flash Low on local proxy
  return {
    modelId: defaultModel,
    provider: (defaultModel.startsWith('deepseek') || defaultModel.startsWith('llama') || defaultModel.startsWith('meta-llama') || defaultModel.startsWith('gpt')) ? 'thk' : 'gemini',
    routerReason: 'مدل پیش‌فرض متصل به پروکسی لوکال (Gemini 3.8 Flash Low)'
  };
}

export function getAssistantConfig(requestedModel = null, requestedProvider = null) {
  loadEnvIfPresent();

  const defaultModel = envValue('AI_MODEL', DEFAULT_GEMINI_MODEL);
  let cleanModel = requestedModel;
  if (!cleanModel || cleanModel === 'auto') {
    cleanModel = defaultModel;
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
    const callableModel = cleanModel.includes('/') ? cleanModel.split('/').pop() : cleanModel;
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
export async function callExternalLlm({ config, message, history = [], context = {} }) {
  const { provider, apiKey, baseUrl, model } = config;
  const messages = buildLlmMessages({ message, history, context });

  // TokenHarbor AI / OpenAI-compatible Chat Completions
  const cleanBase = (baseUrl || '').trim().replace(/\/+$/, '');
  const completionsUrl = cleanBase.endsWith('/v1')
    ? `${cleanBase}/chat/completions`
    : `${cleanBase}/v1/chat/completions`;

  const callableModel = (provider === 'thk' || completionsUrl.includes('tokenharbor.ai')) && (model || '').includes('/')
    ? model.split('/').pop()
    : (model || 'gpt-4o-mini');

  const requestPayload = {
    method: 'POST',
    headers: {
      'authorization': `Bearer ${apiKey}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: callableModel,
      messages,
      temperature: 0.7,
      max_tokens: 1200
    })
  };

  let res;
  try {
    res = await fetchFn(completionsUrl, requestPayload);
  } catch (primaryErr) {
    // If 127.0.0.1 failed, try localhost fallback (e.g. IPv6 / IPv4 binding)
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

  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content || '';
  return { reply, provider: provider || 'openai' };
}

/* Tier 2 failover and the shadow comparison want the same thing: TokenHarbor's DeepSeek-V3. The
   .env was already re-read by whoever resolved the primary config for this request. */
export function thkDeepseekConfig() {
  return {
    provider: 'thk',
    apiKey: envValue('THK_API_KEY', DEFAULT_THK_KEY),
    baseUrl: envValue('THK_BASE_URL', DEFAULT_THK_BASE),
    model: 'deepseek-chat'
  };
}
