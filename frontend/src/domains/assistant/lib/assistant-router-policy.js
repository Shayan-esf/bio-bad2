import { AI_PROVIDERS } from './ai-models-manager.js';

export const ROUTER_MODEL_ID = 'gemini-3.8-flash-low';
export const ROUTER_PROVIDER = 'gemini';

export const DEFAULT_ROUTER_BASE_URL =
  AI_PROVIDERS?.gemini?.baseUrl || 'http://127.0.0.1:30128/v1';

export const FAILURE_THRESHOLD = 2;
export const COOLDOWN_MS = 30000;

export const DEFAULT_TIMEOUT_MS = 20000;

export function lockModelId(requested = null) {
  if (!requested) return ROUTER_MODEL_ID;
  const id = String(requested).trim().toLowerCase();
  if (id === ROUTER_MODEL_ID || id === 'auto' || id === 'gemini') return ROUTER_MODEL_ID;
  if (id.startsWith('gemini') || id.startsWith('gemma')) return ROUTER_MODEL_ID;
  return ROUTER_MODEL_ID;
}

export function buildChatCompletionsUrl(baseUrl) {
  const clean = String(baseUrl || DEFAULT_ROUTER_BASE_URL).trim().replace(/\/+$/, '');
  if (!clean) return `${DEFAULT_ROUTER_BASE_URL.replace(/\/+$/, '')}/chat/completions`;
  return clean.endsWith('/v1') ? `${clean}/chat/completions` : `${clean}/v1/chat/completions`;
}

export function buildFallbackUrl(url) {
  if (url.includes('127.0.0.1')) return url.replace('127.0.0.1', 'localhost');
  if (url.includes('localhost')) return url.replace('localhost', '127.0.0.1');
  return null;
}

export function classifyIntent(message = '') {
  const q = String(message).toLowerCase();
  const rules = [
    { id: 'emergency', patterns: ['درد', 'آسیب', 'مجبور', 'حاد', 'خون', 'بی حسی', 'بی‌حسی', 'سرگیجه', 'غش'], latency: 'fast' },
    { id: 'realtime', patterns: ['الان', 'همین الان', 'همین‌الان', 'این ست', 'دیکلی', 'اسلات', 'جایگزین', 'اشغال دستگاه', 'تعویض'], latency: 'fast' },
    { id: 'recovery', patterns: ['خواب', 'ریکاوری', 'خستگی', 'دیسلود', 'کوفتگی', 'استراحت'], latency: 'balanced' },
    { id: 'programming', patterns: ['برنامه', 'اسپلیت', 'تقسیم', 'حجم', 'پیشرفت', 'اورهالود', 'ست', 'تکرار', 'وزنه'], latency: 'balanced' },
    { id: 'nutrition', patterns: ['کالری', 'پروتئین', 'کراتین', 'تغذیه', 'رژیم', 'وی', 'کازئین', 'مکمل'], latency: 'balanced' }
  ];
  for (const rule of rules) {
    if (rule.patterns.some(p => q.includes(p))) return { id: rule.id, latency: rule.latency };
  }
  return { id: 'general', latency: 'balanced' };
}

const LATENCY_PROFILE = {
  fast: { temperature: 0.5, maxTokens: 700, timeoutMs: 12000 },
  balanced: { temperature: 0.7, maxTokens: 1100, timeoutMs: DEFAULT_TIMEOUT_MS }
};

export function profileForIntent(intent = 'balanced') {
  return LATENCY_PROFILE[intent] || LATENCY_PROFILE.balanced;
}

export function planRoute({ offlineOnly = false, proxyDown = false } = {}) {
  if (offlineOnly) return ['offline'];
  if (proxyDown) return ['server', 'offline'];
  return ['server', 'proxy', 'offline'];
}

export function createRouteHealth() {
  return {
    consecutiveFailures: 0,
    benchedUntil: 0,
    totalRequests: 0,
    totalFailures: 0,
    lastRoute: null,
    lastLatencyMs: null,
    lastError: null
  };
}

export function isProxyBenched(health = createRouteHealth(), now = Date.now()) {
  return Boolean(health && health.benchedUntil > now);
}

export function recordSuccess(health, route, latencyMs = null) {
  health.consecutiveFailures = 0;
  health.benchedUntil = 0;
  health.totalRequests += 1;
  health.lastRoute = route;
  health.lastLatencyMs = latencyMs;
  health.lastError = null;
  return health;
}

export function recordFailure(health, route, error = null) {
  health.consecutiveFailures += 1;
  health.totalRequests += 1;
  health.totalFailures += 1;
  health.lastRoute = route;
  health.lastError = error;
  if (health.consecutiveFailures >= FAILURE_THRESHOLD) {
    health.benchedUntil = Date.now() + COOLDOWN_MS;
    health.consecutiveFailures = 0;
  }
  return health;
}
