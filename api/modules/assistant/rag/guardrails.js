/* Biomechanical Safety Guardrails and Strict Catalogue ID Enforcer for AI Assistant.
 * Guarantees 100% adherence to official 4-digit catalogue IDs (from the 1,324 movements)
 * and intercepts contraindications against user joint injury profiles.
 */

import { LIBRARY, LIB_BY_ID, libraryHas, libraryName } from '../../coach/core/library.js';

// Common Persian & English movement keywords mapped to official 4-digit IDs
export const EXERCISE_KEYWORD_MAP = [
  // Chest / سینه
  { keywords: ['پرس سینه هالتر', 'پرس سینه با هالتر', 'پرس سینه', 'bench press', 'barbell bench press'], id: '0025' },
  { keywords: ['بالاسینه دمبل', 'پرس بالاسینه با دمبل', 'پرس بالاسینه دمبل', 'پرس بالاسینه', 'incline dumbbell bench press', 'incline bench press', 'incline dumbbell press'], id: '0314' },
  { keywords: ['دیپ', 'پارالل', 'dips', 'chest dip'], id: '0251' },
  { keywords: ['شنا سوئدی', 'شنا', 'push-up', 'pushup'], id: '0662' },
  { keywords: ['فلای سینه', 'قفسه سینه', 'pec deck', 'chest fly', 'dumbbell fly'], id: '0308' },
  { keywords: ['پرس سینه دمبل', 'دمبل سینه', 'dumbbell bench press'], id: '0289' },

  // Back / زیربغل و پشت
  { keywords: ['بارفیکس', 'بارفیکس مچ‌برعکس', 'بارفیکس دست موازی', 'pull-up', 'pull up', 'chin-up'], id: '0652' },
  { keywords: ['لت سیم‌کش', 'لت سیمکش', 'لت دست باز', 'زیربغل سیم‌کش', 'زیربغل سیمکش', 'لت', 'lat pulldown', 'pulldown'], id: '0446' },
  { keywords: ['زیربغل دمبل تک‌خم', 'زیربغل دمبل تک خم', 'زیربغل دمبل', 'single-arm dumbbell row', 'dumbbell row'], id: '0293' },
  { keywords: ['زیربغل هالتر خم', 'هالتر خم', 'barbell bent over row', 'bent over row'], id: '0027' },
  { keywords: ['زیربغل قایقی', 'قایقی سیم‌کش', 'قایقی', 'seated cable row', 'cable row'], id: '0198' },
  { keywords: ['ددلیفت هالتر', 'ددلیفت با هالتر', 'ددلیفت', 'deadlift', 'barbell deadlift'], id: '0032' },
  { keywords: ['ددلیفت رومانیایی', 'رومانیایی دمبل', 'رومانیایی', 'rdl', 'romanian deadlift'], id: '0380' },

  // Legs / پا و پایین‌تنه
  { keywords: ['اسکوات هالتر', 'اسکوات با هالتر', 'اسکوات کامل', 'اسکوات', 'اسکات هالتر', 'اسکات', 'squat', 'barbell squat', 'barbell full squat'], id: '0043' },
  { keywords: ['هاک اسکوات', 'هاک اسکات', 'hack squat'], id: '0444' },
  { keywords: ['پرس پا ۴۵ درجه', 'پرس پا', 'پرس‌پا', 'leg press'], id: '0736' },
  { keywords: ['اسپلیت اسکوات بلغاری', 'اسپلیت اسکوات', 'اسکوات بلغاری', 'بلغاری', 'bulgarian split squat'], id: '0810' },
  { keywords: ['جلو پا دستگاه', 'جلو پا', 'جلوپا', 'leg extension'], id: '0584' },
  { keywords: ['پشت پا دستگاه', 'پشت پا خوابیده', 'پشت پا', 'leg curl'], id: '0585' },
  { keywords: ['هیپ تراست', 'هیپ‌تراست', 'hip thrust'], id: '0047' },
  { keywords: ['ساق پا ایستاده', 'ساق پا', 'ساق', 'calf raise'], id: '0725' },

  // Shoulders / سرشانه
  { keywords: ['پرس سرشانه هالتر', 'پرس سرشانه', 'overhead press', 'military press'], id: '0086' },
  { keywords: ['پرس سرشانه دمبل', 'سرشانه دمبل', 'dumbbell shoulder press'], id: '0405' },
  { keywords: ['نشر جانب', 'نشر از جانب', 'lateral raise'], id: '0334' },
  { keywords: ['فیس پول', 'نشر خم', 'face pull'], id: '0861' },

  // Arms / بازو
  { keywords: ['جلو بازو هالتر', 'جلوبازو هالتر', 'جلو بازو', 'جلوبازو', 'barbell curl'], id: '0048' },
  { keywords: ['جلو بازو دمبل', 'جلوبازو دمبل', 'dumbbell curl'], id: '0294' },
  { keywords: ['پشت بازو سیم‌کش', 'پشت بازو سیمکش', 'پشت بازو طناب', 'پشت بازو', 'triceps pushdown'], id: '0201' },
  { keywords: ['پشت بازو هالتر', 'پشت بازو فرانسوی', 'skull crusher', 'french press'], id: '0055' }
];

// Injury contraindication mapping: high-risk movements & biomechanically safe catalogue substitutes
export const CONTRAINDICATION_RULES = {
  lower_back: {
    label: 'کمر و ستون فقرات',
    // Heavy axial spinal loading or severe lumbar flexion
    restrictedIds: ['0032', '0043', '0027'], // Deadlift, Full Squat, Bent-over Row
    substitutes: {
      '0032': { id: '0380', reason: 'ددلیفت رومانیایی دمبل (کاهش بار محوری ستون فقرات)' },
      '0043': { id: '0444', reason: 'هاک اسکوات با تکیه‌گاه کمر (حذف فشار محوری بر مهره‌ها)' },
      '0027': { id: '0198', reason: 'زیربغل قایقی با سینه مهارشده (ایمن برای دیسک کمری)' }
    },
    defaultSubstitute: { id: '0736', reason: 'پرس پا ۴۵ درجه (کاهش بار ستون فقرات)' }
  },
  knee: {
    label: 'مفصل زانو',
    // High patellofemoral shear force in extreme lockout or high-impact jumping
    restrictedIds: ['0584'], // Leg Extension heavy lockout
    substitutes: {
      '0584': { id: '0810', reason: 'اسپلیت اسکوات بلغاری با زاویه عمود ساق (کاهش تنش کشکک زانو)' }
    },
    defaultSubstitute: { id: '0736', reason: 'پرس پا با دامنه زاویه ۹۰ درجه زانو' }
  },
  shoulder: {
    label: 'شانه و روتاتور کاف',
    // Extreme shoulder extension / internal impingement
    restrictedIds: ['0086'], // Behind-the-neck or heavy straight barbell OHP
    substitutes: {
      '0086': { id: '0405', reason: 'پرس سرشانه دمبل در صفحه اسکپولار (زاویه ۳۰ درجه رو به جلو)' }
    },
    defaultSubstitute: { id: '0314', reason: 'پرس بالاسینه دمبل با گریپ خنثی' }
  },
  wrist: {
    label: 'مچ دست و آرنج',
    restrictedIds: ['0048'], // Rigid straight barbell curl
    substitutes: {
      '0048': { id: '0294', reason: 'جلو بازو دمبل چرخان یا با میله EZ (کاهش گشتاور پیچشی مچ)' }
    },
    defaultSubstitute: { id: '0294', reason: 'جلو بازو دمبل چکشی' }
  }
};

/**
 * Normalizes any exercise ID or raw name to a strictly verified 4-digit catalogue ID.
 * Returns { id, name, valid: boolean, original: string }
 */
export function resolveToCatalogueId(input) {
  if (!input || typeof input !== 'string') {
    return { id: '0025', name: libraryName('0025'), valid: false, original: String(input || '') };
  }

  const clean = input.trim();

  // 1. Check if exact 4-digit ID or 4-digit substring
  if (/^[0-9]{4}$/.test(clean) && libraryHas(clean)) {
    return { id: clean, name: libraryName(clean), valid: true, original: clean };
  }

  const fourDigitMatch = clean.match(/\b([0-9]{4})\b/);
  if (fourDigitMatch && libraryHas(fourDigitMatch[1])) {
    const id = fourDigitMatch[1];
    return { id, name: libraryName(id), valid: true, original: clean };
  }

  // 2. Keyword mapping check (Persian & English phrases)
  const lower = clean.toLowerCase();
  for (const item of EXERCISE_KEYWORD_MAP) {
    for (const kw of item.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        if (libraryHas(item.id)) {
          return { id: item.id, name: libraryName(item.id), valid: true, original: clean };
        }
      }
    }
  }

  // 3. Search LIBRARY English name by word overlap / substring
  let bestMatch = null;
  let highestScore = 0;

  for (const ex of LIBRARY) {
    const exNameLower = ex.n.toLowerCase();
    if (exNameLower === lower) {
      return { id: ex.id, name: ex.n, valid: true, original: clean };
    }
    if (lower.includes(exNameLower) || exNameLower.includes(lower)) {
      const score = exNameLower.length;
      if (score > highestScore) {
        highestScore = score;
        bestMatch = ex;
      }
    }
  }

  if (bestMatch) {
    return { id: bestMatch.id, name: bestMatch.n, valid: true, original: clean };
  }

  // Fallback default (valid catalogue exercise)
  return { id: '0025', name: libraryName('0025'), valid: false, original: clean };
}

/**
 * Checks an exercise ID against an athlete's injury profile.
 * If contraindicated, provides a safe catalogue replacement and rationale.
 */
export function checkInjuryContraindication(exerciseId, injuries = []) {
  const activeInjuries = (injuries || []).filter(i => i && i !== 'none');
  if (activeInjuries.length === 0) {
    return { safe: true, id: exerciseId };
  }

  for (const injKey of activeInjuries) {
    const rule = CONTRAINDICATION_RULES[injKey];
    if (!rule) continue;

    if (rule.restrictedIds.includes(exerciseId)) {
      const sub = rule.substitutes[exerciseId] || rule.defaultSubstitute;
      return {
        safe: false,
        originalId: exerciseId,
        substituteId: sub.id,
        substituteName: libraryName(sub.id),
        injury: rule.label,
        reason: sub.reason
      };
    }
  }

  return { safe: true, id: exerciseId };
}

/**
 * Applies strict output guardrails to AI response:
 * 1. Ensures all recommended exercises have valid 4-digit catalogue IDs.
 * 2. Swaps any contraindicated movements with safe alternatives.
 * 3. Formats [EXERCISES] and [SUGGESTIONS] to exact structured specifications.
 */
export function applyOutputGuardrails({ rawReply, parsedExercises = [], parsedSuggestions = [], userProfile = {} }) {
  const injuries = userProfile?.injuries || [];
  const processedExercises = [];
  const seenIds = new Set();
  const guardrailAlerts = [];

  // 1. Process and ground all parsed exercises
  for (const item of parsedExercises) {
    const resolved = resolveToCatalogueId(item.id || item.name);
    let targetId = resolved.id;
    let note = item.note || '';

    // Check injury contraindication
    const contra = checkInjuryContraindication(targetId, injuries);
    if (!contra.safe) {
      targetId = contra.substituteId;
      note = `${contra.reason} [جایگزین ایمن به علت ${contra.injury}]`;
      guardrailAlerts.push(`حرکت ${resolved.id} (${resolved.name}) به دلیل ریسک برای ${contra.injury} به حرکت ایمن کاتالوگ ${targetId} تعویض شد.`);
    }

    if (!seenIds.has(targetId)) {
      seenIds.add(targetId);
      const exMeta = LIB_BY_ID.get(targetId);
      processedExercises.push({
        id: targetId,
        name: exMeta?.n || resolved.name,
        note: note || null,
        bodyPart: exMeta?.bp || null,
        equipment: exMeta?.eq || null
      });
    }

    if (processedExercises.length >= 4) break;
  }

  // 2. If no exercises parsed from block, scan raw text for keywords
  let replyText = String(rawReply || '').trim();
  if (processedExercises.length === 0) {
    const lower = replyText.toLowerCase();
    for (const item of EXERCISE_KEYWORD_MAP) {
      for (const kw of item.keywords) {
        if (lower.includes(kw.toLowerCase())) {
          let targetId = item.id;
          let note = 'پیشنهاد متناسب با موضوع گفتگو';

          const contra = checkInjuryContraindication(targetId, injuries);
          if (!contra.safe) {
            targetId = contra.substituteId;
            note = `${contra.reason} [جایگزین ایمن]`;
          }

          if (!seenIds.has(targetId)) {
            seenIds.add(targetId);
            const exMeta = LIB_BY_ID.get(targetId);
            processedExercises.push({
              id: targetId,
              name: exMeta?.n || libraryName(targetId),
              note,
              bodyPart: exMeta?.bp || null,
              equipment: exMeta?.eq || null
            });
          }
          break;
        }
      }
      if (processedExercises.length >= 3) break;
    }
  }

  // 3. Clean up [EXERCISES] and [SUGGESTIONS] blocks from visible reply text
  replyText = replyText
    .replace(/(?:---\s*)?\[EXERCISES\][\s\S]*?(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/gi, '')
    .replace(/(?:---\s*)?(?:\[SUGGESTIONS\]|SUGGESTIONS:|پیشنهادهای بعدی:|شورت‌کات‌ها:|پیشنهادات:)[\s\S]*?$/gi, '')
    .trim();

  // 4. Ensure exactly 3 actionable follow-up suggestions
  const cleanSuggestions = (parsedSuggestions || [])
    .map(s => String(s).replace(/^[-*•\d.)\]\s]+/, '').trim())
    .filter(s => s.length > 0 && s.length < 50 && !s.startsWith('['));

  const defaultFallbacks = ['برنامه تمرینی امروز من', 'تعویض هوشمند حرکت', 'تحلیل ریکاوری و خواب'];
  while (cleanSuggestions.length < 3) {
    const nextFallback = defaultFallbacks[cleanSuggestions.length] || 'بانک حرکات اپلیکیشن';
    if (!cleanSuggestions.includes(nextFallback)) {
      cleanSuggestions.push(nextFallback);
    }
  }
  const finalSuggestions = cleanSuggestions.slice(0, 3);

  return {
    reply: replyText,
    exercises: processedExercises,
    suggestions: finalSuggestions,
    guardrailAlerts: guardrailAlerts.length > 0 ? guardrailAlerts : null
  };
}
