/* Admin -> workouts: system routines, workout-hub stats and categories, and assigned workouts.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminWorkoutsRoutes({
  audit, crypto, db, json, readBody,
  requireAdmin, saveDb, text
}) {
  return {
    'GET /api/admin/system-routines': async (req, res) => {
      if (!requireAdmin(req, res, 'routines', 'view')) return;
      db.systemRoutines = db.systemRoutines || [];
      json(res, 200, {
        systemRoutines: db.systemRoutines,
        totalCount: db.systemRoutines.length,
      });
    },

    'POST /api/admin/system-routines': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const name = text(body.name || '').trim();
      if (!name) return json(res, 400, { error: 'نام برنامه تمرینی الزامی است' });
  
      db.systemRoutines = db.systemRoutines || [];
      const now = new Date().toISOString();
      const id = body.id ? text(body.id).trim() : ('sys_plan_' + crypto.randomBytes(4).toString('hex'));
      const existing = db.systemRoutines.find(r => r.id === id) || null;
  
      const routines = Array.isArray(body.routines) ? body.routines.map(r => ({
        key: text(r.key || ('r_' + crypto.randomBytes(3).toString('hex'))).trim(),
        name: text(r.name || 'جلسه تمرین').trim(),
        emoji: text(r.emoji || 'dumbbell').trim(),
        // The admin editor sends `exercises`; seeded and older admin records carry `ex`. Store
        // one shape — `ex`, the one the contract documents — but read either on the way in.
        ex: (Array.isArray(r.exercises) ? r.exercises : Array.isArray(r.ex) ? r.ex : []).map(e => ({
          id: text(e.id || '').trim(),
          sets: Math.max(1, Number(e.sets) || 3),
          reps: Math.max(1, Number(e.reps) || 10),
          weight: Number(e.weight) || 0,
          rest: Number(e.rest) || 60,
        })).filter(e => e.id),
      })) : [];
  
      const schedule = Array.isArray(body.schedule) ? body.schedule : [];
  
      const routineRecord = {
        id,
        name,
        nameFa: text(body.nameFa || existing?.nameFa || '').trim(),
        nameEn: text(body.nameEn || '').trim(),
        about: text(body.about || body.description || '').trim(),
        description: text(body.description || body.about || '').trim(),
        level: text(body.level || existing?.level || 'intermediate').trim().toLowerCase(),
        difficulty: text(body.difficulty || existing?.difficulty || 'intermediate').trim().toLowerCase(),
        goal: text(body.goal || 'hypertrophy').trim().toLowerCase(),
        days: Number(body.days) || schedule.length || routines.length || 3,
        daysPerWeek: Number(body.daysPerWeek) || existing?.daysPerWeek || routines.length || 3,
        routines,
        schedule,
        tags: Array.isArray(body.tags) ? body.tags.map(t => text(t).trim()).filter(Boolean) : [],
        custom: true,
        adminAdded: true,
        source: 'admin',
        // Private packs stay out of the public starter chooser until they are published.
        published: typeof body.published === 'boolean'
          ? body.published
          : (existing ? existing.published !== false : true),
        createdBy: admin.name || 'مدیر سیستم',
        updatedAt: now,
      };
  
      const existingIdx = db.systemRoutines.findIndex(r => r.id === id);
      if (existingIdx >= 0) {
        routineRecord.createdAt = db.systemRoutines[existingIdx].createdAt || now;
        db.systemRoutines[existingIdx] = routineRecord;
      } else {
        routineRecord.createdAt = now;
        db.systemRoutines.unshift(routineRecord);
      }
  
      saveDb();
      audit(req, 'admin.system_routine.save', { user: admin, msg: `${routineRecord.name} (${routineRecord.id})` });
      json(res, 200, { ok: true, systemRoutine: routineRecord });
    },

    'POST /api/admin/system-routines/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const routine = (db.systemRoutines || []).find(r => r.id === text(body.id).trim());
      if (!routine) return json(res, 404, { error: 'برنامه یافت نشد' });
      routine.published = body.published !== false;
      routine.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.system_routine.status', { user: admin, msg: `${routine.id}: published=${routine.published}` });
      json(res, 200, { ok: true, systemRoutine: routine });
    },

    'POST /api/admin/system-routines/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const id = text(body.id).trim();
      if (!id) return json(res, 400, { error: 'شناسه برنامه الزامی است' });
      db.systemRoutines = (db.systemRoutines || []).filter(r => r.id !== id);
      saveDb();
      audit(req, 'admin.system_routine.delete', { user: admin, msg: id });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/workout-hub/stats': async (req, res) => {
      if (!requireAdmin(req, res, 'routines', 'view')) return;
      db.systemRoutines = db.systemRoutines || [];
      db.workoutCategories = db.workoutCategories || [];
      db.trainees = db.trainees || [];
      db.assignedWorkouts = db.assignedWorkouts || [];
  
      const totalRoutines = db.systemRoutines.length;
      const totalCategories = db.workoutCategories.length || 10;
      const assignedCount = db.assignedWorkouts.length || db.trainees.filter(t => t.currentPlanName).length;
      const totalExercises = 1420; // total catalog movement bank size
  
      json(res, 200, {
        totalWorkouts: totalRoutines,
        totalCategories,
        assignedCount,
        totalExercises,
      });
    },

    'GET /api/admin/workout-categories': async (req, res) => {
      if (!requireAdmin(req, res, 'routines', 'view')) return;
      if (!Array.isArray(db.workoutCategories) || db.workoutCategories.length === 0) {
        db.workoutCategories = [
          { id: 'cat_hypertrophy', nameFa: 'هایپرتروفی و حجم عضلانی', nameEn: 'Hypertrophy & Muscle Gain', slug: 'hypertrophy', desc: 'برنامه‌های متمرکز بر افزایش حداکثری حجم فیبرهای عضلانی و هایپرتروفی سارکوپلاسمی', color: '#8b5cf6', icon: 'dumbbell', routineCount: 6, exCount: 420 },
          { id: 'cat_strength', nameFa: 'قدرت و پاورلیفتینگ', nameEn: 'Strength & Power', slug: 'strength', desc: 'تمرکز بر بارهای سنگین، تکرارهای ۱-۵ و افزایش رکورد سه حرکت اصلی', color: '#ef4444', icon: 'barbell', routineCount: 4, exCount: 260 },
          { id: 'cat_fat_loss', nameFa: 'تفکیک و چربی‌سوزی', nameEn: 'Fat Loss & Conditioning', slug: 'fat_loss', desc: 'روتین‌های پرتراکم همراه با سوپرست و مدارهای چربی‌سوز حفظ‌کننده عضله', color: '#f59e0b', icon: 'flame', routineCount: 5, exCount: 310 },
          { id: 'cat_calisthenics', nameFa: 'کالیستنیکس و وزن بدن', nameEn: 'Calisthenics & Bodyweight', slug: 'calisthenics', desc: 'تمرینات بدون وزنه و میله بارفیکس برای کنترل، استقامت و تسلط بدنی', color: '#10b981', icon: 'zap', routineCount: 3, exCount: 180 },
          { id: 'cat_ppl', nameFa: 'اسپلیت پوش / پول / لگز (PPL)', nameEn: 'Push Pull Legs Split', slug: 'ppl', desc: 'تقسیم‌بندی حرکات فشاری، کششی و عضلات پایین‌تنه با ریکاوری مطلوب', color: '#0284c7', icon: 'clipboard', routineCount: 5, exCount: 380 },
          { id: 'cat_full_body', nameFa: 'فول‌بادی و کل بدن', nameEn: 'Full Body Workouts', slug: 'full_body', desc: 'برنامه‌های ۲ الی ۳ روزه درگیرکننده تمامی گروه‌های عضلانی مناسب افراد پرمشغله', color: '#ec4899', icon: 'activity', routineCount: 4, exCount: 240 },
          { id: 'cat_upper_lower', nameFa: 'بالاتنه / پایین‌تنه', nameEn: 'Upper / Lower Split', slug: 'upper_lower', desc: 'تفکیک ۴ روزه به دو جلسه بالاتنه و دو جلسه پایین‌تنه با توازن ساختاری', color: '#6366f1', icon: 'layers', routineCount: 3, exCount: 290 },
          { id: 'cat_cardio', nameFa: 'کاردیو، هوازی و HIIT', nameEn: 'Cardio & HIIT', slug: 'cardio', desc: 'تمرینات اینتروال شدید و استقامتی جهت ارتقای VO2Max و سلامت عروق', color: '#06b6d4', icon: 'heartPulse', routineCount: 3, exCount: 140 },
          { id: 'cat_mobility', nameFa: 'موبیلیتی و اصلاحی', nameEn: 'Mobility & Rehab', slug: 'mobility', desc: 'بهبود دامنه حرکتی مفاصل، رفع ناهنجاری‌های اسکلتی و پیشگیری از آسیب', color: '#14b8a6', icon: 'shield', routineCount: 2, exCount: 190 },
          { id: 'cat_combat', nameFa: 'فانکشنال و رزمی', nameEn: 'Combat & Functional', slug: 'combat', desc: 'تمرینات چندمفصله زنجیره‌ای برای سرعت عمل، تعادل و توان چرخشی', color: '#d97706', icon: 'target', routineCount: 2, exCount: 120 },
        ];
        saveDb();
      }
      json(res, 200, { categories: db.workoutCategories });
    },

    'POST /api/admin/workout-categories': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const nameFa = text(body.nameFa || '').trim();
      if (!nameFa) return json(res, 400, { error: 'نام فارسی دسته‌بندی الزامی است' });
  
      db.workoutCategories = db.workoutCategories || [];
      const id = body.id ? text(body.id).trim() : ('cat_' + crypto.randomBytes(4).toString('hex'));
      const categoryRecord = {
        id,
        nameFa,
        nameEn: text(body.nameEn || '').trim(),
        slug: text(body.slug || body.nameEn || id).toLowerCase().replace(/[^a-z0-9_-]+/g, '-'),
        desc: text(body.desc || body.description || '').trim(),
        color: body.color || '#8b5cf6',
        icon: body.icon || 'dumbbell',
        routineCount: Number(body.routineCount) || 0,
        exCount: Number(body.exCount) || 0,
        updatedAt: new Date().toISOString(),
      };
  
      const existingIdx = db.workoutCategories.findIndex(c => c.id === id);
      if (existingIdx >= 0) {
        db.workoutCategories[existingIdx] = { ...db.workoutCategories[existingIdx], ...categoryRecord };
      } else {
        categoryRecord.createdAt = new Date().toISOString();
        db.workoutCategories.unshift(categoryRecord);
      }
  
      saveDb();
      audit(req, 'admin.workout_category.save', { user: admin, msg: `${categoryRecord.nameFa} (${id})` });
      json(res, 200, { ok: true, category: categoryRecord });
    },

    'POST /api/admin/workout-categories/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const id = text(body.id).trim();
      if (!id) return json(res, 400, { error: 'شناسه دسته‌بندی الزامی است' });
      db.workoutCategories = (db.workoutCategories || []).filter(c => c.id !== id);
      saveDb();
      audit(req, 'admin.workout_category.delete', { user: admin, msg: id });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/assigned-workouts': async (req, res) => {
      if (!requireAdmin(req, res, 'routines', 'view')) return;
      db.assignedWorkouts = db.assignedWorkouts || [];
      db.trainees = db.trainees || [];
  
      // Sync from trainees if assignedWorkouts empty
      if (db.assignedWorkouts.length === 0 && db.trainees.length > 0) {
        db.assignedWorkouts = db.trainees.map(t => ({
          id: 'asg_' + t.id,
          traineeId: t.id,
          traineeName: t.name,
          traineePhone: t.phone || '۰۹۱۲۳۴۵۶۷۸۹',
          traineeGoal: t.goal || 'هایپرتروفی و تناسب اندام',
          routineId: 'sys_ppl_1',
          routineName: t.currentPlanName || 'برنامه تفکیکی هایپرتروفی تخصصی',
          split: t.split || 'Push / Pull / Legs (PPL)',
          daysPerWeek: t.daysPerWeek || 5,
          assignedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
          expiresInDays: t.planExpiryDays || 16,
          status: t.planStatus || 'active',
          complianceRate: t.complianceRate || 88,
          completedSessions: t.sessionQuota?.completedSessions || 12,
          totalSessions: t.sessionQuota?.totalPackageSessions || 24,
          coachName: t.coachName || 'مدیر سیستم / مربی ارشد',
          workoutDays: t.workoutDays || [],
        }));
        saveDb();
      }
  
      json(res, 200, { assignedWorkouts: db.assignedWorkouts });
    },

    'POST /api/admin/assign-workout': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const traineeId = text(body.traineeId || '').trim();
      const routineName = text(body.routineName || body.name || '').trim();
      if (!traineeId) return json(res, 400, { error: 'انتخاب ورزشکار الزامی است' });
      if (!routineName) return json(res, 400, { error: 'انتخاب یا نام برنامه الزامی است' });
  
      db.assignedWorkouts = db.assignedWorkouts || [];
      db.trainees = db.trainees || [];
  
      const trainee = db.trainees.find(t => t.id === traineeId) || {
        id: traineeId,
        name: text(body.traineeName || 'ورزشکار'),
        phone: text(body.traineePhone || ''),
      };
  
      const id = body.id || ('asg_' + traineeId + '_' + Date.now().toString(36));
      const assignedRecord = {
        id,
        traineeId,
        traineeName: trainee.name,
        traineePhone: trainee.phone,
        traineeGoal: trainee.goal || text(body.goal || 'هایپرتروفی و تناسب اندام'),
        routineId: text(body.routineId || 'custom_plan'),
        routineName,
        split: text(body.split || 'سفارشی'),
        daysPerWeek: Number(body.daysPerWeek) || 4,
        assignedAt: new Date().toISOString(),
        expiresInDays: Number(body.durationDays) || 30,
        status: 'active',
        complianceRate: 100,
        completedSessions: 0,
        totalSessions: (Number(body.daysPerWeek) || 4) * 4,
        coachName: admin.name || 'مدیر سیستم',
        notes: text(body.notes || ''),
        workoutDays: Array.isArray(body.workoutDays) ? body.workoutDays : [],
      };
  
      const existingIdx = db.assignedWorkouts.findIndex(a => a.traineeId === traineeId);
      if (existingIdx >= 0) {
        db.assignedWorkouts[existingIdx] = assignedRecord;
      } else {
        db.assignedWorkouts.unshift(assignedRecord);
      }
  
      // Also sync to trainee record in db.trainees
      const tIdx = db.trainees.findIndex(t => t.id === traineeId);
      if (tIdx >= 0) {
        db.trainees[tIdx].currentPlanName = routineName;
        db.trainees[tIdx].split = assignedRecord.split;
        db.trainees[tIdx].daysPerWeek = assignedRecord.daysPerWeek;
        db.trainees[tIdx].planStatus = 'active';
        db.trainees[tIdx].planExpiryDays = assignedRecord.expiresInDays;
        if (assignedRecord.workoutDays.length > 0) {
          db.trainees[tIdx].workoutDays = assignedRecord.workoutDays;
        }
      }
  
      saveDb();
      audit(req, 'admin.workout.assign', { user: admin, msg: `${routineName} -> ${trainee.name}` });
      json(res, 200, { ok: true, assignedWorkout: assignedRecord });
    },

    'POST /api/admin/unassign-workout': async (req, res) => {
      const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const traineeId = text(body.traineeId || '').trim();
      if (!traineeId) return json(res, 400, { error: 'شناسه ورزشکار الزامی است' });
  
      db.assignedWorkouts = (db.assignedWorkouts || []).filter(a => a.traineeId !== traineeId);
      const tIdx = (db.trainees || []).findIndex(t => t.id === traineeId);
      if (tIdx >= 0) {
        db.trainees[tIdx].planStatus = 'unassigned';
        db.trainees[tIdx].currentPlanName = null;
      }
  
      saveDb();
      audit(req, 'admin.workout.unassign', { user: admin, msg: traineeId });
      json(res, 200, { ok: true });
    },

  };
}
