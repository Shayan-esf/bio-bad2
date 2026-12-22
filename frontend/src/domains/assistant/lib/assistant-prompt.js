import { resolveExerciseFromCatalogue } from './assistant-engine.js';
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js';

/**
 * Formats biometric and workout plan data into rich, natural Persian prompt context
 */
export function formatContextForPrompt(context) {
  if (!context || Object.keys(context).length === 0) return '';
  const lines = [];

  if (context.userProfile) {
    const up = context.userProfile;
    const goalLabels = {
      hypertrophy: 'هایپرتروفی و عضله‌سازی',
      fat_loss: 'چربی‌سوزی و کات',
      strength: 'افزایش قدرت و رکورد',
      fitness: 'تناسب اندام و سلامت عمومی',
      recovery: 'ریکاوری و خواب'
    };
    const levelLabels = {
      beginner: 'مبتدی (کمتر از ۶ ماه)',
      intermediate: 'متوسط (۱ تا ۳ سال)',
      advanced: 'پیشرفته (بیش از ۳ سال)'
    };
    lines.push('[مشخصات فردی، آنتروپومتریک و هدف ورزشکار]:');
    lines.push(`• سن: ${up.age} سال | جنسیت: ${up.gender === 'female' ? 'زن' : 'مرد'} | قد: ${up.heightCm}cm`);
    lines.push(`• وزن فعلی: ${up.currentWeightKg}kg${up.targetWeightKg ? ` (هدف وزنی: ${up.targetWeightKg}kg)` : ''}`);
    lines.push(`• هدف اصلی تمرین: ${goalLabels[up.goal] || up.goal} | سطح سابقه: ${levelLabels[up.trainingLevel] || up.trainingLevel}`);
    if (up.workoutDaysPerWeek) {
      lines.push(`• تعهد تمرین: ${up.workoutDaysPerWeek} روز در هفته`);
    }

    // Athlete Injuries & Biomechanical Guardrails
    const injuries = (up.injuries || []).filter(id => id && id !== 'none');
    if (injuries.length > 0) {
      const injuryLabels = {
        knee: 'زانو (منع جلوپا سنگین/اسکوات پرفشار بر کشکک)',
        lower_back: 'کمر و دیسک (منع بار محوری ددلیفت/اسکوات سنگین هالتر آزاد)',
        shoulder: 'شانه و روتاتور کاف (پرس‌ها در صفحه اسکپولار ۳۰ درجه با دمبل)',
        wrist: 'مچ دست/آرنج (اولویت با میله EZ و گیرش خنثی)',
        heart: 'فشار خون/قلبی (پرهیز از والسالوا شدید)'
      };
      const injStr = injuries.map(id => injuryLabels[id] || id).join('، ');
      lines.push(`• هشدارهای آسیب مفاصل: ${injStr}`);
    }

    // Circadian window & supplements
    if (up.wakeTime && up.sleepTime) {
      lines.push(`• ریتم زیستی: بیداری ساعت ${up.wakeTime} | خواب هدف ساعت ${up.sleepTime} (حساسیت کافئین: ${up.caffeineSensitivity || 'نرمال'})`);
    }
    if (up.supplements && up.supplements.length > 0 && !up.supplements.includes('none')) {
      lines.push(`• استک مکمل‌های مصرفی: ${up.supplements.join('، ')}`);
    }
  }

  // Daily Subjective Biofeedback & DOMS (from dayNotes)
  if (context.dayNotes && typeof context.dayNotes === 'object') {
    const notesEntries = Object.entries(context.dayNotes);
    if (notesEntries.length > 0) {
      const now = Date.now();
      const recent = notesEntries.filter(([iso, note]) => {
        const ts = note?._ts || new Date(iso).getTime();
        return ts >= now - 7 * 86400000;
      });
      const activeSoreness = new Set();
      let totalEnergy = 0;
      let energyCount = 0;
      recent.forEach(([_, note]) => {
        if (note?.energy) { totalEnergy += note.energy; energyCount++; }
        if (Array.isArray(note?.soreness)) {
          note.soreness.filter(s => s && s !== 'none').forEach(s => activeSoreness.add(s));
        }
      });
      if (energyCount > 0 || activeSoreness.size > 0) {
        const energyStr = energyCount > 0 ? `میانگین انرژی ۷ روز اخیر: ${(totalEnergy / energyCount).toFixed(1)} از ۵` : '';
        const soreStr = activeSoreness.size > 0 ? `کوفتگی فعال (DOMS): ${Array.from(activeSoreness).join('، ')}` : '';
        const bioParts = [energyStr, soreStr].filter(Boolean).join(' | ');
        if (bioParts) lines.push(`\n[بازخورد حسی و خستگی عضلانی (Biofeedback)]:\n• ${bioParts}`);
      }
    }
  }

  lines.push('\n[داده‌های بیومتریک و وضعیت بدنی کاربر]:');
  if (context.battery !== null && context.battery !== undefined) {
    lines.push(`• باتری آمادگی امروز: ${context.battery}٪ (${context.readinessStatus || 'محاسبه‌شده'})`);
  }
  if (context.sleepHours !== null && context.sleepHours !== undefined) {
    lines.push(`• خواب دیشب: ${context.sleepHours} ساعت (کسری خواب: ${context.sleepDebtMinutes || 0} دقیقه)`);
  }
  if (context.caffeineMg) {
    lines.push(`• کافئین مصرفی امروز: ${context.caffeineMg} میلی‌گرم`);
  }

  const wp = context.workoutPlan;
  if (wp) {
    lines.push('\n[برنامه تمرینی و روتین‌های کاربر در اپلیکیشن (صفحه برنامه)]:');
    if (wp.todayRoutine) {
      const tr = wp.todayRoutine;
      const exList = (tr.exercises || []).map(e => `${e.name} (${e.sets} ست × ${e.reps}${e.weight ? ` | ${e.weight}kg` : ''})`).join('، ');
      lines.push(`• برنامه تمرینی تعیین‌شده برای امروز: روتین «${tr.name}» شامل حرکات: ${exList || 'بدون حرکت'}`);
    } else {
      lines.push('• امروز در برنامه تمرینی کاربر روز استراحت است یا روتینی زمان‌بندی نشده است.');
    }

    if (wp.routines && wp.routines.length > 0) {
      lines.push(`• لیست کل روتین‌های ساخته‌شده کاربر (${wp.routines.length} برنامه):`);
      wp.routines.forEach(r => {
        const exList = (r.exercises || []).map(e => `${e.name} (${e.sets} ست × ${e.reps})`).join('، ');
        lines.push(`  - روتین «${r.name}» (${r.exerciseCount} حرکت): ${exList}`);
      });
    }

    if (wp.nextDay) {
      lines.push(`• جلسه تمرینی بعدی: تاریخ ${wp.nextDay.iso} (روتین «${wp.nextDay.routineName}»)`);
    }

    if (wp.weeklyMuscleSummary) {
      lines.push(`• حجم تمرینی هفتگی کل برنامه: ${wp.weeklyMuscleSummary.totalWeeklySets} ست موثر در هفته`);
    }
  }

  if (context.recentWorkouts && context.recentWorkouts.length > 0) {
    lines.push('\n[سوابق آخرین جلسات تمرین و رکوردهای ثبت‌شده]:');
    context.recentWorkouts.slice(0, 4).forEach(w => {
      const exSummary = (w.topExercises || []).map(e => `${e.name}: ${e.sets} ست${e.bestWeight ? ` (بهترین: ${e.bestWeight}kg × ${e.bestReps})` : ''}`).join(' | ');
      lines.push(`• ${w.date} [${w.name}]: ${exSummary || 'بدون ثبت ست'}`);
    });
  }

  if (context.weeklyEnergyBalance) {
    const eb = context.weeklyEnergyBalance;
    lines.push('\n[تراز انرژی و کالری‌سوزی ۷ روز اخیر (METs Energy Balance)]:');
    if (eb.sessions7d > 0) {
      lines.push(`• تمرینات ۷ روز اخیر: ${eb.sessions7d} جلسه | کالری خالص فعال: ${eb.totalNetActiveKcal} کیلوکالری (کل: ${eb.totalGrossKcal} کیلوکالری) | میانگین شدت: ${eb.avgEffectiveMet} MET | نسبت کار فعال: ${eb.activePct}٪`);
      if (eb.todayNetActiveKcal > 0) {
        lines.push(`• کالری تمرین امروز: ${eb.todayNetActiveKcal} کیلوکالری خالص فعال (${eb.todayGrossKcal} کل)`);
      }
    }
    if (eb.loggedFoodDays > 0) {
      lines.push(`• تغذیه ۷ روز اخیر (${eb.loggedFoodDays} روز ثبت‌شده): میانگین دریافتی ${eb.avgIntakeKcal} کیلوکالری/روز${eb.targetKcal > 0 ? ` | هدف پایه: ${eb.targetKcal} کیلوکالری` : ''}${eb.todayIntakeKcal > 0 ? ` | دریافتی امروز: ${eb.todayIntakeKcal} کیلوکالری` : ''}`);
      if (eb.netDailyVsTarget !== null && eb.netDailyVsTarget !== undefined) {
        const sign = eb.netDailyVsTarget > 0 ? `+${eb.netDailyVsTarget}` : `${eb.netDailyVsTarget}`;
        lines.push(`• تراز واقعی روزانه (دریافتی منهای هدف پایه + میانگین تمرین فعال ${eb.avgDailyBurnNet} کالری/روز): ${sign} کیلوکالری/روز`);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Parses assistant response text and extracts the [EXERCISES] block and [SUGGESTIONS] block
 */
export function parseLlmTextAndSuggestions(text) {
  let replyText = text || '';
  let suggestions = [];
  const exercises = [];
  const seenExIds = new Set();

  // 1. Parse [EXERCISES] block
  const exMatch = replyText.match(/(?:---\s*)?\[EXERCISES\]\s*([\s\S]*?)(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/i);
  if (exMatch) {
    const block = exMatch[1];
    replyText = replyText.replace(exMatch[0], '').trim();
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const cleaned = line.replace(/^(?:[-*•]\s+|[\d۰-۹٠-٩]+[.)]\s+)/, '').trim();
      if (!cleaned) continue;
      const [, reference, detail = ''] = cleaned.match(/^(\[[^\]]+\]|[^:]+)(?:\s*:\s*(.*))?$/) || [];
      if (!reference) continue;
      const idOrName = reference.replace(/^\[(?:(?:id|ex|exercise):\s*)?|\]$/gi, '').trim();
      const note = detail.trim();
      const resolved = resolveExerciseFromCatalogue(idOrName);
      if (resolved && !seenExIds.has(resolved.id)) {
        seenExIds.add(resolved.id);
        exercises.push({
          id: resolved.id,
          name: exerciseNameFor(resolved) || resolved.n,
          note: note || null,
          ex: resolved
        });
      }
    }
  }

  // 2. Also check for inline tags like [ex:0025] or [exercise:0025]
  const inlineRegex = /\[(?:ex|exercise):\s*([a-zA-Z0-9_-]+)(?:\s*\|\s*([^\]]+))?\]/gi;
  let inlineMatch;
  while ((inlineMatch = inlineRegex.exec(replyText)) !== null) {
    const id = inlineMatch[1];
    const note = inlineMatch[2] || '';
    const resolved = resolveExerciseFromCatalogue(id);
    if (resolved && !seenExIds.has(resolved.id)) {
      seenExIds.add(resolved.id);
      exercises.push({
        id: resolved.id,
        name: exerciseNameFor(resolved) || resolved.n,
        note: note || null,
        ex: resolved
      });
    }
  }
  replyText = replyText.replace(inlineRegex, '$1');

  // 3. Match [SUGGESTIONS] block
  const match = replyText.match(/(?:---\s*)?(?:\[SUGGESTIONS\]|SUGGESTIONS:|پیشنهادهای بعدی:|شورت‌کات‌ها:|پیشنهادات:)\s*([\s\S]*?)$/i);
  if (match) {
    const block = match[1];
    replyText = replyText.replace(match[0], '').trim();
    const lines = block
      .split('\n')
      .map(l => l.replace(/^(?:[-*•]\s+|[\d۰-۹٠-٩]+[.)]\s+)/, '').trim())
      .filter(l => l.length > 0 && !l.startsWith('[') && !l.startsWith('{'));
    if (lines.length > 0) suggestions = lines.slice(0, 3);
  }

  if (suggestions.length < 3) {
    suggestions = ['برنامه تمرینی امروز', 'تعویض هوشمند حرکت', 'تحلیل ریکاوری و خواب'];
  }

  return {
    reply: replyText.trim(),
    suggestions: suggestions.slice(0, 3),
    exercises: exercises.slice(0, 4)
  };
}

export async function readAssistantError(response) {
  let data;
  try { data = await response.json(); } catch {}
  return Object.assign(new Error(data?.error || `Assistant HTTP ${response.status}`), {
    status: response.status,
    code: data?.code,
    betaRestricted: !!data?.betaRestricted,
  });
}

export function resolveServerExercises(exercises) {
  return (exercises || []).flatMap(exercise => {
    const resolved = resolveExerciseFromCatalogue(exercise.id || exercise.name);
    return resolved ? [{
      id: resolved.id,
      name: exerciseNameFor(resolved) || resolved.n,
      note: exercise.note || null,
      ex: resolved,
    }] : [];
  });
}
