/* Admin -> Users: the account list and drill-down, creation, disable/delete, badges and a password set by an admin.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import { log } from '../../kernel/log.js';
import { applyUserBackupImport, exportUserBackup, planUserBackupImport } from './user-backup.js';

export function adminUsersRoutes({
  ADMIN_ROLE_TEMPLATES, DATA, INVITE_ONLY, MEDIA, PASSWORD_LOGIN, atomicWrite,
  audit, coachConfig, crypto, dataWritable, db,
  dropDeviceLinks, emailTaken, fs, hasPassword, hashPassword,
  invalidateStateCache, isAdmin, json, lastSyncOf, livePresence, medicationIntakeStore, nameTaken,
  path, purgeHealthStore, removeWomensStore,
  passwordLength, presence, readBody, readState, records, removeStravaConnection = () => {},
  requireAdmin, saveDb, stateFile, text
}) {
  return {
    // One row per user, cheap enough for a personal instance (reads each state file once).
    'GET /api/admin/users': async (req, res) => {
      if (!requireAdmin(req, res, 'users', 'view')) return;
      const users = db.users.map(u => {
        const S = readState(u.id) || {};
        const workouts = records(S.workouts);
        const last = workouts[workouts.length - 1];
        const sub = S.subscription || {};
        return {
          id: u.id, name: u.name, created: u.created || null,
          disabled: !!u.disabled,
          banReason: u.banReason || '',
          banDate: u.banDate || null,
          bannedBy: u.bannedBy || null,
          admin: isAdmin(u),
          adminRole: u.adminRole || (isAdmin(u) ? 'super_admin' : null),
          adminPermissions: u.adminPermissions || (isAdmin(u) ? ['*'] : []),
          canEdit: u.canEdit ?? true,
          canDelete: u.canDelete ?? (u.adminRole === 'super_admin' || !u.adminRole),
          assignedBy: u.assignedBy || null,
          assignedAt: u.assignedAt || null,
          invitedBy: u.invitedBy || null,
          workouts: workouts.length,
          lastWorkout: last ? last.d : null,
          lastSync: lastSyncOf(u, S),
          lastSeen: u.lastSeen || null,
          hasPush: db.subs.some(s => s.userId === u.id),
          live: livePresence(u.id),
          badge: u.badge || null,
          role: u.role || (u.isCoach ? 'coach' : 'athlete'),
          coachId: u.coachId || null,
          tier: sub.tier || 'free',
          daysLeft: sub.daysLeft ?? 0,
          // The sign-in e-mail is an admin's to see (to hand out a reset code, to tell two
          // profiles apart), and only while the instance takes passwords at all.
          ...(PASSWORD_LOGIN ? { password: hasPassword(u), email: u.email || null } : {})
        };
      });
      json(res, 200, {
        users,
        invite_only: INVITE_ONLY,
        ...(PASSWORD_LOGIN ? { password_login: true } : {}),
        now: Date.now(),
        server: {
          ok: true,
          uptime: Math.floor(process.uptime()),
          writable: dataWritable(),
          memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
        }
      });
    },

    // Drill-down: full workout history + body-weight log for one user.
    'GET /api/admin/user': async (req, res) => {
      if (!requireAdmin(req, res, 'users', 'view')) return;
      const id = new URL(req.url, 'http://x').searchParams.get('id');
      const u = db.users.find(x => x.id === id);
      if (!u) return json(res, 404, { error: 'no such user' });
      const S = readState(u.id) || {};
      json(res, 200, {
        user: {
          id: u.id, name: u.name, created: u.created || null,
          disabled: !!u.disabled,
          banReason: u.banReason || '',
          banDate: u.banDate || null,
          bannedBy: u.bannedBy || null,
          admin: isAdmin(u), invitedBy: u.invitedBy || null,
          badge: u.badge || null,
          role: u.role || (u.isCoach ? 'coach' : 'athlete'),
          isCoach: !!u.isCoach || u.role === 'coach',
          // Only on an instance with password sign-in: whether they have one, and until when an
          // unused reset code is good.
          ...(PASSWORD_LOGIN ? { password: hasPassword(u), email: u.email || null, resetUntil: u.pwReset?.exp > Date.now() ? u.pwReset.exp : null } : {})
        },
        unit: S.unit || 'kg',
        lastSync: lastSyncOf(u, S),
        routines: records(S.routines).map(r => ({ id: r.id, name: r.name, emoji: r.emoji, count: records(r.ex).length })),
        bodyweight: records(S.bodyweight),
        subscription: S.subscription || null,
        // records() already copied, so this reverse is ours: newest first for display. A workout's
        // photos and videos are the owner's own: the admin view gets no refs to them.
        workouts: records(S.workouts).reverse().map(({ media, ...w }) => w)
      });
    },

    'GET /api/admin/user/backup/export': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'view'); if (!admin) return;
      const uid = new URL(req.url, 'http://x').searchParams.get('id');
      const bundle = exportUserBackup({ db, readState, fs, path, DATA }, uid);
      if (!bundle) return json(res, 404, { error: 'no such user' });
      const safeName = String(bundle.sourceUser.name || 'user').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 40) || 'user';
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="biopad-user-${safeName}-${uid}.json"`,
      });
      res.end(JSON.stringify(bundle));
      audit(req, 'admin.user.backup.export', { user: admin, msg: uid });
    },

    'POST /api/admin/user/backup/import': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'edit'); if (!admin) return;
      const url = new URL(req.url, 'http://x');
      const uid = url.searchParams.get('id');
      const mode = url.searchParams.get('mode');
      if (mode !== 'preview' && mode !== 'restore') return json(res, 400, { error: 'Select preview or restore.' });
      const bundle = await readBody(req, 300 * 1024 * 1024);
      const plan = planUserBackupImport(bundle, uid, url.searchParams.get('sourceUserId'), db);
      if (!plan) return json(res, 400, { error: 'Invalid or unsupported user backup.' });
      if (plan.needsSource) return json(res, 200, { ok: true, needsSource: true, sourceUsers: plan.sourceUsers });
      if (mode === 'restore') {
        applyUserBackupImport(plan, { db, fs, path, DATA, stateFile, atomicWrite, saveDb, invalidateStateCache });
        audit(req, 'admin.user.backup.import', { user: admin, target: db.users.find(user => user.id === uid), msg: `source=${plan.sourceId}` });
      }
      json(res, 200, { ok: true, ...plan.summary, sourceUser: plan.sourceId });
    },

    'POST /api/admin/user/disable': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'no such user' });
      if (isAdmin(u)) return json(res, 400, { error: 'cannot disable an admin' });
      u.disabled = !!body.disabled;
      if (u.disabled) {
        if (body.reason !== undefined) u.banReason = String(body.reason).trim();
        u.banDate = u.banDate || Date.now();
        u.bannedBy = admin.name || admin.id;
        presence.delete(u.id);   // drop them off "training now" at once
        dropDeviceLinks(db, u.id);
      } else {
        u.banReason = '';
        u.banDate = null;
        u.bannedBy = null;
      }
      saveDb();
      audit(req, u.disabled ? 'admin.user.disable' : 'admin.user.enable', { user: admin, target: u, reason: u.banReason });
      json(res, 200, { ok: true, id: u.id, disabled: u.disabled, banReason: u.banReason || '', banDate: u.banDate || null, bannedBy: u.bannedBy || null });
    },

    // Disable locks an account out; this removes it. The one destructive action in the app, so the
    // client asks twice and this end refuses the two cases that cannot be undone from the UI
    // afterwards: an admin deleting themselves, and the last admin standing (issue #107).
    // The invite code that let them in stays burned — it was used, and freeing it would quietly
    // widen an invite-only instance. `GET /api/admin/user` is the export: the dashboard offers it
    // before the confirm, so the training history can be kept if anyone wants it.
    'POST /api/admin/user/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'no such user' });
      if (u.id === admin.id) return json(res, 400, { error: 'you cannot delete your own account' });
      if (isAdmin(u) && db.users.filter(isAdmin).length <= 1) return json(res, 400, { error: 'cannot delete the last admin' });
      // Fail explicitly on storage errors. A retry can safely remove an already absent document.
      try {
        if (!purgeHealthStore(u.id).ok) throw new Error('health_erasure_failed');
        removeWomensStore(u.id);
      } catch {
        log.error('Account health erasure failed');
        return json(res, 500, { error: 'health_erasure_failed' });
      }
      invalidateStateCache?.(u.id);
      db.users = db.users.filter(x => x.id !== u.id);
      db.creds = (db.creds || []).filter(c => c.userId !== u.id);
      db.subs = (db.subs || []).filter(x => x.userId !== u.id);
      dropDeviceLinks(db, u.id);
      presence.delete(u.id);
      // The training history and any Coach credential of theirs, both outside db.json.
      try { fs.unlinkSync(stateFile(u.id)); } catch { /* already gone */ }
      medicationIntakeStore(DATA).remove(u.id);
      try { removeStravaConnection(DATA, u.id); } catch (e) { log.error('Could not remove Strava connection', e.code); }
      try { coachConfig.clearProfileAuth(u.id); } catch { /* nothing stored */ }
      // Their photos and videos — the one place a profile's folder under uploads/ is removed.
      try { MEDIA.removeUser(u.id); } catch (e) { log.error('media: could not remove uploads of', u.id, e.message); }
      saveDb();
      audit(req, 'admin.user.delete', { user: admin, targetId: u.id });
      json(res, 200, { ok: true, id: u.id });
    },

    'POST /api/admin/user/create': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const name = text(body.name).trim();
      if (!name) return json(res, 400, { error: 'نام کاربر الزامی است' });
      if (nameTaken(name)) return json(res, 400, { error: 'این نام کاربری قبلاً انتخاب شده است' });
  
      const email = body.email ? text(body.email).trim().toLowerCase() : null;
      if (email && emailTaken(email)) return json(res, 400, { error: 'این ایمیل قبلاً در سیستم ثبت شده است' });
  
      let pwObj = null;
      if (body.password) {
        const pw = text(body.password);
        if (passwordLength(pw) < 6) return json(res, 400, { error: 'حداقل طول رمزعبور ۶ کاراکتر است' });
        const h = await hashPassword(pw);
        pwObj = { h, set: new Date().toISOString() };
      }
  
      const isAdminUser = !!body.admin;
      const adminRole = text(body.adminRole || 'content_manager').trim();
      const tmpl = ADMIN_ROLE_TEMPLATES[adminRole] || ADMIN_ROLE_TEMPLATES.content_manager;
      const adminPermissions = Array.isArray(body.adminPermissions) && body.adminPermissions.length
        ? body.adminPermissions
        : (tmpl ? [...tmpl.permissions] : ['overview']);
      const canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : (tmpl?.canEdit ?? true);
      const canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : (tmpl?.canDelete ?? false);
  
      const created = new Date().toISOString();
      const user = {
        id: crypto.randomBytes(12).toString('base64url'),
        name,
        created,
        admin: isAdminUser,
        ...(isAdminUser ? {
          adminRole,
          adminPermissions,
          canEdit,
          canDelete,
          assignedBy: admin.name || 'مدیر سیستم',
          assignedAt: created,
        } : {}),
        ...(pwObj ? { pw: pwObj } : {}),
        ...(email ? { email } : {}),
        invitedBy: 'admin:' + admin.name,
      };
  
      db.users.push(user);
  
      // initialize state file with subscription
      const tier = body.tier || 'free';
      const daysLeft = body.daysLeft ? Number(body.daysLeft) : (tier === 'free' ? 0 : 30);
      const uState = {
        unit: 'kg',
        subscription: {
          tier,
          daysLeft,
          periodDays: daysLeft,
          status: tier === 'free' ? 'free' : 'active',
          cycle: 'monthly',
          isTrial: false,
        },
        _rev: 1,
      };
      try {
        atomicWrite(stateFile(user.id), JSON.stringify(uState));
      } catch (e) {
        log.error('Failed to init user state file:', e.message);
      }
  
      saveDb();
      audit(req, 'admin.user.create', { user: admin, target: user, msg: `tier=${tier}, admin=${user.admin}, role=${user.adminRole || 'none'}` });
      json(res, 200, { ok: true, user: { id: user.id, name: user.name, admin: user.admin, adminRole: user.adminRole, email: user.email, tier } });
    },

    'POST /api/admin/user/set-password': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
      const pw = (body.password || '').trim();
      if (!pw) return json(res, 400, { error: 'رمز عبور نمی‌تواند خالی باشد' });
      if (passwordLength(pw) < 6) return json(res, 400, { error: 'حداقل طول رمزعبور ۶ کاراکتر است' });
      const h = await hashPassword(pw);
      u.pw = { h, set: new Date().toISOString() };
      delete u.pwReset;
      saveDb();
      audit(req, 'admin.user.setPassword', { user: admin, target: u });
      json(res, 200, { ok: true, id: u.id });
    },

    'POST /api/admin/user/badge': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'edit');
      if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
  
      if (body.badge === null || body.badge === false || body.badge === '') {
        delete u.badge;
        saveDb();
        audit(req, 'admin.user.badge.remove', { user: admin, target: u });
        return json(res, 200, { ok: true, id: u.id, badge: null });
      }
  
      if (typeof body.badge === 'object') {
        const b = body.badge;
        const title = text(b.title || '').trim().slice(0, 50);
        if (!title) return json(res, 400, { error: 'عنوان بج نمی‌تواند خالی باشد' });
        u.badge = {
          id: text(b.id || 'custom').trim().slice(0, 40),
          title,
          icon: text(b.icon || 'trophy').trim().slice(0, 30),
          color: text(b.color || '#f59e0b').trim().slice(0, 30),
          styleType: text(b.styleType || 'gold').trim().slice(0, 30),
          effect: text(b.effect || 'shimmer').trim().slice(0, 30),
          description: text(b.description || '').trim().slice(0, 120),
          assignedAt: new Date().toISOString(),
          assignedBy: admin.name || 'مدیریت',
        };
        saveDb();
        audit(req, 'admin.user.badge.assign', { user: admin, target: u, badge: u.badge });
        return json(res, 200, { ok: true, id: u.id, badge: u.badge });
      }
  
      return json(res, 400, { error: 'فرمت داده نامعتبر است' });
    },

  };
}
