import { adminOperationsAiRoutes } from './operations-ai.js';

/* Admin -> operations: the activity log, backup export, storage and sweeps, instance settings, and the AI config/test tools.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */
import { applyAiProviderEnv, envValue } from '../../kernel/config.js';
import { fetchWithDeadline } from '../../kernel/http.js';
import { applyBackupImport, collectBackupDataFiles, collectBackupMedia, exportBackup, planBackupImport } from './backup.js';

export function adminOperationsRoutes({
  DATA, INVITE_ONLY, MEDIA, audit, auditKeep,
  auditLines, auditLog, atomicWrite, db, dbStore, fs, invalidateHealthCache, invalidateStateCache,
  json, path, readBody, readState, requireAdmin,
  saveDb, stateFile, assistantCircuitBreaker
}) {
  return {
    // Newest first, paged by id. Not by offset: the log grows at the front of this view, so an
    // offset cursor would repeat a row whenever an event lands between two pages; and not by
    // timestamp, because two events can share a millisecond. auditKeep() runs on read as well as
    // on the hourly compaction, so nothing past its retention is ever served.
    'GET /api/admin/audit': async (req, res) => {
      if (!requireAdmin(req, res, 'audit', 'view')) return;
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
      const admin = requireAdmin(req, res, 'audit', 'delete'); if (!admin) return;
      auditLog.clear();
      audit(req, 'admin.audit.clear', { user: admin });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/backup/export': async (req, res) => {
      const admin = requireAdmin(req, res, 'backup', 'view'); if (!admin) return;
      const dataStr = JSON.stringify(exportBackup(db, readState, admin,
        collectBackupMedia(fs, path, DATA), collectBackupDataFiles(fs, path, DATA, new Set(db.users.map(user => user.id)))));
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
        invalidateHealthCache?.();
        audit(req, 'admin.backup.import', { user: admin, msg: `users=${plan.summary.users}, states=${plan.summary.states}` });
      }
      json(res, 200, { ok: true, ...plan.summary });
    },

    'GET /api/admin/system/storage': async (req, res) => {
      if (!requireAdmin(req, res, 'system', 'view')) return;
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
      const admin = requireAdmin(req, res, 'system', 'edit'); if (!admin) return;
      const r = MEDIA.sweepAll({ uids: db.users.map(u => u.id) });
      audit(req, 'admin.system.sweep', { user: admin, msg: `swept ${r?.removed || 0} orphaned files` });
      json(res, 200, { ok: true, removed: r?.removed || 0 });
    },

    'GET /api/admin/settings': async (req, res) => {
      if (!requireAdmin(req, res, 'system', 'view')) return;
      json(res, 200, {
        settings: db.systemConfig || {
          inviteOnly: INVITE_ONLY,
          maintenanceMode: false,
          allowGuestAi: true,
        }
      });
    },

    'POST /api/admin/settings': async (req, res) => {
      const admin = requireAdmin(req, res, 'system', 'edit'); if (!admin) return;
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

    ...adminOperationsAiRoutes({ assistantCircuitBreaker, audit, json, readBody, requireAdmin, db, saveDb }),
  };
}
