import { announcementMatches, announcementPushCategory } from '../push/policy.js';

/* Admin -> content: announcements, changelogs, remarketing rules, and articles.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

/* The banner editor manages one slider per page. The plan page keeps its original
   db.planBanners document; every other placement lives under db.pageBanners[placement]. */
const BANNER_PLACEMENTS = new Set(['plan', 'coaches', 'catalog', 'diet']);

function bannerPlacement(value) {
  return BANNER_PLACEMENTS.has(value) ? value : 'plan';
}

function readBannerPlacement(req) {
  return bannerPlacement(new URL(req.url, 'http://x').searchParams.get('placement'));
}

function storedBanners(db, placement) {
  if (placement === 'plan') return db.planBanners || null;
  return (db.pageBanners && db.pageBanners[placement]) || null;
}

export function adminContentRoutes({
  audit, crypto, db, ensureDefaultEducationalArticles, json,
  readBody, readState, record, requireAdmin, saveDb,
  seedDefaultEducationalArticles, sendPush, text
}) {
  return {
    'GET /api/admin/announcements': async (req, res) => {
      if (!requireAdmin(req, res, 'announcements', 'view')) return;
      const totals = {};
      const workout = {};
      for (const { tag, event, at } of Object.values(db.pushActivity || {})) {
        if (at < Date.now() - 30 * 86400000) continue;
        const counts = tag.startsWith('workout-') ? workout : (totals[tag] ||= {});
        counts[event] = (counts[event] || 0) + 1;
      }
      json(res, 200, { workout, announcements: (db.announcements || []).map(row => ({
        ...row, pushActivity: totals['announcement-' + row.id] || {},
      })) });
    },

    'POST /api/admin/announcements/new': async (req, res) => {
      const admin = requireAdmin(req, res, 'announcements', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (!body.title || !body.content) return json(res, 400, { error: 'Title and content are required' });
      const category = body.category || 'update';
      const priority = body.priority || 'normal';
      const pushCategory = body.sendPush === true ? announcementPushCategory(category, priority) : null;
      const expiresAt = body.expiresAt ? Date.parse(body.expiresAt) : null;
      if (expiresAt !== null && (!Number.isFinite(expiresAt) || expiresAt <= Date.now())) {
        return json(res, 400, { error: 'Announcement expiry must be in the future' });
      }
      if (body.test === true) {
        const device = (db.subs || []).filter(sub => sub.userId === admin.id && sub.platform === 'android' && sub.sessionExpires > Date.now())
          .sort((a, b) => b.activeAt - a.activeAt)[0];
        if (!device) return json(res, 409, { error: 'Register your Android device first' });
        if (Date.now() - (device.lastTestAt || 0) < 30000) return json(res, 429, { error: 'Try again in 30 seconds' });
        device.lastTestAt = Date.now();
        const result = await sendPush(admin.id, { title: text(body.title).slice(0, 150), body: text(body.content).slice(0, 140),
          tag: 'admin-preview', category: 'test', nativeOnly: true, url: '#/notifications' }, device.deviceId);
        return json(res, result.accepted ? 200 : 503, { ok: result.accepted > 0 });
      }
      const eligible = new Set((db.subs || []).filter(sub => sub.platform === 'android'
        ? sub.prefs?.[pushCategory || 'announcements'] === true && sub.sessionExpires > Date.now()
        : pushCategory !== 'offers').map(sub => sub.userId));
      const selected = pushCategory ? (db.users || []).filter(user => !user.disabled && !user.banned && eligible.has(user.id) &&
        announcementMatches(db, body.targetAudience, user, body.targetAudience === 'all' ? null : readState(user.id))) : [];
      if (body.preview === true) return json(res, 200, { audience: selected.length });
      const scheduled = body.pushAt ? Date.parse(body.pushAt) : Date.now();
      if (!Number.isFinite(scheduled) || (body.pushAt && scheduled <= Date.now()) ||
          (expiresAt !== null && scheduled >= expiresAt)) return json(res, 400, { error: 'Invalid push schedule' });
      const announcement = {
        id: 'ann_' + crypto.randomBytes(4).toString('hex'),
        title: text(body.title).slice(0, 150),
        content: text(body.content).slice(0, 3000),
        category,
        priority,
        displayMode: body.displayMode || 'banner',
        targetAudience: body.targetAudience || 'all',
        scheduleType: body.scheduleType || 'permanent',
        expiresAt: body.expiresAt || null,
        ctaText: body.ctaText ? text(body.ctaText).slice(0, 50) : '',
        ctaUrl: body.ctaUrl ? text(body.ctaUrl).slice(0, 250) : '',
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: admin.name || 'مدیر سیستم',
        sendPush: Boolean(pushCategory),
      };
      db.announcements = db.announcements || [];
      db.announcements.unshift(announcement);
      const pushQueued = Boolean(pushCategory && selected.length);
      if (pushQueued) {
        announcement.pushState = 'queued';
        announcement.pushAt = new Date(scheduled).toISOString();
        announcement.pushAudience = selected.length;
        db.pushCampaigns ||= {};
        db.pushCampaigns[announcement.id] = {
          pending: selected.map(user => user.id), scheduled,
          expires: Math.min(expiresAt ?? Infinity, scheduled + 24 * 3600000),
          category: pushCategory,
        };
      }
      saveDb();
      audit(req, 'admin.announcement.create', { user: admin, msg: announcement.title });
      json(res, 200, { ok: true, announcement, pushQueued });
    },

    'POST /api/admin/announcements/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'announcements', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (body.pushOnly === true) {
        const announcement = (db.announcements || []).find(a => a.id === body.id);
        if (!announcement || !db.pushCampaigns?.[body.id]) return json(res, 404, { error: 'No pending push' });
        delete db.pushCampaigns[body.id];
        announcement.pushState = 'cancelled';
        saveDb();
        audit(req, 'admin.announcement.cancel-push', { user: admin, msg: body.id });
        return json(res, 200, { ok: true });
      }
      if (db.pushCampaigns?.[body.id]) delete db.pushCampaigns[body.id];
      db.announcements = (db.announcements || []).filter(a => a.id !== body.id);
      saveDb();
      audit(req, 'admin.announcement.delete', { user: admin, msg: body.id });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/changelogs': async (req, res) => {
      if (!requireAdmin(req, res, 'changelog', 'view')) return;
      db.changelogs = db.changelogs || [];
      json(res, 200, { ok: true, changelogs: db.changelogs });
    },

    'POST /api/admin/changelog': async (req, res) => {
      const admin = requireAdmin(req, res, 'changelog', 'edit');
      if (!admin) return;
      const body = await readBody(req);
      const version = text(body.version || '').trim().slice(0, 30);
      const title = text(body.title || '').trim().slice(0, 150);
      if (!version || !title) return json(res, 400, { error: 'شماره نسخه و عنوان الزامی است' });
  
      db.changelogs = db.changelogs || [];
      const id = body.id || ('chg_' + crypto.randomBytes(4).toString('hex'));
      const existingIdx = db.changelogs.findIndex(c => c.id === id);
  
      const record = {
        id,
        version,
        title,
        summary: text(body.summary || '').slice(0, 300),
        releaseDate: body.releaseDate || new Date().toISOString().slice(0, 10),
        badgeText: text(body.badgeText || 'آپدیت جدید').slice(0, 40),
        added: Array.isArray(body.added)
          ? body.added.map(item => {
              if (typeof item === 'string') return { title: text(item).slice(0, 120), desc: '', tag: 'جدید' };
              return {
                title: text(item.title || '').slice(0, 120),
                desc: text(item.desc || '').slice(0, 300),
                tag: text(item.tag || 'جدید').slice(0, 30),
              };
            }).filter(x => x.title)
          : [],
        comingSoon: Array.isArray(body.comingSoon)
          ? body.comingSoon.map(item => {
              if (typeof item === 'string') return { title: text(item).slice(0, 120), desc: '', eta: 'بزودی' };
              return {
                title: text(item.title || '').slice(0, 120),
                desc: text(item.desc || '').slice(0, 300),
                eta: text(item.eta || 'بزودی').slice(0, 40),
              };
            }).filter(x => x.title)
          : [],
        active: body.active !== false,
        forcePopup: !!body.forcePopup,
        updatedAt: new Date().toISOString(),
        updatedBy: admin.name || 'مدیر سیستم',
      };
  
      if (existingIdx >= 0) {
        db.changelogs[existingIdx] = { ...db.changelogs[existingIdx], ...record };
      } else {
        record.createdAt = new Date().toISOString();
        db.changelogs.unshift(record);
      }
  
      saveDb();
      audit(req, 'admin.changelog.save', { user: admin, version, id });
      json(res, 200, { ok: true, changelog: record });
    },

    'POST /api/admin/changelog/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'changelog', 'delete');
      if (!admin) return;
      const body = await readBody(req);
      const id = body.id;
      db.changelogs = (db.changelogs || []).filter(c => c.id !== id);
      saveDb();
      audit(req, 'admin.changelog.delete', { user: admin, id });
      json(res, 200, { ok: true });
    },

    'POST /api/admin/remarketing/rules': async (req, res) => {
      const admin = requireAdmin(req, res, 'remarketing', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (!Array.isArray(body.rules)) return json(res, 400, { error: 'rules array is required' });
      db.remarketingRules = body.rules;
      saveDb();
      audit(req, 'admin.remarketing.update', { user: admin, count: body.rules.length });
      json(res, 200, { ok: true, rules: db.remarketingRules });
    },

    'GET /api/admin/articles': async (req, res) => {
      if (!requireAdmin(req, res, 'articles', 'view')) return;
      db.articles = db.articles || [];
      ensureDefaultEducationalArticles();
      json(res, 200, { articles: db.articles || [] });
    },

    'POST /api/admin/articles/seed-defaults': async (req, res) => {
      const admin = requireAdmin(req, res, 'articles', 'edit'); if (!admin) return;
      db.articles = db.articles || [];
      const count = seedDefaultEducationalArticles(true);
      saveDb();
      audit(req, 'admin.articles.seed', { user: admin, count });
      json(res, 200, { ok: true, count, articles: db.articles });
    },

    'POST /api/admin/articles/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'articles', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (!body.title || !body.title.trim()) {
        return json(res, 400, { error: 'عنوان محتوا الزامی است' });
      }
      db.articles = db.articles || [];
      let article;
      const now = new Date().toISOString();
  
      const getCatTitle = (cat, customTitle) => {
        if (customTitle && customTitle.trim()) return customTitle.trim();
        const map = {
          podcast: 'پادکست صوتی',
          workout_guide: 'راهنمای تمرین',
          nutrition: 'تغذیه ورزشی',
          readiness: 'آمادگی و ریکاوری',
          sleep: 'خواب و بیوریتم',
          caffeine: 'کافئین و هشیاری',
          hydration: 'آب‌رسانی و الکترولیت',
          article: 'مقاله علمی',
        };
        return map[cat] || 'آموزش تخصصی';
      };
  
      if (body.id) {
        article = db.articles.find(a => a.id === body.id);
        if (!article) return json(res, 404, { error: 'محتوا یافت نشد' });
        article.title = text(body.title).trim();
        article.slug = text(body.slug || body.title).trim().toLowerCase().replace(/\s+/g, '-');
        article.category = body.category || 'article';
        article.categoryTitleFa = getCatTitle(body.category, body.categoryTitleFa);
        article.type = body.type || 'article';
        article.readTime = Number(body.readTime) || 5;
        article.duration = body.duration || (body.readTime ? `${body.readTime} دقیقه` : '');
        article.coverImage = text(body.coverImage || '');
        article.audioUrl = text(body.audioUrl || '');
        article.gradient = text(body.gradient || '');
        article.emojis = Array.isArray(body.emojis) ? body.emojis : [];
        article.summary = text(body.summary || '').trim();
        article.content = typeof body.content === 'string' ? body.content : '';
        article.author = {
          name: text(body.author?.name || admin.name || 'تیم علمی بیوپاد'),
          role: text(body.author?.role || 'مربی ارشد'),
          avatar: text(body.author?.avatar || ''),
        };
        article.tags = Array.isArray(body.tags) ? body.tags.map(t => text(t).trim()).filter(Boolean) : [];
        if (typeof body.published === 'boolean') article.published = body.published;
        if (typeof body.featured === 'boolean') article.featured = body.featured;
        article.updatedAt = now;
      } else {
        article = {
          id: 'art_' + crypto.randomBytes(4).toString('hex'),
          title: text(body.title).trim(),
          slug: text(body.slug || body.title).trim().toLowerCase().replace(/\s+/g, '-'),
          category: body.category || 'article',
          categoryTitleFa: getCatTitle(body.category, body.categoryTitleFa),
          type: body.type || 'article',
          readTime: Number(body.readTime) || 5,
          duration: body.duration || (body.readTime ? `${body.readTime} دقیقه` : ''),
          coverImage: text(body.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'),
          audioUrl: text(body.audioUrl || ''),
          gradient: text(body.gradient || ''),
          emojis: Array.isArray(body.emojis) ? body.emojis : [],
          summary: text(body.summary || '').trim(),
          content: typeof body.content === 'string' ? body.content : '',
          author: {
            name: text(body.author?.name || admin.name || 'تیم علمی بیوپاد'),
            role: text(body.author?.role || 'مربی ارشد'),
            avatar: text(body.author?.avatar || ''),
          },
          tags: Array.isArray(body.tags) ? body.tags.map(t => text(t).trim()).filter(Boolean) : ['ورزش', 'آموزش'],
          published: body.published !== false,
          featured: !!body.featured,
          views: 0,
          likes: 0,
          publishedAt: now,
          updatedAt: now,
        };
        db.articles.unshift(article);
      }
      saveDb();
      audit(req, 'admin.article.save', { user: admin, msg: `${article.title} (${article.id})` });
      json(res, 200, { ok: true, article });
    },

    'POST /api/admin/articles/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'articles', 'edit'); if (!admin) return;
      const body = await readBody(req);
      db.articles = db.articles || [];
      const article = db.articles.find(a => a.id === body.id);
      if (!article) return json(res, 404, { error: 'محتوا یافت نشد' });
      if (typeof body.published === 'boolean') article.published = body.published;
      if (typeof body.featured === 'boolean') article.featured = body.featured;
      article.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.article.status', { user: admin, msg: `${article.id}: pub=${article.published}, feat=${article.featured}` });
      json(res, 200, { ok: true, article });
    },

    'POST /api/admin/articles/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'articles', 'delete'); if (!admin) return;
      const body = await readBody(req);
      db.articles = (db.articles || []).filter(a => a.id !== body.id);
      saveDb();
      audit(req, 'admin.article.delete', { user: admin, msg: body.id });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/plan-banners': async (req, res) => {
      if (!requireAdmin(req, res, 'announcements', 'view')) return;
      json(res, 200, { ok: true, banners: storedBanners(db, readBannerPlacement(req)) });
    },

    'POST /api/admin/plan-banners/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'plan_banners', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const placement = bannerPlacement(body.placement);
      const banners = {
        enabled: body.enabled !== false,
        autoPlay: body.autoPlay !== false,
        interval: Number(body.interval) || 6500,
        slides: Array.isArray(body.slides) ? body.slides.map(s => ({
          id: text(s.id || '').trim() || ('banner_' + crypto.randomBytes(3).toString('hex')),
          active: s.active !== false,
          tag: text(s.tag || '').trim(),
          tagEn: text(s.tagEn || '').trim(),
          badge: text(s.badge || '').trim(),
          title: text(s.title || '').trim(),
          titleEn: text(s.titleEn || '').trim(),
          subtitle: text(s.subtitle || '').trim(),
          subtitleEn: text(s.subtitleEn || '').trim(),
          ctaText: text(s.ctaText || '').trim(),
          ctaAction: ['route', 'starter_plans', 'external_url'].includes(s.ctaAction) ? s.ctaAction : 'route',
          ctaTarget: text(s.ctaTarget || '').trim(),
          icon: text(s.icon || 'dumbbell').trim(),
          grad: text(s.grad || 'indigo').trim(),
          image: text(s.image || '').trim(),
        })) : [],
        updatedAt: new Date().toISOString(),
      };
      // Only the diet placement gates on the viewer's diet state. A page that sends no audience
      // stores none, so its slider is never hidden for anybody.
      if (body.audience && typeof body.audience === 'object') {
        banners.audience = {
          noPlan: body.audience.noPlan !== false,
          hasPlan: body.audience.hasPlan !== false,
          coachPrescribed: body.audience.coachPrescribed !== false,
        };
      }
      if (placement === 'plan') db.planBanners = banners;
      else {
        db.pageBanners = db.pageBanners || {};
        db.pageBanners[placement] = banners;
      }
      saveDb();
      audit(req, 'admin.plan_banners.save', { user: admin, placement, count: banners.slides.length });
      json(res, 200, { ok: true, placement, banners });
    },

  };
}
