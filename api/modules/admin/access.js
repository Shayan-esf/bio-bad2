/* Admin -> access: impersonation (Ghost Mode entry/exit/status), instance sign-in methods, and invite codes.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminAccessRoutes({
  INVITE_ONLY, audit, clearGhostCookie, crypto, db,
  ghostCookie, json, makeGhostToken, publicUser, readBody,
  requireAdmin, saveDb, sessionOf, text
}) {
  return {
    'POST /api/admin/impersonate': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'view');
      if (!admin) return;
      const body = await readBody(req);
      const targetId = text(body.targetUserId || body.id).trim();
      const reason = text(body.reason || 'بررسی و رفع باگ').trim().slice(0, 100);
      if (!targetId) return json(res, 400, { error: 'شناسه کاربر الزامی است' });
      const targetUser = db.users.find(u => u.id === targetId);
      if (!targetUser) return json(res, 404, { error: 'کاربر مورد نظر یافت نشد' });
      if (targetUser.id === admin.id) return json(res, 400, { error: 'امکان ورود به حساب خود در حالت Ghost Mode وجود ندارد' });
      if (targetUser.disabled) return json(res, 400, { error: 'حساب این کاربر مسدود است' });
  
      // Boundary: Only super_admin can impersonate another super_admin
      if (targetUser.adminRole === 'super_admin' && admin.adminRole !== 'super_admin') {
        audit(req, 'admin.impersonate.denied', { ok: false, user: admin, target: targetUser, msg: 'تلاش غیرمجاز برای ورود به حساب سوپرادمین' });
        return json(res, 403, { error: 'فقط مدیر کل سیستم می‌تواند به عنوان مدیر کل دیگر وارد شود' });
      }
  
      audit(req, 'admin.impersonate.start', {
        user: admin,
        target: targetUser,
        msg: reason,
      });
  
      const tok = makeGhostToken(targetUser, admin, reason);
      res.setHeader('Set-Cookie', [ghostCookie(targetUser, admin, reason)]);
      json(res, 200, {
        ok: true,
        ghostToken: tok,
        targetUser: publicUser(targetUser),
        ghostAdmin: { id: admin.id, name: admin.name, role: admin.adminRole },
        reason,
      });
    },

    'POST /api/admin/impersonate/exit': async (req, res) => {
      const s = sessionOf(req);
      if (s?.isGhost) {
        audit(req, 'admin.impersonate.end', {
          user: s.ghostAdmin,
          target: s.user,
          msg: 'خروج از حساب کاربر (Ghost Mode)',
        });
      }
      res.setHeader('Set-Cookie', clearGhostCookie());
      json(res, 200, { ok: true });
    },

    'GET /api/admin/impersonate/status': async (req, res) => {
      const s = sessionOf(req);
      if (!s || !s.isGhost) {
        return json(res, 200, { isGhost: false });
      }
      json(res, 200, {
        isGhost: true,
        targetUser: publicUser(s.user),
        ghostAdmin: { id: s.ghostAdmin.id, name: s.ghostAdmin.name, role: s.ghostAdmin.adminRole },
        ghostReason: s.ghostReason || '',
      });
    },

    'GET /api/admin/auth-methods': async (req, res) => {
      if (!requireAdmin(req, res, 'system', 'view')) return;
      json(res, 200, { config: db.authMethods });
    },

    'POST /api/admin/auth-methods': async (req, res) => {
      const admin = requireAdmin(req, res, 'system', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const incoming = body.config || {};
      db.authMethods = {
        ...(db.authMethods || {}),
        ...incoming,
        updatedAt: new Date().toISOString(),
        updatedBy: admin.name || 'مدیر سیستم',
      };
      saveDb();
      audit(req, 'admin.authMethods.update', { user: admin });
      json(res, 200, { ok: true, config: db.authMethods });
    },

    'GET /api/admin/invites': async (req, res) => {
      if (!requireAdmin(req, res, 'invites', 'view')) return;
      // resolve usedBy uid → name for display
      const invites = db.invites.map(i => ({
        ...i, usedByName: i.usedBy ? (db.users.find(u => u.id === i.usedBy) || {}).name || null : null
      }));
      json(res, 200, { invites, invite_only: INVITE_ONLY });
    },

    'POST /api/admin/invites/new': async (req, res) => {
      const admin = requireAdmin(req, res, 'invites', 'edit'); if (!admin) return;
      const body = await readBody(req);
      let code;
      // 16 hex chars = 64 bits, up from 8 chars / 32 bits. Passkey signup has no rate limiting by
      // design (that's the reverse proxy's job) and /api/register/options tells a caller whether a
      // code is good, so the code itself has to be the thing that isn't worth guessing. Codes already
      // in db.json keep working — validation is an exact string compare, never a length or format check.
      do { code = crypto.randomBytes(8).toString('hex').toUpperCase(); } while (db.invites.some(i => i.code === code));
      const invite = { code, note: text(body.note).slice(0, 60), createdBy: admin.id, created: new Date().toISOString() };
      db.invites.push(invite);
      saveDb();
      audit(req, 'admin.invite.create', { user: admin, msg: code });
      json(res, 200, { invite });
    },

    'POST /api/admin/invites/revoke': async (req, res) => {
      const admin = requireAdmin(req, res, 'invites', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const inv = db.invites.find(i => i.code === text(body.code).toUpperCase());
      if (!inv) return json(res, 404, { error: 'no such code' });
      if (inv.usedBy) return json(res, 400, { error: 'already used, cannot revoke' });
      db.invites = db.invites.filter(i => i.code !== inv.code);
      saveDb();
      audit(req, 'admin.invite.revoke', { user: admin, msg: inv.code });
      json(res, 200, { ok: true });
    },

  };
}
