/* Admin -> exercises: the exercise library, its media uploads, and bulk import.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import { atomicWrite } from '../../durable.js';

/* A coach's own movements live in that coach's synced document (`S.trainer.bank`, one record per
   exercise), not in `db.exercises`. The admin catalogue lists them for discovery and filtering but
   keeps them read-only: the record belongs to the coach's state, so editing from here would mean
   writing into another user's document. */
const COACH_BP_ALIASES = { arms: 'upper arms', legs: 'upper legs', core: 'waist' };

function collectCoachExercises({ DATA, db, fs, readStateCached, text }) {
  let uids;
  try {
    uids = fs.readdirSync(DATA)
      .filter(name => /^state-[a-zA-Z0-9_-]+\.json$/.test(name))
      .map(name => name.slice(6, -5));
  } catch {
    return { coachExercises: [], coachCatalog: [] };
  }

  const users = db.users || [];
  const profiles = db.coaches || [];
  const coachExercises = [];
  const coachCatalog = [];

  for (const uid of uids) {
    const bank = readStateCached(uid)?.trainer?.bank;
    if (!Array.isArray(bank)) continue;
    const items = bank.filter(item => item && item.kind === 'exercise' && item.payload && (item.payload.id || item.id));
    if (!items.length) continue;

    const user = users.find(u => u.id === uid);
    const profile = profiles.find(c => c.userId === uid || (user?.coachId && c.id === user.coachId));
    const coachName = text(profile?.name || user?.name || '').trim() || 'مربی بدون نام';
    const coachId = profile?.id || user?.coachId || null;

    for (const item of items) {
      const p = item.payload || {};
      const rawBp = text(p.bp).trim().toLowerCase();
      const mediaUrl = text(p.media?.url || p.gifUrl || '').trim();
      const showsAsImage = /^data:image\//i.test(mediaUrl) || /\.(png|jpe?g|webp|gif|svg)(?:[?#]|$)/i.test(mediaUrl);
      const cues = Array.isArray(p.cues) ? p.cues : (Array.isArray(p.cues?.fa) ? p.cues.fa : []);
      coachExercises.push({
        id: text(p.id || item.id).trim(),
        // The catalogue card shows `n` in the English line and `nameFa` as the title; a coach
        // payload stores the Persian name in both `name` and `n`, with `nameEn` beside it.
        n: text(p.nameEn || p.n || p.name).trim(),
        nameFa: text(p.name || p.n || '').trim(),
        nameEn: text(p.nameEn || '').trim(),
        bp: COACH_BP_ALIASES[rawBp] || rawBp,
        eq: text(p.eq).trim().toLowerCase(),
        cat: text(p.cat).trim().toLowerCase(),
        tg: text(p.tg || (Array.isArray(p.primaries) ? p.primaries[0] : '')).trim().toLowerCase(),
        primaries: Array.isArray(p.primaries) ? p.primaries : [],
        secondaries: Array.isArray(p.secondaries) ? p.secondaries : [],
        difficulty: text(p.difficulty || 'intermediate').trim().toLowerCase(),
        desc: text(p.desc || p.description || '').trim(),
        instructions: Array.isArray(p.instructions) ? p.instructions : cues,
        tempo: text(p.tempo || '').trim(),
        rest: Number(p.rest) || 60,
        img: showsAsImage ? mediaUrl : '',
        gif: mediaUrl,
        media: p.media || (mediaUrl ? { url: mediaUrl, kind: 'gif' } : undefined),
        source: 'coach',
        isCoachBank: true,
        coachId,
        coachUid: uid,
        coachName,
        createdAt: item.createdAt || null,
        updatedAt: item.updatedAt || null,
      });
    }

    coachCatalog.push({ uid, coachId, name: coachName, count: items.length });
  }

  coachExercises.sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
  coachCatalog.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
  return { coachExercises, coachCatalog };
}

export function adminExercisesRoutes({
  DATA, EXERCISE_MEDIA_DIR, audit, crypto, db, fs,
  json, path, readBody, readStateCached, requireAdmin, saveDb,
  text
}) {
  return {
    'GET /api/admin/exercises': async (req, res) => {
      if (!requireAdmin(req, res, 'exercises', 'view')) return;
      db.exercises = db.exercises || [];
      const { coachExercises, coachCatalog } = collectCoachExercises({ DATA, db, fs, readStateCached, text });
      json(res, 200, {
        exercises: db.exercises,
        totalCount: db.exercises.length,
        coachExercises,
        coachCatalog,
      });
    },

    'POST /api/admin/exercises': async (req, res) => {
      const admin = requireAdmin(req, res, 'exercises', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const n = text(body.n || body.name || '').trim();
      if (!n) return json(res, 400, { error: 'نام انگلیسی حرکت الزامی است' });
      const bp = text(body.bp || body.bodyPart || '').trim().toLowerCase();
      if (!bp) return json(res, 400, { error: 'انتخاب بخش اصلی بدن الزامی است' });
      const eq = text(body.eq || body.equipment || '').trim().toLowerCase();
      if (!eq) return json(res, 400, { error: 'انتخاب تجهیزات حرکت الزامی است' });
  
      db.exercises = db.exercises || [];
      const now = new Date().toISOString();
      const id = body.id ? text(body.id).trim() : ('ex_' + crypto.randomBytes(4).toString('hex'));
  
      const primaries = Array.isArray(body.primaries) ? body.primaries.map(m => text(m).trim().toLowerCase()).filter(Boolean) : [];
      const secondaries = Array.isArray(body.secondaries) ? body.secondaries.map(m => text(m).trim().toLowerCase()).filter(Boolean)
        : (Array.isArray(body.sm) ? body.sm.map(m => text(m).trim().toLowerCase()).filter(Boolean) : []);
      const tg = text(body.tg || body.target || primaries[0] || '').trim().toLowerCase();
  
      const instructions = Array.isArray(body.instructions)
        ? body.instructions.map(s => text(s).trim()).filter(Boolean)
        : (Array.isArray(body.st) ? body.st.map(s => text(s).trim()).filter(Boolean) : []);
  
      const cues = Array.isArray(body.cues) ? body.cues.map(c => text(c).trim()).filter(Boolean) : (body.cues ? [text(body.cues).trim()] : []);
      const mistakes = Array.isArray(body.mistakes) ? body.mistakes.map(m => text(m).trim()).filter(Boolean) : (body.mistakes ? [text(body.mistakes).trim()] : []);
  
      const exerciseData = {
        id,
        n,
        nameFa: text(body.nameFa || body.fa || '').trim(),
        fa: text(body.nameFa || body.fa || '').trim(),
        bp,
        eq,
        cat: text(body.cat || body.category || 'strength').trim().toLowerCase(),
        tg: tg || bp,
        primaries: primaries.length ? primaries : (tg ? [tg] : [bp]),
        secondaries,
        sm: secondaries,
        muscleGroups: [...new Set([...(primaries.length ? primaries : [tg || bp]), ...secondaries])],
        difficulty: text(body.difficulty || 'intermediate').trim().toLowerCase(),
        desc: text(body.desc || body.description || '').trim(),
        instructions,
        st: instructions,
        cues,
        mistakes,
        tempo: text(body.tempo || '').trim(),
        rest: Number(body.rest) || 60,
        dbLoad: text(body.dbLoad || '').trim(),
        img: text(body.img || '').trim(),
        gif: text(body.gif || '').trim(),
        url: text(body.url || '').trim(),
        custom: true,
        adminAdded: true,
        source: 'admin',
        createdBy: admin.name || 'مدیر سیستم',
        updatedAt: now,
      };
  
      const existingIdx = db.exercises.findIndex(e => e.id === id);
      if (existingIdx >= 0) {
        exerciseData.createdAt = db.exercises[existingIdx].createdAt || now;
        db.exercises[existingIdx] = exerciseData;
      } else {
        exerciseData.createdAt = now;
        db.exercises.unshift(exerciseData);
      }
  
      saveDb();
      audit(req, 'admin.exercise.save', { user: admin, msg: `${exerciseData.n} (${exerciseData.id})` });
      json(res, 200, { ok: true, exercise: exerciseData });
    },

    'POST /api/admin/exercises/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'exercises', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const id = text(body.id).trim();
      if (!id) return json(res, 400, { error: 'شناسه حرکت الزامی است' });
      db.exercises = (db.exercises || []).filter(e => e.id !== id);
      saveDb();
      audit(req, 'admin.exercise.delete', { user: admin, msg: id });
      json(res, 200, { ok: true });
    },

    'POST /api/admin/media/upload': async (req, res) => {
      const admin = requireAdmin(req, res, 'exercises', 'edit'); if (!admin) return;
      const body = await readBody(req, 60 * 1024 * 1024);
      const dataUri = body.data || body.file;
      if (!dataUri || typeof dataUri !== 'string') {
        return json(res, 400, { error: 'محتوای فایل ارسالی معتبر نیست' });
      }
      const match = /^data:([a-zA-Z0-9/+-]+);base64,(.+)$/.exec(dataUri);
      if (!match) {
        return json(res, 400, { error: 'فرمت Base64 فایل نامعتبر است' });
      }
      const mime = match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 50 * 1024 * 1024) {
        return json(res, 400, { error: 'حجم فایل نباید بیش از ۵۰ مگابایت باشد' });
      }
      const extMap = {
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'image/webp': 'webp',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'image/svg+xml': 'svg',
      };
      const ext = extMap[mime] || 'bin';
      const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16);
      const safeName = (body.name ? text(body.name).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30) : 'media');
      const filename = `${safeName}_${hash}.${ext}`;
      const targetPath = path.join(EXERCISE_MEDIA_DIR, filename);
      /* The name carries the sha256 of these bytes, so nothing ever rewrites it: a file that
         reaches the disk truncated stays broken under that hash, served to every client that
         was already told the hash is the file. */
      atomicWrite(targetPath, buffer);
      audit(req, 'admin.media.upload', { user: admin, msg: filename });
      json(res, 200, {
        ok: true,
        filename,
        url: `/api/exercise-media/${filename}`,
        size: buffer.length,
        mime,
      });
    },

    'POST /api/admin/exercises/bulk': async (req, res) => {
      const admin = requireAdmin(req, res, 'exercises', 'edit'); if (!admin) return;
      const body = await readBody(req, 20 * 1024 * 1024);
      const items = Array.isArray(body.exercises) ? body.exercises : [];
      if (!items.length) return json(res, 400, { error: 'لیست حرکات خالی است' });
  
      db.exercises = db.exercises || [];
      const now = new Date().toISOString();
      let importedCount = 0;
      let updatedCount = 0;
  
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const n = text(item.n || item.name || '').trim();
        if (!n) continue;
        const bp = text(item.bp || item.bodyPart || 'chest').trim().toLowerCase();
        const eq = text(item.eq || item.equipment || 'bodyweight').trim().toLowerCase();
        const id = text(item.id || '').trim() || ('ex_' + crypto.randomBytes(4).toString('hex'));
  
        const primaries = Array.isArray(item.primaries) ? item.primaries.map(m => text(m).trim().toLowerCase()).filter(Boolean) : [];
        const secondaries = Array.isArray(item.secondaries) ? item.secondaries.map(m => text(m).trim().toLowerCase()).filter(Boolean)
          : (Array.isArray(item.sm) ? item.sm.map(m => text(m).trim().toLowerCase()).filter(Boolean) : []);
        const tg = text(item.tg || item.target || primaries[0] || bp).trim().toLowerCase();
  
        const instructions = Array.isArray(item.instructions)
          ? item.instructions.map(s => text(s).trim()).filter(Boolean)
          : (Array.isArray(item.st) ? item.st.map(s => text(s).trim()).filter(Boolean) : (item.instructions ? [text(item.instructions).trim()] : []));
  
        const cues = Array.isArray(item.cues) ? item.cues.map(c => text(c).trim()).filter(Boolean) : (item.cues ? [text(item.cues).trim()] : []);
        const mistakes = Array.isArray(item.mistakes) ? item.mistakes.map(m => text(m).trim()).filter(Boolean) : (item.mistakes ? [text(item.mistakes).trim()] : []);
  
        const exerciseData = {
          id,
          n,
          nameFa: text(item.nameFa || item.fa || '').trim(),
          fa: text(item.nameFa || item.fa || '').trim(),
          bp,
          eq,
          cat: text(item.cat || item.category || 'strength').trim().toLowerCase(),
          tg: tg || bp,
          primaries: primaries.length ? primaries : [tg || bp],
          secondaries,
          sm: secondaries,
          muscleGroups: [...new Set([...(primaries.length ? primaries : [tg || bp]), ...secondaries])],
          difficulty: text(item.difficulty || 'intermediate').trim().toLowerCase(),
          desc: text(item.desc || item.description || '').trim(),
          instructions,
          st: instructions,
          cues,
          mistakes,
          tempo: text(item.tempo || '').trim(),
          rest: Number(item.rest) || 60,
          dbLoad: text(item.dbLoad || '').trim(),
          img: text(item.img || '').trim(),
          gif: text(item.gif || '').trim(),
          url: text(item.url || '').trim(),
          custom: true,
          createdBy: admin.name || 'مدیر سیستم',
          updatedAt: now,
        };
  
        const existingIdx = db.exercises.findIndex(e => e.id === id || (e.n && e.n.toLowerCase() === n.toLowerCase()));
        if (existingIdx >= 0) {
          exerciseData.createdAt = db.exercises[existingIdx].createdAt || now;
          db.exercises[existingIdx] = exerciseData;
          updatedCount++;
        } else {
          exerciseData.createdAt = now;
          db.exercises.unshift(exerciseData);
          importedCount++;
        }
      }
  
      saveDb();
      audit(req, 'admin.exercise.bulk_import', { user: admin, msg: `وارد شد: ${importedCount}، بروز شد: ${updatedCount}` });
      json(res, 200, {
        ok: true,
        imported: importedCount,
        updated: updatedCount,
        totalCount: db.exercises.length,
      });
    },

  };
}
