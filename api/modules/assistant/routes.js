import { assistantAdminRoutes } from './routes-admin.js';
import { checkSafetyAndDomain } from './harness/shield.js';
import { loadUserMemory, saveUserMemory, clearUserMemory } from './context/memory-store.js';
/* HTTP routes for the AI Assistant (Chat, Status, and Conversation History).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import { processAssistantChat, streamAssistantChat } from './engine.js';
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

export function assistantRoutes({ json, readBody, readSession, readHealthStore, isAdmin, localAdmin, db, readState, limitAddress, hasAdminPermission, sessionOf }) {
  function ruleFor(user) {
    const rules = db?.aiConfig?.userAccessRules?.specialUsers;
    if (!user?.id || !Array.isArray(rules)) return null;
    return rules.find(rule => rule?.userId === user.id);
  }

  function checkAndIncrementTierQuota(req, user, isAdminUser, skipUsage = false) {
    const userAccessRules = db?.aiConfig?.userAccessRules || {};
    const specialRule = ruleFor(user);

    const userState = (readState && user?.id) ? readState(user.id) : null;
    const userTier = isAdminUser ? 'admin' : (userState?.subscription?.tier || user?.subscriptionTier || 'basic');
    const tierLimits = db?.aiConfig?.tierLimits || {
      basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true },
      plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true },
      premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true }
    };

    const baseTierConfig = tierLimits[userTier] || tierLimits.basic || { dailyMessageCap: 10, maxTokens: 1024 };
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

    const allowGuest = db?.aiConfig?.allowGuestAi === true;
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
    const trackingId = user?.id || `anon_${limitAddress?.(req) || req.socket?.remoteAddress || 'guest'}`;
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
    if (!user || !isAdmin?.(user) || sessionOf?.(req)?.isGhost) return false;
    const action = req.method === 'GET' ? 'view' : 'edit';
    return hasAdminPermission ? hasAdminPermission(user, 'coach', action) : true;
  }
  return {
    'POST /api/assistant/chat': async (req, res) => {
      try {
        const body = await readBody(req);
        const message = typeof body?.message === 'string' ? body.message.trim() : '';
        if (!message || message.length > 8000) {
          return json(res, 400, { ok: false, error: 'پیام باید بین ۱ تا ۸۰۰۰ نویسه باشد' });
        }

        const history = Array.isArray(body.history) ? body.history : [];
        const context = body.context && typeof body.context === 'object' ? body.context : {};
        const user = readSession ? readSession(req) : null;
        const adminCaller = callerIsAdmin(req);
        const quotaCheck = checkAndIncrementTierQuota(req, user, adminCaller, checkSafetyAndDomain(message, history).blocked);
        if (!quotaCheck.ok) {
          return json(res, quotaCheck.status || 429, { ok: false, error: quotaCheck.error, code: quotaCheck.code, ...quotaCheck });
        }

        const effectiveProvider = (adminCaller && body.provider) || quotaCheck.tierConfig?.provider || null;
        const effectiveModel = (adminCaller && body.modelId) || quotaCheck.tierConfig?.model || null;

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
      } catch {
        log.error('[assistant] Chat error');
        json(res, 500, { ok: false, error: 'خطای داخلی در دستیار هوشمند' });
      }
    },

    'POST /api/assistant/chat-stream': async (req, res) => {
      try {
        const body = await readBody(req);
        const message = typeof body?.message === 'string' ? body.message.trim() : '';
        if (!message || message.length > 8000) {
          return json(res, 400, { ok: false, error: 'پیام باید بین ۱ تا ۸۰۰۰ نویسه باشد' });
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
          'X-Accel-Buffering': 'no'
        });

        const abortController = new AbortController();
        res.once('close', () => {
          abortController.abort();
        });

        const effectiveProvider = (adminCaller && body.provider) || quotaCheck.tierConfig?.provider || null;
        const effectiveModel = (adminCaller && body.modelId) || quotaCheck.tierConfig?.model || null;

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
      } catch {
        log.error('[assistant] Stream error');
        if (res.destroyed) return;
        if (!res.headersSent) {
          json(res, 500, { ok: false, error: 'خطای سرور در پخش زنده' });
        } else if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ type: 'error', error: 'stream_failed' })}\n\n`);
          res.end();
        }
      }
    },

    'GET /api/assistant/memory': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user?.id) return json(res, 401, { ok: false, error: 'برای مشاهده حافظه دستیار وارد حساب خود شوید.' });
      return json(res, 200, { ok: true, memory: loadUserMemory(user.id) });
    },

    'PUT /api/assistant/memory': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user?.id) return json(res, 401, { ok: false, error: 'برای ویرایش حافظه دستیار وارد حساب خود شوید.' });
      const body = await readBody(req);
      const patch = {};
      for (const key of ['injuries', 'equipment', 'trainingEnv', 'sessionMinutes', 'dietaryNotes', 'preferredStyle', 'goalsNote', 'customFacts']) {
        if (body && Object.prototype.hasOwnProperty.call(body, key)) patch[key] = body[key];
      }
      return json(res, 200, { ok: true, memory: saveUserMemory(user.id, patch) });
    },

    'DELETE /api/assistant/memory': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user?.id) return json(res, 401, { ok: false, error: 'برای پاک‌سازی حافظه دستیار وارد حساب خود شوید.' });
      return json(res, 200, { ok: true, memory: clearUserMemory(user.id) });
    },

    ...assistantAdminRoutes({ json, readBody, readSession, callerIsAdmin, ruleFor, readHealthStore, db, loadHistory, saveHistory, historyStore, feedbackStore }),
  };
}
