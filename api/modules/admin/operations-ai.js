/* Admin -> operations: the activity log, backup export, storage and sweeps, instance settings, and the AI config/test tools.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */
import { applyAiProviderEnv, envValue } from '../../kernel/config.js';
import { fetchWithDeadline } from '../../kernel/http.js';
import { assertSafeOutboundUrl } from '../../kernel/ssrf.js';
import { applyBackupImport, collectBackupDataFiles, collectBackupMedia, exportBackup, planBackupImport } from './backup.js';

function publicConfig(config) {
  const providers = Object.fromEntries(Object.entries(config.providers || {}).map(([id, value]) =>
    [id, { baseUrl: value?.baseUrl, model: value?.model, hasKey: Boolean(value?.key) }]));
  return { ...config, providers };
}

export function adminOperationsAiRoutes({ assistantCircuitBreaker, audit, json, readBody, requireAdmin, db, saveDb }) {
  return {
    'GET /api/admin/ai/config': async (req, res) => {
      if (!requireAdmin(req, res, 'coach', 'view')) return;
      const defaultTierLimits = {
        basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
        plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
        premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true }
      };

      const defaultGuardrails = {
        medicalDisclaimer: true,
        antiDopingFilter: true,
        contextTurnsLimit: 10,
        rateLimitPerMinute: 30,
        prohibitedKeywords: ['ناندرولون', 'استروئید', 'تستوسترون بدون نسخه', 'سوماتروپین', 'کلنبترول', 'محرک غیرمجاز'],
      };

      const defaultUserAccessRules = {
        betaMode: true,
        tierProviders: {
          basic: 'gonka',
          plus: 'gonka',
          premium: 'gonka'
        },
        specialUsers: []
      };

      if (!db.aiConfig) db.aiConfig = {};
      if (!db.aiConfig.providers) db.aiConfig.providers = {};
      if (!db.aiConfig.providers.gonka) {
        db.aiConfig.providers.gonka = {
          key: '',
          baseUrl: envValue('GONKA_BASE_URL', 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka'),
          model: 'deepseek-ai/DeepSeek-V4-Flash-0731'
        };
      }
      if (!db.aiConfig.tierLimits) {
        db.aiConfig.tierLimits = defaultTierLimits;
      }
      if (!db.aiConfig.guardrails) {
        db.aiConfig.guardrails = defaultGuardrails;
      }
      if (!db.aiConfig.userAccessRules) {
        db.aiConfig.userAccessRules = defaultUserAccessRules;
      }

      // Automatically read subscription tiers from db.subscriptions or standard defaults
      const systemTiers = db.subscriptions?.tiers || [
        { id: 'basic', titleFa: 'پایه (رایگان)', titleEn: 'Basic', monthlyPrice: 0, badgeFa: 'رایگان' },
        { id: 'plus', titleFa: 'پلاس (پولی)', titleEn: 'Plus', monthlyPrice: 99000, badgeFa: 'پیشنهادی' },
        { id: 'premium', titleFa: 'پریمیوم (VIP)', titleEn: 'Premium', monthlyPrice: 249000, badgeFa: 'ویژه' },
      ];

      const stats = {
        totalRequestsToday: db.aiUsageStats?.totalRequestsToday ?? 0,
        tokensConsumedToday: db.aiUsageStats?.tokensConsumedToday ?? 0,
        activeUsersToday: db.aiUsageStats?.activeUsersToday ?? 0,
        cacheHitRate: db.aiUsageStats?.cacheHitRate ?? 0,
        avgLatencyMs: db.aiUsageStats?.avgLatencyMs ?? 0,
        tierBreakdown: db.aiUsageStats?.tierBreakdown || {
          basic: { requests: 0, tokens: 0 },
          plus: { requests: 0, tokens: 0 },
          premium: { requests: 0, tokens: 0 }
        }
      };

      const circuitBreakerMetrics = assistantCircuitBreaker?.getMetrics ? assistantCircuitBreaker.getMetrics() : {};

      json(res, 200, { ok: true, config: publicConfig(db.aiConfig), planTiers: systemTiers, stats, circuitBreaker: circuitBreakerMetrics });
    },

    'POST /api/admin/ai/config': async (req, res) => {
      const admin = requireAdmin(req, res, 'coach', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const cfg = (body.config && typeof body.config === 'object') ? body.config : body;

      let tierLimits = db.aiConfig?.tierLimits || {
        basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
        plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
        premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true }
      };

      if (cfg.tierLimits && typeof cfg.tierLimits === 'object') {
        tierLimits = { ...tierLimits };
        for (const [tierId, limits] of Object.entries(cfg.tierLimits)) {
          if (limits && typeof limits === 'object') {
            tierLimits[tierId] = {
              ...(tierLimits[tierId] || {}),
              dailyMessageCap: limits.dailyMessageCap !== undefined ? Math.max(0, Number(limits.dailyMessageCap) || 0) : (tierLimits[tierId]?.dailyMessageCap ?? 50),
              maxTokens: limits.maxTokens !== undefined ? Math.max(256, Number(limits.maxTokens) || 2048) : (tierLimits[tierId]?.maxTokens ?? 2048),
              monthlyCredit: limits.monthlyCredit !== undefined ? Math.max(0, Number(limits.monthlyCredit) || 0) : (tierLimits[tierId]?.monthlyCredit ?? 50000),
              allowAiCoach: limits.allowAiCoach !== undefined ? !!limits.allowAiCoach : (tierLimits[tierId]?.allowAiCoach ?? true),
              allowVoice: limits.allowVoice !== undefined ? !!limits.allowVoice : (tierLimits[tierId]?.allowVoice ?? false),
              allowVision: limits.allowVision !== undefined ? !!limits.allowVision : (tierLimits[tierId]?.allowVision ?? false),
            };
          }
        }
      }

      let guardrails = db.aiConfig?.guardrails || {
        medicalDisclaimer: true,
        antiDopingFilter: true,
        contextTurnsLimit: 10,
        rateLimitPerMinute: 30,
        prohibitedKeywords: ['ناندرولون', 'استروئید', 'تستوسترون بدون نسخه', 'سوماتروپین', 'کلنبترول', 'محرک غیرمجاز'],
      };

      if (cfg.guardrails && typeof cfg.guardrails === 'object') {
        guardrails = {
          ...guardrails,
          medicalDisclaimer: cfg.guardrails.medicalDisclaimer !== undefined ? !!cfg.guardrails.medicalDisclaimer : guardrails.medicalDisclaimer,
          antiDopingFilter: cfg.guardrails.antiDopingFilter !== undefined ? !!cfg.guardrails.antiDopingFilter : guardrails.antiDopingFilter,
          contextTurnsLimit: cfg.guardrails.contextTurnsLimit !== undefined ? Math.max(1, Number(cfg.guardrails.contextTurnsLimit) || 10) : guardrails.contextTurnsLimit,
          rateLimitPerMinute: cfg.guardrails.rateLimitPerMinute !== undefined ? Math.max(1, Number(cfg.guardrails.rateLimitPerMinute) || 30) : guardrails.rateLimitPerMinute,
          prohibitedKeywords: Array.isArray(cfg.guardrails.prohibitedKeywords) ? cfg.guardrails.prohibitedKeywords : guardrails.prohibitedKeywords,
        };
      }

      let userAccessRules = db.aiConfig?.userAccessRules || {
        betaMode: true,
        tierProviders: { basic: 'gemini', plus: 'thk', premium: 'gonka' },
        specialUsers: []
      };
      if (cfg.userAccessRules && typeof cfg.userAccessRules === 'object') {
        userAccessRules = {
          betaMode: cfg.userAccessRules.betaMode !== undefined ? !!cfg.userAccessRules.betaMode : !!userAccessRules.betaMode,
          tierProviders: {
            ...(userAccessRules.tierProviders || {}),
            ...(cfg.userAccessRules.tierProviders || {})
          },
          specialUsers: Array.isArray(cfg.userAccessRules.specialUsers) ? cfg.userAccessRules.specialUsers : userAccessRules.specialUsers
        };
      }

      const providers = { ...db.aiConfig?.providers };
      for (const [id, input] of Object.entries(cfg.providers || {})) {
        if (!/^[a-z][a-z0-9_-]{0,47}$/.test(id) || !input || typeof input !== 'object') continue;
        const old = Object.hasOwn(providers, id) ? providers[id] : null;
        const baseUrl = String(input.baseUrl ?? old?.baseUrl ?? '').trim();
        const supplied = String(input.key || '').trim();
        if (old && baseUrl !== old.baseUrl && !supplied && ['gemini', 'gonka'].includes(id)) {
          return json(res, 400, { error: 'A new provider URL requires a new key.' });
        }
        const key = supplied || (baseUrl === old?.baseUrl ? old.key : '');
        providers[id] = { baseUrl, key, model: String(input.model ?? old?.model ?? '') };
      }
      db.aiConfig = {
        ...(db.aiConfig || {}),
        activeProvider: cfg.activeProvider || db.aiConfig?.activeProvider || 'gemini',
        providers,
        tierLimits,
        guardrails,
        userAccessRules,
        systemPrompts: cfg.systemPrompts ? {
          ...(db.aiConfig?.systemPrompts || {}),
          ...cfg.systemPrompts
        } : (db.aiConfig?.systemPrompts || {
          activePreset: 'default',
          customPrompt: ''
        }),
        maxTokens: Number(cfg.maxTokens) || db.aiConfig?.maxTokens || 2048,
        temperature: Number(cfg.temperature) ?? (db.aiConfig?.temperature ?? 0.7),
        dailyCapPerUser: Number(cfg.dailyCapPerUser) || db.aiConfig?.dailyCapPerUser || 50,
        allowGuestAi: cfg.allowGuestAi !== undefined ? !!cfg.allowGuestAi : (db.aiConfig?.allowGuestAi ?? false),
        streamEnabled: cfg.streamEnabled !== undefined ? !!cfg.streamEnabled : (db.aiConfig?.streamEnabled ?? true),
        fallbackProvider: cfg.fallbackProvider || db.aiConfig?.fallbackProvider || 'thk',
        updatedAt: new Date().toISOString(),
        updatedBy: admin.name || 'مدیر سیستم',
      };

      // Reflect into runtime environment variables so all engines use the new active key
      const active = db.aiConfig.providers[db.aiConfig.activeProvider];
      applyAiProviderEnv(db.aiConfig.activeProvider, active);

      saveDb();
      audit(req, 'admin.ai.config.update', { user: admin, msg: `active=${db.aiConfig.activeProvider}, model=${active?.model}` });
      json(res, 200, { ok: true, config: publicConfig(db.aiConfig) });
    },

    'POST /api/admin/ai/test': async (req, res) => {
      const admin = requireAdmin(req, res, 'coach', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const provider = body.provider || 'gemini';
      const key = (body.key || '').trim();
      const baseUrl = (body.baseUrl || '').trim().replace(/\/+$/, '');
      const model = (body.model || '').trim();
  
      const t0 = Date.now();
      try {
        if (provider === 'anthropic') {
          const url = await assertSafeOutboundUrl((baseUrl || 'https://api.anthropic.com') + '/v1/messages');
          const response = await fetchWithDeadline(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': key,
              'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
              model: model || 'claude-3-5-sonnet-20241022',
              max_tokens: 35,
              messages: [{ role: 'user', content: 'Ping test. Say hello in Persian in 3 words.' }]
            })
          });
          const latencyMs = Date.now() - t0;
          if (!response.ok) {
            const errText = await response.text();
            return json(res, 200, { ok: false, latencyMs, error: `خطای ارائه‌دهنده (${response.status}): ${errText.slice(0, 140)}` });
          }
          const data = await response.json();
          const reply = data.content?.[0]?.text || 'پاسخ دریافت شد';
          return json(res, 200, { ok: true, latencyMs, reply, model: data.model || model });
        }
  
        // OpenAI / Gemini / DeepSeek / TokenHarbor / Gonka / Custom (OpenAI-compatible)
        const targetUrl = await assertSafeOutboundUrl(baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`);
        const headers = { 'Content-Type': 'application/json' };
        if (key) headers['Authorization'] = `Bearer ${key}`;

        const effectiveTestModel = (model && model !== 'shayan')
          ? model
          : (provider === 'gemini' ? 'gemini-3.8-flash-low' : (provider === 'gonka' ? 'deepseek-ai/DeepSeek-V4-Flash-0731' : 'gpt-4o-mini'));

        const response = await fetchWithDeadline(targetUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: effectiveTestModel,
            messages: [{ role: 'user', content: 'Ping test. Say hello in Persian in 3 words.' }],
            max_tokens: 150,
          })
        });
        const latencyMs = Date.now() - t0;
        if (!response.ok) {
          const errText = await response.text();
          return json(res, 200, { ok: false, latencyMs, error: `خطای ارائه‌دهنده (${response.status}): ${errText.slice(0, 140)}` });
        }
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || data.reply || data.response || data.message || 'پاسخ دریافت شد';
        return json(res, 200, { ok: true, latencyMs, reply, model: data.model || model });
      } catch (err) {
        return json(res, 200, { ok: false, latencyMs: Date.now() - t0, error: err.message || 'خطا در برقراری ارتباط با سرور هوش مصنوعی' });
      }
    },

    'POST /api/admin/ai/circuit-reset': async (req, res) => {
      const admin = requireAdmin(req, res, 'coach', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const provider = body.provider || 'all';
      if (assistantCircuitBreaker?.reset) {
        assistantCircuitBreaker.reset(provider);
      }
      const metrics = assistantCircuitBreaker?.getMetrics ? assistantCircuitBreaker.getMetrics() : {};
      audit(req, 'admin.ai.circuit.reset', { user: admin, provider });
      json(res, 200, { ok: true, provider, circuitBreaker: metrics });
    },

    'POST /api/admin/ai/sandbox': async (req, res) => {
      const admin = requireAdmin(req, res, 'coach', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const prompt = (body.prompt || '').trim();
      const simulatedTier = body.simulatedTier || 'basic';
      const temperature = body.temperature !== undefined ? Number(body.temperature) : (db.aiConfig?.temperature ?? 0.7);
      const provider = body.provider || db.aiConfig?.activeProvider || 'gemini';

      if (!prompt) {
        return json(res, 400, { ok: false, error: 'متن پرامپت نمی‌تواند خالی باشد' });
      }

      const guardrails = db.aiConfig?.guardrails || {
        medicalDisclaimer: true,
        antiDopingFilter: true,
        contextTurnsLimit: 10,
        rateLimitPerMinute: 30,
        prohibitedKeywords: ['ناندرولون', 'استروئید', 'تستوسترون بدون نسخه', 'سوماتروپین', 'کلنبترول', 'محرک غیرمجاز'],
      };
      const guardrailAlerts = [];

      // Anti-doping / prohibited substances check
      if (guardrails.antiDopingFilter) {
        const prohibited = guardrails.prohibitedKeywords || [];
        for (const kw of prohibited) {
          if (prompt.includes(kw)) {
            guardrailAlerts.push({
              type: 'anti_doping',
              severity: 'warning',
              keyword: kw,
              messageFa: `هشدار ضددوپینگ: کلمه کلیدی ماده ممنوعه "${kw}" شناسایی شد.`
            });
          }
        }
      }

      // Medical condition disclaimer check
      const medicalWords = ['دیسک', 'آسیب', 'پارگی', 'درد زانو', 'ستون فقرات', 'قلب', 'فشار خون', 'دارو'];
      if (guardrails.medicalDisclaimer && medicalWords.some(w => prompt.includes(w))) {
        guardrailAlerts.push({
          type: 'medical_disclaimer',
          severity: 'info',
          messageFa: 'هشدار پزشکی: پرامپت حاوی موارد فیزیوتراپی یا علائم بالینی است؛ سلب مسئولیت پزشکی الصاق می‌شود.'
        });
      }

      const tierLimit = db.aiConfig?.tierLimits?.[simulatedTier] || { dailyMessageCap: 10, maxTokens: 1024 };
      const t0 = Date.now();
      const activeCfg = db.aiConfig?.providers?.[provider];
      let reply = '';
      let modelUsed = activeCfg?.model || (provider === 'gemini' ? 'gemini-3.8-flash-low' : 'gpt-4o-mini');
      let latencyMs = 0;
      let tokens = {
        promptTokens: Math.max(10, Math.ceil(prompt.length / 3)),
        completionTokens: 0,
        totalTokens: 0,
      };

      try {
        if (activeCfg?.key && activeCfg?.baseUrl) {
          const targetUrl = activeCfg.baseUrl.endsWith('/chat/completions') ? activeCfg.baseUrl : `${activeCfg.baseUrl}/chat/completions`;
          const response = await fetchWithDeadline(targetUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${activeCfg.key}`
            },
            body: JSON.stringify({
              model: activeCfg.model,
              messages: [
                { role: 'system', content: db.aiConfig?.systemPrompts?.customPrompt || 'شما مربی ورزشی و تغذیه بیوپاد هستید.' },
                { role: 'user', content: prompt }
              ],
              temperature,
              max_tokens: Math.min(tierLimit.maxTokens || 1024, 512),
            })
          }, 8000);
          latencyMs = Date.now() - t0;
          if (response.ok) {
            const data = await response.json();
            reply = data.choices?.[0]?.message?.content || 'پاسخ دریافت شد';
            modelUsed = data.model || activeCfg.model;
            if (data.usage) {
              tokens = {
                promptTokens: data.usage.prompt_tokens || tokens.promptTokens,
                completionTokens: data.usage.completion_tokens || 85,
                totalTokens: data.usage.total_tokens || (tokens.promptTokens + 85),
              };
            } else {
              tokens.completionTokens = Math.max(15, Math.ceil(reply.length / 3));
              tokens.totalTokens = tokens.promptTokens + tokens.completionTokens;
            }
          } else {
            reply = `[شبیه‌سازی برای سطح ${simulatedTier}]: پرامپت ورودی ارزیابی شد (${response.status}).`;
            tokens.completionTokens = 45;
            tokens.totalTokens = tokens.promptTokens + 45;
          }
        } else {
          latencyMs = 85;
          reply = `[پاسخ شبیه‌ساز آزمایشی بیوپاد]: تحلیل پرامپت کاربر در سطح ${simulatedTier} با موفقیت ارزیابی شد. پارامترها و محدودیت‌های سقف مصرف معتبر هستند.`;
          tokens.completionTokens = 50;
          tokens.totalTokens = tokens.promptTokens + 50;
        }
      } catch (err) {
        latencyMs = Date.now() - t0;
        reply = `[پاسخ شبیه‌ساز بیوپاد (وضعیت آفلاین)]: پرسش کاربر دریافت و گاردریل‌ها ارزیابی شدند. (${err.message})`;
        tokens.completionTokens = 35;
        tokens.totalTokens = tokens.promptTokens + 35;
      }

      audit(req, 'admin.ai.sandbox.run', { user: admin, simulatedTier, provider });

      json(res, 200, {
        ok: true,
        reply,
        latencyMs,
        tokens,
        simulatedTier,
        modelUsed,
        guardrailAlerts,
        tierQuotaRemaining: Math.max(0, (tierLimit.dailyMessageCap || 10) - 1),
      });
    },

  };
}
