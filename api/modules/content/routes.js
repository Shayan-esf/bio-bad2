import { announcementMatches } from '../push/policy.js';

/* Public content: articles and likes, announcements, the changelog, and remarketing rules.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function contentRoutes({
  db, ensureDefaultEducationalArticles, json, readBody, readSession,
  readStateCached, saveDb
}) {
  return {
    'GET /api/announcements': async (req, res) => {
      const now = Date.now();
      const user = readSession(req);
      const state = user ? readStateCached(user.id) : null;
      const active = (db.announcements || []).filter(a => {
        if (!a.active || !announcementMatches(db, a.targetAudience, user, state)) return false;
        if (a.expiresAt) {
          const exp = new Date(a.expiresAt).getTime();
          if (!isNaN(exp) && exp < now) return false;
        }
        return true;
      }).slice(0, 10);
      json(res, 200, { announcements: active });
    },

    'GET /api/changelog': async (req, res) => {
      db.changelogs = db.changelogs || [];
      const active = db.changelogs.filter(c => c.active !== false);
      json(res, 200, { ok: true, changelogs: active, latest: active[0] || null });
    },

    'GET /api/remarketing/rules': async (req, res) => {
      json(res, 200, { rules: db.remarketingRules || [] });
    },

    'GET /api/articles': async (req, res) => {
      ensureDefaultEducationalArticles();
      const u = new URL(req.url, 'http://x');
      const id = u.searchParams.get('id');
      const category = u.searchParams.get('category');
      const q = (u.searchParams.get('q') || '').toLowerCase().trim();

      db.articles = db.articles || [];

      // Single article lookup
      if (id) {
        const art = db.articles.find(a => a.id === id || a.slug === id);
        if (!art || (!art.published && !readSession(req)?.admin)) {
          return json(res, 404, { error: 'محتوا یافت نشد یا هنوز منتشر نشده است' });
        }
        art.views = (art.views || 0) + 1;
        saveDb();
        return json(res, 200, { article: art });
      }

      // List published articles
      let list = db.articles.filter(a => a.published);
      if (category && category !== 'all') {
        list = list.filter(a => a.category === category);
      }
      if (q) {
        list = list.filter(a =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          (Array.isArray(a.tags) && a.tags.some(t => t.toLowerCase().includes(q)))
        );
      }

      // Sort: featured first, then publishedAt desc
      list.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
      });

      json(res, 200, { articles: list });
    },

    'POST /api/articles/like': async (req, res) => {
      const body = await readBody(req);
      if (!body.id) return json(res, 400, { error: 'شناسه الزامی است' });
      db.articles = db.articles || [];
      const art = db.articles.find(a => a.id === body.id);
      if (!art) return json(res, 404, { error: 'یافت نشد' });
      art.likes = Math.max(0, (art.likes || 0) + (body.unlike ? -1 : 1));
      saveDb();
      json(res, 200, { ok: true, likes: art.likes });
    },

    'GET /api/plan-banners': async (req, res) => {
      const placement = new URL(req.url, 'http://x').searchParams.get('placement');
      const isPagePlacement = placement === 'coaches' || placement === 'catalog' || placement === 'diet';
      const banners = isPagePlacement
        ? (db.pageBanners && db.pageBanners[placement]) || null
        : db.planBanners || null;
      json(res, 200, { ok: true, banners });
    },

  };
}
