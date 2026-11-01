/* HTTP routes for the AI Assistant (Chat, Status, and Conversation History).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import fs from 'node:fs';
import path from 'node:path';
import { getAssistantConfig, processAssistantChat, streamAssistantChat } from './engine.js';
import { buildRagPrompt } from './rag/orchestrator.js';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { ASSISTANT_TOOL_SCHEMAS, executeTool } from './tools.js';
import { assistantCache } from './harness/cache.js';
import { assistantTelemetry } from './harness/telemetry.js';
import { assistantShadowRouter } from './harness/shadow.js';
import { runEvalSuite, GOLDEN_BENCHMARK_CASES } from './eval/eval-suite.js';

const DATA = process.env.DATA_DIR || '/data';

function historyFileFor(uid) {
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `assistant-history-${safeUid}.json`);
}

function loadHistory(uid) {
  if (!uid) return [];
  try {
    const file = historyFileFor(uid);
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch {}
  return [];
}

function saveHistory(uid, history) {
  if (!uid) return;
  try {
    const file = historyFileFor(uid);
    fs.writeFileSync(file, JSON.stringify(history.slice(-30), null, 2), 'utf8');
  } catch (err) {
    console.error('[assistant] Failed to persist history:', err.message);
  }
}

export function assistantRoutes({ json, readBody, readSession }) {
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
        const host = req.headers?.host || '';
        const isAdmin = Boolean(
          user?.isAdmin ||
          user?.role === 'admin' ||
          body.isAdmin ||
          context.isAdmin ||
          host.includes('localhost') ||
          host.includes('127.0.0.1')
        );

        const result = await processAssistantChat({
          uid: user?.id,
          message,
          history,
          context,
          modelId: body.modelId,
          provider: body.provider,
          isAdmin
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
        console.error('[assistant] Chat error:', err);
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
        const host = req.headers?.host || '';
        const isAdmin = Boolean(
          user?.isAdmin ||
          user?.role === 'admin' ||
          body.isAdmin ||
          context.isAdmin ||
          host.includes('localhost') ||
          host.includes('127.0.0.1')
        );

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
          isAdmin,
          signal: abortController.signal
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
        console.error('[assistant] Stream error:', err);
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
        console.error('[assistant] Eval run error:', err);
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
          clientContext: body.context || {}
        });

        json(res, 200, { ok: true, name, result });
      } catch (err) {
        console.error('[assistant] Tool execute error:', err);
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
      const rag = buildRagPrompt({ uid: user?.id, message: '' });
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
        try {
          const file = historyFileFor(user.id);
          if (fs.existsSync(file)) fs.unlinkSync(file);
        } catch {}
      }
      json(res, 200, { ok: true, cleared: true });
    }
  };
}
