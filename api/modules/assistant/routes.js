/* HTTP routes for the AI Assistant (Chat, Status, and Conversation History).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import { getAssistantConfig } from './provider-client.js';
import { processAssistantChat, streamAssistantChat } from './engine.js';
import { buildRagPrompt } from './rag/orchestrator.js';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { ASSISTANT_TOOL_SCHEMAS, executeTool } from './tools.js';
import { assistantCache } from './harness/cache.js';
import { assistantTelemetry } from './harness/telemetry.js';
import { assistantShadowRouter } from './harness/shadow.js';
import { runEvalSuite, GOLDEN_BENCHMARK_CASES } from './eval/eval-suite.js';
import { dataDir } from '../../kernel/config.js';
import { createDocumentStore } from '../../store/document.js';
import { log } from '../../kernel/log.js';

const DATA = dataDir();

/* The conversation history is a per-uid JSON array, which is exactly what store/document.js was
   extracted for: the write is durable, and the last-30-turns cap lives in the shape. */
const historyStore = createDocumentStore({
  dataDir: DATA,
  prefix: 'assistant-history',
  tag: 'assistant',
  shape: value => (Array.isArray(value) ? value.slice(-30) : [])
});

function loadHistory(uid) {
  return uid ? historyStore.load(uid) : [];
}

function saveHistory(uid, history) {
  if (!uid) return;
  historyStore.save(uid, history);
}

export function assistantRoutes({ json, readBody, readSession, readHealthStore, isAdmin, localAdmin }) {
  /* Admin used to be decided here from `body.isAdmin`, `context.isAdmin` and a Host header match, so
     any client could ask for the developer-flavoured answers. Now it is the same decision the rest of
     the API makes: a signed-in admin, or the loopback dev user when ADMIN_LOCAL_AUTH is on. */
  function callerIsAdmin(req) {
    const user = (readSession ? readSession(req) : null) || (localAdmin ? localAdmin(req) : null);
    return Boolean(user && isAdmin && isAdmin(user));
  }
  return {
    'POST /api/assistant/chat': async (req, res) => {
      try {
        const body = await readBody(req);
        const message = String(body.message || '').trim();
        if (!message) {
          return json(res, 400, { ok: false, error: 'پیام خالی ارسال شده است' });
        }

        const history = Array.isArray(body.history) ? body.history : [];
        const context = body.context && typeof body.context === 'object' ? body.context : {};
        const user = readSession ? readSession(req) : null;

        const result = await processAssistantChat({
          uid: user?.id,
          message,
          history,
          context,
          modelId: body.modelId,
          provider: body.provider,
          isAdmin: callerIsAdmin(req),
          readHealthStore
        });

        // Optionally persist to user session history if signed in
        if (user && user.id && body.saveHistory !== false) {
          const userHistory = loadHistory(user.id);
          userHistory.push({
            id: 'turn_' + Date.now(),
            userMessage: message,
            assistantReply: result.reply,
            metrics: result.metrics,
            suggestions: result.suggestions,
            action: result.action,
            createdAt: new Date().toISOString()
          });
          saveHistory(user.id, userHistory);
        }

        json(res, 200, { ok: true, ...result });
      } catch (err) {
        log.error('[assistant] Chat error:', err);
        json(res, 500, { ok: false, error: err.message || 'خطای داخلی در دستیار هوشمند' });
      }
    },

    'POST /api/assistant/chat-stream': async (req, res) => {
      try {
        const body = await readBody(req);
        const message = String(body.message || '').trim();
        if (!message) {
          return json(res, 400, { ok: false, error: 'پیام خالی ارسال شده است' });
        }

        const history = Array.isArray(body.history) ? body.history : [];
        const context = body.context && typeof body.context === 'object' ? body.context : {};
        const user = readSession ? readSession(req) : null;

        // Setup Server-Sent Events headers
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*'
        });

        const abortController = new AbortController();
        req.on('close', () => {
          abortController.abort();
        });

        let finalResult = null;
        for await (const packet of streamAssistantChat({
          uid: user?.id,
          message,
          history,
          context,
          modelId: body.modelId,
          provider: body.provider,
          isAdmin: callerIsAdmin(req),
          signal: abortController.signal, readHealthStore
        })) {
          if (res.writableEnded) break;
          res.write(`data: ${JSON.stringify(packet)}\n\n`);
          if (packet.type === 'done') {
            finalResult = packet;
          }
        }

        // Persist completed conversation turn to history if signed in
        if (user && user.id && finalResult && body.saveHistory !== false) {
          const userHistory = loadHistory(user.id);
          userHistory.push({
            id: 'turn_' + Date.now(),
            userMessage: message,
            assistantReply: finalResult.reply,
            metrics: finalResult.metrics,
            suggestions: finalResult.suggestions,
            exercises: finalResult.exercises,
            action: finalResult.action,
            createdAt: new Date().toISOString()
          });
          saveHistory(user.id, userHistory);
        }

        if (!res.writableEnded) {
          res.write('data: [DONE]\n\n');
          res.end();
        }
      } catch (err) {
        log.error('[assistant] Stream error:', err);
        if (!res.headersSent) {
          json(res, 500, { ok: false, error: err.message || 'خطای سرور در پخش زنده' });
        } else if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
          res.end();
        }
      }
    },

    'GET /api/assistant/circuit-breaker': async (req, res) => {
      json(res, 200, {
        ok: true,
        metrics: assistantCircuitBreaker.getMetrics()
      });
    },

    'POST /api/assistant/circuit-breaker/reset': async (req, res) => {
      assistantCircuitBreaker.reset('thk');
      assistantCircuitBreaker.reset('gemini');
      json(res, 200, {
        ok: true,
        reset: true,
        metrics: assistantCircuitBreaker.getMetrics()
      });
    },

    'GET /api/assistant/telemetry': async (req, res) => {
      json(res, 200, {
        ok: true,
        telemetry: assistantTelemetry.getReport(),
        shadowComparisons: assistantShadowRouter.getComparisons()
      });
    },

    'GET /api/assistant/cache/stats': async (req, res) => {
      json(res, 200, {
        ok: true,
        cache: assistantCache.getStats()
      });
    },

    'DELETE /api/assistant/cache': async (req, res) => {
      assistantCache.clear();
      json(res, 200, {
        ok: true,
        cleared: true
      });
    },

    'GET /api/assistant/eval/cases': async (req, res) => {
      json(res, 200, {
        ok: true,
        totalCases: GOLDEN_BENCHMARK_CASES.length,
        cases: GOLDEN_BENCHMARK_CASES
      });
    },

    'POST /api/assistant/eval/run': async (req, res) => {
      try {
        const body = await readBody(req);
        const modelId = body.modelId || 'deepseek-chat';
        const provider = body.provider || 'thk';
        const report = await runEvalSuite({ modelId, provider, verbose: false });
        json(res, 200, { ok: true, report });
      } catch (err) {
        log.error('[assistant] Eval run error:', err);
        json(res, 500, { ok: false, error: err.message || 'خطا در اجرای بنچ‌مارک ارزیابی' });
      }
    },

    'GET /api/assistant/tools': async (req, res) => {
      json(res, 200, {
        ok: true,
        tools: ASSISTANT_TOOL_SCHEMAS
      });
    },

    'POST /api/assistant/tools/execute': async (req, res) => {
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
      } catch (err) {
        log.error('[assistant] Tool execute error:', err);
        json(res, 500, { ok: false, error: err.message || 'خطا در اجرای ابزار' });
      }
    },

    'GET /api/assistant/status': async (req, res) => {
      const cfg = getAssistantConfig();
      json(res, 200, {
        ok: true,
        provider: cfg.provider,
        hasApiKey: cfg.hasApiKey,
        model: cfg.model,
        providers: ['thk', 'local', 'openai', 'anthropic', 'compatible']
      });
    },

    'GET /api/assistant/rag-summary': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      const rag = buildRagPrompt({ uid: user?.id, message: '', readHealthStore });
      json(res, 200, { ok: true, rag });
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
    }
  };
}
