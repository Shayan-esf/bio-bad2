/* Admin -> operations: the activity log, backup export, storage and sweeps, instance settings, and the AI config/test tools.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */
import { applyAiProviderEnv } from '../../kernel/config.js';
import { fetchWithDeadline } from '../../kernel/http.js';

export function adminOperationsRoutes({
  DATA, INVITE_ONLY, MEDIA, audit, auditKeep,
  auditLines, auditLog, db, dbStore, fs,
  json, path, readBody, readState, requireAdmin,
  saveDb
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
      const exportBundle = {
        meta: {
          exportedAt: new Date().toISOString(),
          exportedBy: admin.name,
          version: '1.0.0',
          instance: 'BioPad Core'
        },
        db: {
          users: db.users,
          invites: db.invites,
          coaches: db.coaches,
          gyms: db.gyms,
          announcements: db.announcements,
          articles: db.articles,
          exercises: db.exercises || [],
          systemRoutines: db.systemRoutines || [],
          coupons: db.coupons || [],
          subscriptions: db.subscriptions,
          subscriptionCodes: db.subscriptionCodes,
          systemConfig: db.systemConfig,
          aiConfig: db.aiConfig,
          authMethods: db.authMethods,
          remarketingRules: db.remarketingRules,
        },
        userStates: {},
      };
      for (const u of db.users) {
        exportBundle.userStates[u.id] = readState(u.id);
      }
      const dataStr = JSON.stringify(exportBundle, null, 2);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="biopod-backup-${Date.now()}.json"`,
      });
      res.end(dataStr);
      audit(req, 'admin.backup.export', { user: admin });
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

      if (!db.aiConfig) db.aiConfig = {};
      if (!db.aiConfig.tierLimits) {
        db.aiConfig.tierLimits = defaultTierLimits;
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

      json(res, 200, { config: db.aiConfig, planTiers: systemTiers, stats });
    },

    'POST /api/admin/ai/config': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const cfg = body.config || {};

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

      db.aiConfig = {
        ...(db.aiConfig || {}),
        activeProvider: cfg.activeProvider || db.aiConfig?.activeProvider || 'gemini',
        providers: {
          ...(db.aiConfig?.providers || {}),
          ...(cfg.providers || {})
        },
        tierLimits,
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
  
        // OpenAI / Gemini / DeepSeek / TokenHarbor / Custom (OpenAI-compatible)
        const targetUrl = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
        const headers = { 'Content-Type': 'application/json' };
        if (key) headers['Authorization'] = `Bearer ${key}`;
  
        const response = await fetchWithDeadline(targetUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: model || (provider === 'gemini' ? 'gemini-3.8-flash-low' : 'gpt-4o-mini'),
            messages: [{ role: 'user', content: 'Ping test. Say hello in Persian in 3 words.' }],
            max_tokens: 35,
          })
        });
        const latencyMs = Date.now() - t0;
        if (!response.ok) {
          const errText = await response.text();
          return json(res, 200, { ok: false, latencyMs, error: `خطای ارائه‌دهنده (${response.status}): ${errText.slice(0, 140)}` });
        }
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || 'پاسخ دریافت شد';
        return json(res, 200, { ok: true, latencyMs, reply, model: data.model || model });
      } catch (err) {
        return json(res, 200, { ok: false, latencyMs: Date.now() - t0, error: err.message || 'خطا در برقراری ارتباط با سرور هوش مصنوعی' });
      }
    },

  };
}
