/* HTTP routes for the AI Assistant (Chat, Status, and Conversation History).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import { getAssistantConfig } from './provider-client.js';
import { buildRagPrompt } from './rag/orchestrator.js';
import { SPORTS_SCIENCE_KB, searchSportsScienceKB, getSportsScienceEntry } from './rag/sports-science-kb.js';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { ASSISTANT_TOOL_SCHEMAS, executeTool } from './tools.js';
import { assistantCache } from './harness/cache.js';
import { assistantTelemetry } from './harness/telemetry.js';
import { assistantShadowRouter } from './harness/shadow.js';
import { runEvalSuite, GOLDEN_BENCHMARK_CASES } from './eval/eval-suite.js';
import { log } from '../../kernel/log.js';

export function assistantAdminRoutes({ json, readBody, readSession, callerIsAdmin, ruleFor, readHealthStore, db, loadHistory, saveHistory, historyStore, feedbackStore }) {
  return {
    'GET /api/assistant/circuit-breaker': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      json(res, 200, {
        ok: true,
        metrics: assistantCircuitBreaker.getMetrics()
      });
    },

    'POST /api/assistant/circuit-breaker/reset': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      assistantCircuitBreaker.reset('thk');
      assistantCircuitBreaker.reset('gemini');
      json(res, 200, {
        ok: true,
        reset: true,
        metrics: assistantCircuitBreaker.getMetrics()
      });
    },

    'GET /api/assistant/telemetry': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      json(res, 200, {
        ok: true,
        telemetry: assistantTelemetry.getReport(),
        shadowComparisons: assistantShadowRouter.getComparisons()
      });
    },

    'GET /api/assistant/cache/stats': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      json(res, 200, {
        ok: true,
        cache: assistantCache.getStats()
      });
    },

    'DELETE /api/assistant/cache': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      assistantCache.clear();
      json(res, 200, {
        ok: true,
        cleared: true
      });
    },

    'GET /api/assistant/eval/cases': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      json(res, 200, {
        ok: true,
        totalCases: GOLDEN_BENCHMARK_CASES.length,
        cases: GOLDEN_BENCHMARK_CASES
      });
    },

    'POST /api/assistant/eval/run': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      try {
        const body = await readBody(req);
        const modelId = body.modelId || 'deepseek-chat';
        const provider = body.provider || 'thk';
        const report = await runEvalSuite({ modelId, provider, verbose: false });
        json(res, 200, { ok: true, report });
      } catch {
        log.error('[assistant] Eval run error');
        json(res, 500, { ok: false, error: 'خطا در اجرای بنچ‌مارک ارزیابی' });
      }
    },

    'GET /api/assistant/tools': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      json(res, 200, {
        ok: true,
        tools: ASSISTANT_TOOL_SCHEMAS
      });
    },

    'POST /api/assistant/tools/execute': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, code: 'admin_required' });
      try {
        const body = await readBody(req);
        const name = String(body.name || '').trim();
        if (!name) {
          return json(res, 400, { ok: false, error: 'نام ابزار الزامی است' });
        }

        const user = readSession ? readSession(req) : null;
        const result = await executeTool(name, body.args || {}, {
          uid: user?.id,
          clientContext: body.context || {},
          readHealthStore
        });

        json(res, 200, { ok: true, name, result });
      } catch {
        log.error('[assistant] Tool execute error');
        json(res, 500, { ok: false, error: 'خطا در اجرای ابزار' });
      }
    },

    'GET /api/assistant/status': async (req, res) => {
      const cfg = getAssistantConfig();
      const userAccessRules = db?.aiConfig?.userAccessRules || {};
      const betaMode = !!userAccessRules.betaMode;
      const user = readSession ? readSession(req) : null;
      const adminCaller = callerIsAdmin(req);
      const isSpecialUser = Boolean(ruleFor(user));
      const hasBetaAccess = adminCaller || isSpecialUser || !betaMode;

      json(res, 200, {
        ok: true,
        provider: cfg.provider,
        hasApiKey: cfg.hasApiKey,
        model: cfg.model,
        providers: ['gonka', 'thk', 'gemini', 'local', 'openai', 'anthropic', 'compatible'],
        betaMode,
        hasBetaAccess,
        isSpecialUser,
        isAdmin: adminCaller
      });
    },

    'GET /api/assistant/rag-summary': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      const rag = buildRagPrompt({ uid: user?.id, message: '', readHealthStore });
      json(res, 200, { ok: true, rag });
    },

    'GET /api/assistant/knowledge': async (req, res) => {
      const urlObj = new URL(req.url || '/', 'http://localhost');
      const id = (urlObj.searchParams.get('id') || '').trim();
      if (id) {
        const entry = getSportsScienceEntry(id);
        return json(res, entry ? 200 : 404, entry ? { ok: true, total: 1, items: [entry] } : { ok: false, error: 'Knowledge entry not found', items: [] });
      }
      const q = (urlObj.searchParams.get('q') || '').trim();
      const category = (urlObj.searchParams.get('category') || '').trim() || null;
      const rawLimit = Number(urlObj.searchParams.get('limit'));
      const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(20, Math.floor(rawLimit)) : 14;
      const items = q
        ? searchSportsScienceKB(q, { limit, category })
        : (category ? SPORTS_SCIENCE_KB.filter(e => e.category === category) : SPORTS_SCIENCE_KB).slice(0, limit);
      json(res, 200, { ok: true, total: items.length, items });
    },

    'GET /api/assistant/history': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) {
        return json(res, 200, { ok: true, history: [] });
      }
      const history = loadHistory(user.id);
      json(res, 200, { ok: true, history });
    },

    'POST /api/assistant/history': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) {
        return json(res, 200, { ok: true, saved: false });
      }
      const body = await readBody(req);
      if (Array.isArray(body.history)) {
        saveHistory(user.id, body.history);
      }
      json(res, 200, { ok: true, saved: true });
    },

    'DELETE /api/assistant/history': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (user && user.id) {
        historyStore.remove(user.id);
      }
      json(res, 200, { ok: true, cleared: true });
    },

    'POST /api/assistant/feedback': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      const body = await readBody(req);
      const rating = body?.rating === 'up' || body?.rating === 'down' ? body.rating : null;
      if (!rating) return json(res, 400, { ok: false, error: 'rating must be up or down' });
      const list = feedbackStore.load('global');
      list.push({
        ts: new Date().toISOString(),
        uid: user?.id || 'guest',
        rating,
        messageId: String(body?.messageId || '').slice(0, 64),
        prompt: String(body?.prompt || '').slice(0, 400),
        reply: String(body?.reply || '').slice(0, 600),
        provider: String(body?.provider || '').slice(0, 64),
      });
      feedbackStore.save('global', list);
      json(res, 200, { ok: true, saved: true });
    },

    'GET /api/assistant/feedback': async (req, res) => {
      if (!callerIsAdmin(req)) return json(res, 403, { ok: false, error: 'forbidden' });
      const items = feedbackStore.load('global');
      json(res, 200, { ok: true, count: items.length, items: items.slice(-50).reverse() });
    }
  };
}
