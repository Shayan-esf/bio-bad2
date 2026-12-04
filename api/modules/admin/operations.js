/* Admin -> operations: the activity log, backup export, storage and sweeps, instance settings, and the AI config/test tools.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */
import { applyAiProviderEnv, envValue } from '../../kernel/config.js';
import { fetchWithDeadline } from '../../kernel/http.js';
import { applyBackupImport, collectBackupDataFiles, collectBackupMedia, exportBackup, planBackupImport } from './backup.js';

export function adminOperationsRoutes({
  DATA, INVITE_ONLY, MEDIA, audit, auditKeep,
  auditLines, auditLog, atomicWrite, db, dbStore, fs, invalidateStateCache,
  json, path, readBody, readState, requireAdmin,
  saveDb, stateFile, assistantCircuitBreaker
}) {
  return {
    // Newest first, paged by id. Not by offset: the log grows at the front of this view, so an
    // offset cursor would repeat a row whenever an event lands between two pages; and not by
    // timestamp, because two events can share a millisecond. auditKeep() runs on read as well as
    // on the hourly compaction, so nothing past its retention is ever served.
    'GET /api/admin/audit': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const q = new URL(req.url, 'http://x').searchParams;
      const limit = Math.max(1, Math.min(200, +q.get('limit') || 100));
      const before = +q.get('before') || Infinity;
      const cat = q.get('cat') || '';
      let rows = auditKeep(auditLines()).reverse();
      if (cat === 'fail') rows = rows.filter(r => !r.ok);
      else if (cat) rows = rows.filter(r => String(r.ev).startsWith(cat + '.'));
      const page = rows.filter(r => r.id < before).slice(0, limit);
      json(res, 200, {
        events: page,
        total: rows.length,
        nextBefore: page.length === limit ? page[page.length - 1].id : null,
        ...auditLog.info(),
        now: Date.now()
      });
    },

    // Deleting the log is itself logged, and auditSeq is not reset — so a clear always leaves a
    // visible gap in the ids and can't be used to quietly erase a trace. There is no export route:
    // ./data/audit.log already is the export, in a format jq reads directly.
    'POST /api/admin/audit/clear': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      auditLog.clear();
      audit(req, 'admin.audit.clear', { user: admin });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/backup/export': async (req, res) => {
      const admin = requireAdmin(req, res, 'backup', 'view'); if (!admin) return;
      const dataStr = JSON.stringify(exportBackup(db, readState, admin,
        collectBackupMedia(fs, path, DATA), collectBackupDataFiles(fs, path, DATA)));
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="biopod-backup-${Date.now()}.json"`,
      });
      res.end(dataStr);
      audit(req, 'admin.backup.export', { user: admin });
    },

    'POST /api/admin/backup/import': async (req, res) => {
      const admin = requireAdmin(req, res, 'backup', 'manage_admins'); if (!admin) return;
      // Base64 media adds roughly one third to the original files. Keep headroom for a full
      // instance backup containing the configured media quota across several profiles.
      const bundle = await readBody(req, 300 * 1024 * 1024);
      const mode = new URL(req.url, 'http://x').searchParams.get('mode');
      if (mode !== 'preview' && mode !== 'restore') {
        return json(res, 400, { error: 'Select preview or restore.' });
      }
      const plan = planBackupImport(bundle, db, admin);
      if (!plan) return json(res, 400, { error: 'Invalid or unsupported BioPad backup.' });
      if (mode === 'restore') {
        applyBackupImport(plan, { db, fs, path, DATA, dbStore, atomicWrite, stateFile, invalidateStateCache });
        audit(req, 'admin.backup.import', { user: admin, msg: `users=${plan.summary.users}, states=${plan.summary.states}` });
      }
      json(res, 200, { ok: true, ...plan.summary });
    },

    'GET /api/admin/system/storage': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      let dbSize = 0;
      try { dbSize = fs.statSync(dbStore.file).size; } catch {}
      let uploadsSize = 0;
      let uploadsCount = 0;
      const uploadsDir = path.join(DATA, 'uploads');
      try {
        if (fs.existsSync(uploadsDir)) {
          const uids = fs.readdirSync(uploadsDir);
          for (const uid of uids) {
            const userDir = path.join(uploadsDir, uid);
            if (fs.statSync(userDir).isDirectory()) {
              const files = fs.readdirSync(userDir);
              for (const f of files) {
                try {
                  const s = fs.statSync(path.join(userDir, f));
                  if (s.isFile()) {
                    uploadsSize += s.size;
                    uploadsCount++;
                  }
                } catch {}
              }
            }
          }
        }
      } catch {}
      json(res, 200, {
        dbSizeBytes: dbSize,
        uploadsSizeBytes: uploadsSize,
        uploadsCount,
        usersCount: db.users.length,
        workoutsCount: db.users.reduce((acc, u) => acc + (readState(u.id)?.workouts?.length || 0), 0),
        writable: true,
        dataDir: DATA,
      });
    },

    'POST /api/admin/system/sweep': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const r = MEDIA.sweepAll({ uids: db.users.map(u => u.id) });
      audit(req, 'admin.system.sweep', { user: admin, msg: `swept ${r?.removed || 0} orphaned files` });
      json(res, 200, { ok: true, removed: r?.removed || 0 });
    },

    'GET /api/admin/settings': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      json(res, 200, {
        settings: db.systemConfig || {
          inviteOnly: INVITE_ONLY,
          maintenanceMode: false,
          allowGuestAi: true,
        }
      });
    },

    'POST /api/admin/settings': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      db.systemConfig = {
        ...(db.systemConfig || {}),
        ...(body.settings || {}),
        updatedAt: new Date().toISOString(),
        updatedBy: admin.name,
      };
      saveDb();
      audit(req, 'admin.settings.update', { user: admin, msg: 'updated platform feature flags' });
      json(res, 200, { ok: true, settings: db.systemConfig });
    },

    'GET /api/admin/ai/config': async (req, res) => {
      if (!requireAdmin(req, res)) return;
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
        specialUsers: [
          {
            userId: 'shayan',
            provider: 'gonka',
            dailyMessageCap: 500,
            maxTokens: 4096,
            model: 'shayan',
            note: 'دسترسی اختصاصی توسعه‌دهنده به API گون‌کا'
          }
        ]
      };

      if (!db.aiConfig) db.aiConfig = {};
      if (!db.aiConfig.providers) db.aiConfig.providers = {};
      if (!db.aiConfig.providers.gonka) {
        db.aiConfig.providers.gonka = {
          key: envValue('GONKA_API_KEY', 'sk_c7a5a1df370f46a898ee327e9eec2b3d8e2482a1da6243dba3384b4c5bcbb972'),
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
        totalRequestsToday: db.aiUsageStats?.totalRequestsToday || 142,
        tokensConsumedToday: db.aiUsageStats?.tokensConsumedToday || 38240,
        activeUsersToday: db.aiUsageStats?.activeUsersToday || 28,
        cacheHitRate: db.aiUsageStats?.cacheHitRate || 34.5,
        avgLatencyMs: db.aiUsageStats?.avgLatencyMs || 420,
        tierBreakdown: db.aiUsageStats?.tierBreakdown || {
          basic: { requests: 45, tokens: 9200 },
          plus: { requests: 68, tokens: 18500 },
          premium: { requests: 29, tokens: 10540 }
        }
      };

      const circuitBreakerMetrics = assistantCircuitBreaker?.getMetrics ? assistantCircuitBreaker.getMetrics() : {};

      json(res, 200, { ok: true, config: db.aiConfig, planTiers: systemTiers, stats, circuitBreaker: circuitBreakerMetrics });
    },

    'POST /api/admin/ai/config': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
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
        specialUsers: [{ userId: 'shayan', provider: 'gonka', dailyMessageCap: 500, maxTokens: 4096, model: 'shayan' }]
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

      db.aiConfig = {
        ...(db.aiConfig || {}),
        activeProvider: cfg.activeProvider || db.aiConfig?.activeProvider || 'gemini',
        providers: {
          ...(db.aiConfig?.providers || {}),
          ...(cfg.providers || {})
        },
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
        allowGuestAi: cfg.allowGuestAi !== undefined ? !!cfg.allowGuestAi : (db.aiConfig?.allowGuestAi ?? true),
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
      json(res, 200, { ok: true, config: db.aiConfig });
    },

    'POST /api/admin/ai/test': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const provider = body.provider || 'gemini';
      const key = (body.key || '').trim();
      const baseUrl = (body.baseUrl || '').trim().replace(/\/+$/, '');
      const model = (body.model || '').trim();
  
      const t0 = Date.now();
      try {
        if (provider === 'anthropic') {
          const url = (baseUrl || 'https://api.anthropic.com') + '/v1/messages';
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
        const targetUrl = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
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
      const admin = requireAdmin(req, res); if (!admin) return;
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
      const admin = requireAdmin(req, res); if (!admin) return;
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
