/* Admin -> roles: a profile's role, the role list, and the admin roles with their permissions.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminRolesRoutes({
  ADMIN_ROLE_TEMPLATES, ADMIN_UIDS, audit, db, isAdmin,
  json, readBody, requireAdmin, saveDb, text
}) {
  return {
    'POST /api/admin/user/role': async (req, res) => {
      const admin = requireAdmin(req, res, null, 'manage_admins'); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
      if (u.id === admin.id && !body.admin) {
        return json(res, 400, { error: 'امکان حذف دسترسی مدیریت از حساب خودتان وجود ندارد' });
      }
      if (!body.admin && (u.adminRole === 'super_admin' || !u.adminRole)) {
        const superCount = db.users.filter(x => isAdmin(x) && (x.adminRole === 'super_admin' || !x.adminRole)).length;
        if (superCount <= 1) {
          return json(res, 400, { error: 'امکان حذف آخرین مدیر کل (Super Admin) وجود ندارد' });
        }
      }
      u.admin = !!body.admin;
      if (u.admin) {
        const role = text(body.role || body.adminRole || 'content_manager').trim();
        const tmpl = ADMIN_ROLE_TEMPLATES[role] || ADMIN_ROLE_TEMPLATES.content_manager;
        u.adminRole = role;
        u.adminPermissions = Array.isArray(body.permissions || body.adminPermissions) && (body.permissions || body.adminPermissions).length
          ? (body.permissions || body.adminPermissions)
          : (tmpl ? [...tmpl.permissions] : ['overview']);
        u.canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : (tmpl?.canEdit ?? true);
        u.canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : (tmpl?.canDelete ?? false);
        u.assignedBy = admin.name || 'مدیر سیستم';
        u.assignedAt = new Date().toISOString();
      } else {
        delete u.adminRole;
        delete u.adminPermissions;
        delete u.canEdit;
        delete u.canDelete;
      }
      saveDb();
      audit(req, 'admin.user.role', { user: admin, target: u, msg: u.admin ? `promote_to_${u.adminRole}` : 'demote_from_admin' });
      json(res, 200, {
        ok: true,
        id: u.id,
        admin: u.admin,
        adminRole: u.adminRole,
        adminPermissions: u.adminPermissions,
        canEdit: u.canEdit,
        canDelete: u.canDelete,
      });
    },

    'GET /api/admin/roles': async (req, res) => {
      const admin = requireAdmin(req, res, 'admins', 'view'); if (!admin) return;
      const adminUsers = db.users.filter(isAdmin).map(u => ({
        id: u.id,
        name: u.name,
        email: u.email || null,
        admin: true,
        adminRole: u.adminRole || 'super_admin',
        adminPermissions: u.adminPermissions || ['*'],
        canEdit: u.canEdit ?? true,
        canDelete: u.canDelete ?? (u.adminRole === 'super_admin' || !u.adminRole),
        assignedBy: u.assignedBy || 'سیستم',
        assignedAt: u.assignedAt || u.created || null,
        lastSeen: u.lastSeen || null,
      }));
      const isSuper = admin.adminRole === 'super_admin' || !admin.adminRole || ADMIN_UIDS.includes(admin.id);
      json(res, 200, {
        roles: ADMIN_ROLE_TEMPLATES,
        admins: adminUsers,
        currentAdmin: {
          id: admin.id,
          name: admin.name,
          role: admin.adminRole || 'super_admin',
          isSuper,
          canManageAdmins: isSuper,
        }
      });
    },

    'POST /api/admin/user/admin-role': async (req, res) => {
      const admin = requireAdmin(req, res, null, 'manage_admins'); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'کاربر مورد نظر یافت نشد' });
  
      const isRemoving = body.admin === false;
  
      // Prevent demoting yourself
      if (u.id === admin.id && isRemoving) {
        return json(res, 400, { error: 'امکان حذف دسترسی مدیریت از حساب کاربری خودتان وجود ندارد' });
      }
  
      // Prevent demoting the last super admin
      if (isRemoving && (u.adminRole === 'super_admin' || !u.adminRole)) {
        const superCount = db.users.filter(x => isAdmin(x) && (x.adminRole === 'super_admin' || !x.adminRole)).length;
        if (superCount <= 1) {
          return json(res, 400, { error: 'امکان حذف دسترسی آخرین مدیر کل (Super Admin) وجود ندارد' });
        }
      }
  
      if (isRemoving) {
        u.admin = false;
        delete u.adminRole;
        delete u.adminPermissions;
        delete u.canEdit;
        delete u.canDelete;
        saveDb();
        audit(req, 'admin.user.role.remove', { user: admin, target: u, msg: `سلب دسترسی مدیریت از ${u.name}` });
        return json(res, 200, { ok: true, id: u.id, admin: false });
      }
  
      const role = text(body.role || body.adminRole || 'content_manager').trim();
      const tmpl = ADMIN_ROLE_TEMPLATES[role];
      u.admin = true;
      u.adminRole = role;
  
      if (tmpl && role !== 'custom') {
        u.adminPermissions = Array.isArray(body.permissions) && body.permissions.length ? body.permissions : [...tmpl.permissions];
        u.canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : tmpl.canEdit;
        u.canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : tmpl.canDelete;
      } else {
        u.adminPermissions = Array.isArray(body.permissions) ? body.permissions : ['overview'];
        u.canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : true;
        u.canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : false;
      }
      u.assignedBy = admin.name || 'مدیر کل';
      u.assignedAt = new Date().toISOString();
  
      saveDb();
      audit(req, 'admin.user.role.set', {
        user: admin,
        target: u,
        msg: `تخصیص نقش ${role} به ${u.name} با ${u.adminPermissions.length} مجوز`
      });
      json(res, 200, {
        ok: true,
        user: {
          id: u.id,
          name: u.name,
          admin: true,
          adminRole: u.adminRole,
          adminPermissions: u.adminPermissions,
          canEdit: u.canEdit,
          canDelete: u.canDelete,
        }
      });
    },

  };
}
