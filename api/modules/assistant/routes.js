import { checkSafetyAndDomain } from './harness/shield.js';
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

const feedbackStore = createDocumentStore({
  dataDir: DATA,
  prefix: 'assistant-feedback',
  tag: 'assistant-feedback',
  shape: value => (Array.isArray(value) ? value.slice(-200) : [])
});

function loadHistory(uid) {
  return uid ? historyStore.load(uid) : [];
}

function saveHistory(uid, history) {
  if (!uid) return;
  historyStore.save(uid, history);
}

export function assistantRoutes({ json, readBody, readSession, readHealthStore, isAdmin, localAdmin, db, readState }) {
  function checkAndIncrementTierQuota(req, user, isAdminUser, skipUsage = false) {
    const userAccessRules = db?.aiConfig?.userAccessRules || {};
    const specialUsers = Array.isArray(userAccessRules.specialUsers) ? userAccessRules.specialUsers : [];
    const specialRule = specialUsers.find(u =>
      u.userId && (
        u.userId === user?.id ||
        u.userId === user?.username ||
        (user?.name && u.userId.toLowerCase() === user.name.toLowerCase()) ||
        (user && (u.userId === 'shayan' || u.userId === 'admin') && (user.id === 'shayan' || user.username === 'shayan' || user.role === 'admin' || isAdminUser))
      )
    );

    const userState = (readState && user?.id) ? readState(user.id) : null;
    const userTier = isAdminUser ? 'admin' : (userState?.subscription?.tier || user?.subscriptionTier || 'basic');
    const tierLimits = db?.aiConfig?.tierLimits || {
      basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true },
      plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true },
      premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true }
    };

    const baseTierConfig = tierLimits[userTier] || tierLimits.premium || tierLimits.basic || { dailyMessageCap: 10, maxTokens: 1024 };
    const betaMode = !!userAccessRules.betaMode;
    const isSpecialUser = !!specialRule;

    if (betaMode && !isAdminUser && !isSpecialUser) {
      return {
        ok: false,
        status: 403,
        betaRestricted: true,
        error: 'دستیار هوشمند در حال حاضر در فاز آزمایشی (بتا) است. دسترسی فقط برای مدیران و کاربران مجاز آزمایشی فعال می‌باشد.',
        code: 'BETA_ACCESS_RESTRICTED'
      };
    }

    const tierConfig = specialRule
      ? {
          ...baseTierConfig,
          dailyMessageCap: specialRule.dailyMessageCap !== undefined ? specialRule.dailyMessageCap : (isAdminUser ? 0 : baseTierConfig.dailyMessageCap),
          maxTokens: specialRule.maxTokens !== undefined ? specialRule.maxTokens : (baseTierConfig.maxTokens || 4096),
          provider: specialRule.provider || 'gonka',
          model: specialRule.model || 'deepseek-ai/DeepSeek-V4-Flash-0731',
          isSpecialUser: true
        }
      : {
          ...baseTierConfig,
          provider: userAccessRules.tierProviders?.[userTier] || (isAdminUser ? (db?.aiConfig?.activeProvider || 'gonka') : null)
        };

    if (isAdminUser) {
      return { ok: true, tier: 'admin', maxTokens: tierConfig.maxTokens || 4096, tierConfig };
    }

    const allowGuest = db?.aiConfig?.allowGuestAi !== undefined ? db.aiConfig.allowGuestAi : true;
    if (!user && !allowGuest) {
      return {
        ok: false,
        status: 403,
        error: 'دسترسی مهمان به هوش مصنوعی غیرفعال است. لطفاً وارد حساب کاربری خود شوید.',
        code: 'GUEST_AI_DISABLED'
      };
    }

    if (skipUsage) return { ok: true, tier: userTier, maxTokens: tierConfig.maxTokens, tierConfig };

    const todayDate = new Date().toISOString().slice(0, 10);
    const trackingId = user?.id || `anon_${req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || 'guest'}`;
    const usageKey = `${todayDate}:${trackingId}`;

    if (db) {
      db.aiDailyUsage = db.aiDailyUsage || {};
      const usedToday = db.aiDailyUsage[usageKey] || 0;
      if (tierConfig.dailyMessageCap > 0 && usedToday >= tierConfig.dailyMessageCap) {
        const tierNameFa = specialRule
          ? `کاربر ویژه (${specialRule.userId})`
          : (userTier === 'premium' ? 'پریمیوم (VIP)' : userTier === 'plus' ? 'پلاس (پولی)' : 'پایه (رایگان)');
        return {
          ok: false,
          status: 429,
          error: `سقف پیام‌های مجاز روزانه شما در سطح اشتراک ${tierNameFa} (${tierConfig.dailyMessageCap} پیام) به پایان رسیده است. برای ارسال پیام‌های بیشتر، سطح اشتراک خود را ارتقا دهید.`,
          code: 'TIER_QUOTA_EXCEEDED',
          tier: userTier,
          dailyMessageCap: tierConfig.dailyMessageCap,
          used: usedToday
        };
      }
      db.aiDailyUsage[usageKey] = usedToday + 1;

      if (db.aiUsageStats) {
        db.aiUsageStats.totalRequestsToday = (db.aiUsageStats.totalRequestsToday || 0) + 1;
        if (db.aiUsageStats.tierBreakdown && db.aiUsageStats.tierBreakdown[userTier]) {
          db.aiUsageStats.tierBreakdown[userTier].requests = (db.aiUsageStats.tierBreakdown[userTier].requests || 0) + 1;
        }
      }
    }

    return { ok: true, tier: userTier, maxTokens: tierConfig.maxTokens, tierConfig };
  }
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
        const adminCaller = callerIsAdmin(req);
        const quotaCheck = checkAndIncrementTierQuota(req, user, adminCaller, checkSafetyAndDomain(message, history).blocked);
        if (!quotaCheck.ok) {
          return json(res, quotaCheck.status || 429, { ok: false, error: quotaCheck.error, code: quotaCheck.code, ...quotaCheck });
        }

        const effectiveProvider = body.provider || quotaCheck.tierConfig?.provider || null;
        const effectiveModel = body.modelId || quotaCheck.tierConfig?.model || null;

        const result = await processAssistantChat({
          uid: user?.id,
          message,
          history,
          context,
          modelId: effectiveModel,
          provider: effectiveProvider,
          isAdmin: callerIsAdmin(req),
          readHealthStore
        });

        if (effectiveProvider) {
          result.metrics = { ...(result.metrics || {}), provider: effectiveProvider };
        }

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
        const adminCaller = callerIsAdmin(req);
        const quotaCheck = checkAndIncrementTierQuota(req, user, adminCaller, checkSafetyAndDomain(message, history).blocked);
        if (!quotaCheck.ok) {
          return json(res, quotaCheck.status || 429, { ok: false, error: quotaCheck.error, code: quotaCheck.code, ...quotaCheck });
        }

        // Setup Server-Sent Events headers
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*'
        });

        const abortController = new AbortController();
        res.once('close', () => {
          abortController.abort();
        });

        const effectiveProvider = body.provider || quotaCheck.tierConfig?.provider || null;
        const effectiveModel = body.modelId || quotaCheck.tierConfig?.model || null;

        let finalResult = null;
        for await (const packet of streamAssistantChat({
          uid: user?.id,
          message,
          history,
          context,
          modelId: effectiveModel,
          provider: effectiveProvider,
          isAdmin: callerIsAdmin(req),
          signal: abortController.signal, readHealthStore
        })) {
          if (res.destroyed || res.writableEnded) break;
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

        if (!res.destroyed && !res.writableEnded) {
          res.write('data: [DONE]\n\n');
          res.end();
        }
      } catch (err) {
        log.error('[assistant] Stream error:', err);
        if (res.destroyed) return;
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
      const userAccessRules = db?.aiConfig?.userAccessRules || {};
      const betaMode = !!userAccessRules.betaMode;
      const user = readSession ? readSession(req) : null;
      const adminCaller = callerIsAdmin(req);
      const specialUsers = Array.isArray(userAccessRules.specialUsers) ? userAccessRules.specialUsers : [];
      const isSpecialUser = !!specialUsers.find(u =>
        u.userId && (
          u.userId === user?.id ||
          u.userId === user?.username ||
          (user?.name && u.userId.toLowerCase() === user.name.toLowerCase()) ||
          (user && (u.userId === 'shayan' || u.userId === 'admin') && (user.id === 'shayan' || user.username === 'shayan' || user.role === 'admin' || adminCaller))
        )
      );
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
