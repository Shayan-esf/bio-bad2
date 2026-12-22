/* The half of the assistant's RAG profile that is read out of the body.
 *
 * Injuries and limits, the person's own ratings, sleep timing, and whatever a connected watch
 * reported. None of it comes from a file this module owns: the first three read the state that
 * reader-state.js already loaded, and the vitals block is handed a reader by the entry point, so
 * the assistant never imports the health store.
 */

/**
 * Summarizes joint injuries, anatomical restrictions, and biomechanical safety guidelines
 */
export function summarizeInjuriesAndSafety(profile, clientUp) {
  const injuries = clientUp?.injuries || profile?.injuries || ['none'];
  const activeInjuries = injuries.filter(id => id && id !== 'none');

  if (activeInjuries.length === 0) {
    return '• سلامت مفاصل: وضعیت عالی و بدون محدودیت حرکتی ثبت‌شده.';
  }

  const injuryLabels = {
    knee: 'مفصل زانو (رباط یا مینیسک)',
    lower_back: 'کمر و ستون فقرات (دیسک یا اسپاسم کمری)',
    shoulder: 'شانه و روتاتور کاف',
    wrist: 'مچ دست یا آرنج',
    heart: 'فشار خون یا قلب'
  };

  const directives = [];
  if (activeInjuries.includes('knee')) {
    directives.push('مفصل زانو: منع حرکات با گشتاور برشی شدید مانند جلوپا دستگاه سنگین در دامنه قفل زانو. اولویت با هک‌اسکوات با تکیه‌گاه، پرس پا دامنه کنترل‌شده و باکس‌اسکوات.');
  }
  if (activeInjuries.includes('lower_back')) {
    directives.push('کمر و ستون فقرات: منع بارگذاری محوری سنگین (ددلیفت و اسکوات سنگین هالتر آزاد). حرکات با ساپورت سینه (Chest-Supported Rows)، پرس پا با لگن چسبیده به صندلی، و زیربغل دمبل تک‌خم جایگزین شود.');
  }
  if (activeInjuries.includes('shoulder')) {
    directives.push('شانه و روتاتور کاف: پرس‌ها اکیداً در صفحه اسکپولار (Scapular Plane شیب ۳۰ درجه) و با دمبل موازی؛ پرهیز از پرس بالاسینه هالتر صاف و دیپ عمیق و نشر از جانب مچ به داخل.');
  }
  if (activeInjuries.includes('wrist')) {
    directives.push('مچ دست و آرنج: استفاده از میله EZ، دستگیره خنثی (Neutral Grip) یا بند لیفت؛ پرهیز از جلوبازو هالتر صاف یا اکستنشن مچ در پرس‌ها.');
  }
  if (activeInjuries.includes('heart')) {
    directives.push('سیستم قلبی/فشار خون: پرهیز از مانور والسالوا شدید (حبس نفس)، استراحت بین ست‌ها حداقل ۹۰ تا ۱۲۰ ثانیه، پرهیز از دراپ‌ست‌های ناتوانی شدید.');
  }

  const names = activeInjuries.map(id => injuryLabels[id] || id).join('، ');
  return `• هشدارهای حیاتی آسیب‌دیدگی مفاصل و ایمنی بیومکانیک:\n  - مفاصل آسیب‌دیده کاربر: ${names}\n  - دستورالعمل‌های بیومکانیک الزامی:\n    ${directives.map(d => `* ${d}`).join('\n    ')}`;
}

/**
 * Summarizes subjective biofeedback, DOMS, and muscle soreness from daily logs
 */
export function summarizeSubjectiveFeedback(state, clientContext) {
  const dayNotes = clientContext?.dayNotes || state?.dayNotes || {};
  const entries = Object.entries(dayNotes);
  if (entries.length === 0) {
    return '• بازخورد زیستی (Biofeedback): اطلاعات کوفتگی و انرژی روزهای اخیر ثبت نشده است.';
  }

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 86400000;
  const recent = entries.filter(([iso, note]) => {
    const ts = note?._ts || new Date(iso).getTime();
    return ts >= sevenDaysAgo;
  });

  if (recent.length === 0) {
    return '• بازخورد زیستی: در ۷ روز اخیر یادداشت خستگی یا کوفتگی ثبت نشده است.';
  }

  let totalEnergy = 0;
  let energyCount = 0;
  const sorenessSet = new Set();
  const recentNotes = [];

  const SORENESS_FA = {
    neck: 'گردن',
    shoulder: 'شانه',
    chest: 'سینه',
    biceps: 'جلوبازو',
    triceps: 'پشت‌بازو',
    forearms: 'ساعد',
    upper_back: 'پشت/ذوزنقه',
    lats: 'زیربغل',
    lower_back: 'فیله کمر',
    abs: 'شکم',
    glutes: 'باسن',
    quads: 'چهارسر ران',
    hamstrings: 'همسترینگ',
    calves: 'ساق پا',
    knees: 'زانو'
  };

  recent.forEach(([iso, note]) => {
    if (note.energy && typeof note.energy === 'number') {
      totalEnergy += note.energy;
      energyCount++;
    }
    if (Array.isArray(note.soreness)) {
      note.soreness.forEach(s => {
        if (s && s !== 'none') sorenessSet.add(s);
      });
    }
    if (note.text && note.text.trim()) {
      recentNotes.push(`[${iso}]: «${note.text.trim()}»`);
    } else if (note.tag && note.tag !== 'rest') {
      recentNotes.push(`[${iso}]: برچسب ${note.tag}`);
    }
  });

  const avgEnergy = energyCount > 0 ? (totalEnergy / energyCount).toFixed(1) : null;
  const sorenessList = Array.from(sorenessSet).map(s => SORENESS_FA[s] || s);

  const lines = [];
  if (avgEnergy) {
    const levelStr = avgEnergy >= 4.0 ? 'عالی و پرانرژی' : avgEnergy >= 3.0 ? 'متوسط و نرمال' : 'خستگی انباشته و نیاز به مدیریت حجم';
    lines.push(`میانگین انرژی ۷ روز اخیر: ${avgEnergy} از ۵ (${levelStr})`);
  }
  if (sorenessList.length > 0) {
    lines.push(`کوفتگی عضلانی فعال (DOMS): ${sorenessList.join('، ')} (از تمرین مستقیم سنگین این عضلات در صورت درد خودداری شود)`);
  }
  if (recentNotes.length > 0) {
    lines.push(`یادداشت‌های کاربر: ${recentNotes.slice(-2).join(' | ')}`);
  }

  return `• وضعیت بازخورد حسی و خستگی عضلانی (Biofeedback):\n  ${lines.join('\n  ')}`;
}

/**
 * Summarizes circadian rhythm, sleep architecture, and caffeine clearance window
 */
export function summarizeCircadianAndSleep(profile, clientContext, state) {
  const wakeTime = clientContext?.userProfile?.wakeTime || profile?.wakeTime || '07:00';
  const sleepTime = clientContext?.userProfile?.sleepTime || profile?.sleepTime || '23:30';
  const sensitivity = clientContext?.userProfile?.caffeineSensitivity || profile?.caffeineSensitivity || 'normal';

  let cutoffHour = 14;
  let cutoffMin = 30;
  const parts = sleepTime.split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0])) {
    let target = parts[0] * 60 + (parts[1] || 0) - (sensitivity === 'sensitive' ? 10 * 60 : 9 * 60);
    if (target < 0) target += 24 * 60;
    cutoffHour = Math.floor(target / 60);
    cutoffMin = target % 60;
  }
  const cutoffStr = `${String(cutoffHour).padStart(2, '0')}:${String(cutoffMin).padStart(2, '0')}`;

  const sensLabels = {
    sensitive: 'حساس به کافئین (نیمه‌عمر طولانی‌تر در کبد)',
    normal: 'نرمال و استاندارد',
    tolerant: 'مقاوم / تحمل بالا'
  };

  const sleepExtras = [];
  const userAge = Number(clientContext?.userProfile?.age || profile?.age);
  const userSex = String(clientContext?.userProfile?.gender || profile?.sex || profile?.gender || '').toLowerCase();
  if (Number.isFinite(userAge) && userAge > 0) {
    const isFemale = ['female', 'f', 'woman', 'زن'].includes(userSex);
    const sleepRange = userAge < 18 ? '۸ تا ۱۰' : userAge >= 65 ? '۷ تا ۸' : '۷ تا ۹';
    const hrvMedian = userAge < 26 ? (isFemale ? 65 : 64) : userAge < 40 ? (isFemale ? 55 : 54) : userAge < 55 ? (isFemale ? 44 : 43) : (isFemale ? 35 : 34);
    const rhrGood = isFemale ? 67 : 65;
    sleepExtras.push(`هنجار هم‌سن (${userAge} سال، ${isFemale ? 'بانوان' : 'آقایان'}): خواب توصیه‌شده ${sleepRange} ساعت | میانه HRV حدود ${hrvMedian}ms | RHR خوب ≤ ${rhrGood} bpm (قضاوت ریکاوری نسبت به این بازه انجام شود)`);
  }
  if (clientContext?.sleepQuality) sleepExtras.push(`کیفیت خواب دیشب: ${clientContext.sleepQuality}`);
  if (clientContext?.sleepAvg7dHours != null) sleepExtras.push(`میانگین خواب ۷ روز اخیر: ${clientContext.sleepAvg7dHours} ساعت`);
  if (clientContext?.deepSleepMinutes != null || clientContext?.remSleepMinutes != null) {
    sleepExtras.push(`معماری خواب: عمیق ${clientContext.deepSleepMinutes ?? 'نامشخص'} دقیقه | REM ${clientContext.remSleepMinutes ?? 'نامشخص'} دقیقه`);
  }
  if (clientContext?.sleepEfficiency != null) sleepExtras.push(`بازدهی خواب: ${clientContext.sleepEfficiency}٪`);
  if (Array.isArray(clientContext?.sleepFactors) && clientContext.sleepFactors.length > 0) {
    sleepExtras.push(`عوامل مؤثر بر خواب دیشب: ${clientContext.sleepFactors.join('، ')}`);
  }

  const extrasStr = sleepExtras.length > 0 ? `\n  - ${sleepExtras.join('\n  - ')}` : '';

  return `• ریتم شبانه‌روزی (Circadian Rhythm) و زمان‌بندی بیولوژیک:\n  - ساعت بیداری: ${wakeTime} | ساعت خواب هدف: ${sleepTime} | حساسیت کافئین: ${sensLabels[sensitivity] || sensitivity}\n  - زمان ممنوعیت کافئین (Caffeine Cutoff): ساعت ${cutoffStr} به بعد (جهت جلوگیری از بلوکه شدن گیرنده‌های آدنوزین و اختلال در خواب عمیق SWS)${extrasStr}`;
}

/**
 * Summarizes stress, mood, HRV/RHR, SpO2, steps, hydration, and today's nutrition snapshot
 */
export function summarizeStressAndVitals(state, clientContext) {
  const lines = [];
  const todayIso = clientContext?.date || new Date().toISOString().slice(0, 10);
  const stateReadiness = state?.readiness?.[todayIso] || null;

  const stress = clientContext?.stress ?? stateReadiness?.stress ?? null;
  const mood = clientContext?.mood ?? stateReadiness?.mood ?? null;
  const energy = clientContext?.energy ?? stateReadiness?.energy ?? null;
  const soreness = clientContext?.soreness ?? stateReadiness?.soreness ?? null;
  const hrv = clientContext?.hrv ?? stateReadiness?.hrvRmssd ?? null;
  const rhr = clientContext?.restingHr ?? stateReadiness?.restingHeartRate ?? null;

  const mentalParts = [];
  if (stress != null) mentalParts.push(`استرس امروز: ${stress} از ۵${clientContext?.stressAvg7d != null ? ` (میانگین ۷ روز: ${clientContext.stressAvg7d})` : ''}`);
  if (mood != null) mentalParts.push(`خلق‌وخو: ${mood} از ۵${clientContext?.moodAvg7d != null ? ` (میانگین ۷ روز: ${clientContext.moodAvg7d})` : ''}`);
  if (energy != null) mentalParts.push(`انرژی امروز: ${energy} از ۵`);
  if (soreness != null) mentalParts.push(`سطح کوفتگی: ${soreness} از ۵`);
  if (mentalParts.length > 0) {
    lines.push(mentalParts.join(' | '));
    if (Number(stress) >= 4) {
      lines.push('هشدار استرس بالا: سطح استرس امروز بالاست؛ فشار سیستم عصبی مرکزی (CNS) کاهش داده شود و از ست‌های تا شکست (RIR 0) پرهیز گردد.');
    }
  }

  const vitalParts = [];
  if (hrv != null) vitalParts.push(`HRV (RMSSD): ${hrv} ms`);
  if (rhr != null) vitalParts.push(`ضربان استراحت (RHR): ${rhr} bpm`);
  if (clientContext?.spo2 != null) vitalParts.push(`اکسیژن خون (SpO2): ${clientContext.spo2}٪`);
  if (clientContext?.respiratoryRate != null) vitalParts.push(`نرخ تنفس: ${clientContext.respiratoryRate}/دقیقه`);
  if (clientContext?.skinTemp != null) vitalParts.push(`دمای پوست: ${clientContext.skinTemp}°C`);
  if (vitalParts.length > 0) lines.push(`علائم حیاتی و سنسورها: ${vitalParts.join(' | ')}`);

  const dailyParts = [];
  if (clientContext?.steps != null) dailyParts.push(`قدم‌های امروز: ${clientContext.steps}`);
  if (clientContext?.hydrationMl != null) dailyParts.push(`آب مصرفی امروز: ${clientContext.hydrationMl} میلی‌لیتر`);
  if (clientContext?.nutritionToday) {
    const n = clientContext.nutritionToday;
    dailyParts.push(`تغذیه ثبت‌شده امروز: ${n.calories} کالری (پروتئین ${n.proteinG}g، کربوهیدرات ${n.carbsG}g، چربی ${n.fatG}g)`);
  }
  if (dailyParts.length > 0) lines.push(dailyParts.join(' | '));

  return lines.length > 0
    ? `• وضعیت استرس، علائم حیاتی و فعالیت روزانه (Health Telemetry):\n  - ${lines.join('\n  - ')}`
    : '';
}
