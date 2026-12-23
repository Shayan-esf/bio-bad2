/* Exercise and Movement Biomechanics Knowledge Retriever for AI Assistant RAG.
 * Indexes the 1,324+ catalogue exercises and provides fast semantic/keyword search
 * and biomechanical substitution mapping.
 */

import { LIBRARY, LIB_BY_ID } from '../../exercises/library.js';
import { SPORTS_SCIENCE_KB, searchSportsScienceKB, formatSportsScienceChunks } from './sports-science-kb.js';

export { SPORTS_SCIENCE_KB, searchSportsScienceKB, formatSportsScienceChunks };

// Persian to English muscle mapping
const MUSCLE_MAP = {
  'سینه': 'chest',
  'زیربغل': 'back',
  'پشت': 'back',
  'لت': 'back',
  'سرشانه': 'shoulders',
  'دلتوئید': 'shoulders',
  'شانه': 'shoulders',
  'پا': 'upper legs',
  'چهارسر': 'upper legs',
  'اسکات': 'upper legs',
  'اسکوات': 'upper legs',
  'همسترینگ': 'upper legs',
  'پشت پا': 'upper legs',
  'ساق': 'lower legs',
  'جلو بازو': 'upper arms',
  'پشت بازو': 'upper arms',
  'بازو': 'upper arms',
  'ساعد': 'lower arms',
  'شکم': 'waist',
  'فیله': 'waist',
  'میان‌تنه': 'waist',
  'هوازی': 'cardio'
};

// Common movement substitution knowledge base
const SMART_SWAP_MAP = {
  'bench_press': [
    { id: '0314', name: 'پرس بالاسینه با دمبل (Incline Dumbbell Press)', rationale: 'کاهش استرس روی کپسول قدامی شانه و افزایش دامنه حرکتی' },
    { id: '0251', name: 'دیپ با شیب رو به جلو (Forward Leaning Dips)', rationale: 'فعال‌سازی ماکزیمم بخش تحتانی و جناغی عضلات سینه' },
    { id: '0289', name: 'پرس سینه دمبل موازی (Neutral Grip DB Press)', rationale: 'ایمن‌ترین زاویه برای افراد با سابقه گیرافتادگی تاندون شانه' }
  ],
  'barbell_squat': [
    { id: '0743', name: 'اسکوات هاک با دستگاه (Hack Squat)', rationale: 'تمرین چهارسر ران با دستگاه دارای تکیه‌گاه' },
    { id: '2290', name: 'اسپلیت اسکوات بلغاری (Bulgarian Split Squat)', rationale: 'اصلاح عدم تقارن عضلانی و تحریک عمیق باسن و چهارسر' },
    { id: '0739', name: 'پرس پا ۴۵ درجه (Leg Press)', rationale: 'امکان اعمال اضافه‌بار مکانیکی سنگین بدون نیاز به ثبات‌دهنده‌های بالاتنه' }
  ],
  'deadlift': [
    { id: '1459', name: 'ددلیفت رومانیایی با دمبل (Dumbbell RDL)', rationale: 'کشش کنترل‌شده همسترینگ بدون ضربه محوری به مهره‌های کمر' },
    { id: '0811', name: 'ددلیفت با میله تراپ‌بار (Trap Bar Deadlift)', rationale: 'مرکز ثقل بهینه‌تر و توزیع فشار بین چهارسر و زنجیره پشتی' },
    { id: '1060', name: 'هیپ تراست با هالتر یا دستگاه (Hip Thrust)', rationale: 'ایزولاسیون حداکثری عضله سرینی (باسن) بدون خستگی سیستم عصبی' }
  ],
  'lat_pulldown': [
    { id: '0652', name: 'بارفیکس دست موازی / برعکس (Neutral / Underhand Pull-up)', rationale: 'فعال‌سازی حداکثری عضلات پشتی بزرگ و دوسربازویی' },
    { id: '0292', name: 'زیربغل دمبل تک‌خم (Single-Arm Dumbbell Row)', rationale: 'انقباض قله‌ای عمیق با امکان تنظیم مسیر کشش متناسب با فیبرهای عضله' },
    { id: '0861', name: 'زیربغل سیم‌کش قایقی (Seated Cable Row)', rationale: 'تنش پایدار در تمام طول دامنه حرکتی' }
  ]
};

/**
 * Searches the exercise catalogue by name, muscle, or equipment
 */
export function searchExercises(query, options = {}) {
  const q = String(query || '').trim().toLowerCase();
  const limit = options.limit || 8;
  const targetEquipment = options.equipment ? String(options.equipment).toLowerCase() : null;
  const explicitBp = options.bodyPart ? String(options.bodyPart).trim().toLowerCase() : null;

  // Resolve body part from explicit filter or Persian muscle query if present
  let targetBp = explicitBp || null;
  if (!targetBp) {
    for (const [fa, en] of Object.entries(MUSCLE_MAP)) {
      if (q.includes(fa)) {
        targetBp = en;
        break;
      }
    }
  }

  const results = [];

  for (const ex of LIBRARY) {
    let score = 0;
    const nameLower = (ex.n || '').toLowerCase();
    const bp = (ex.bp || '').toLowerCase();
    const eq = (ex.eq || '').toLowerCase();

    // Muscle match
    if (targetBp && bp.includes(targetBp)) {
      score += 3;
    } else if (explicitBp && !bp.includes(explicitBp)) {
      continue;
    }

    // Equipment match
    if (targetEquipment && eq.includes(targetEquipment)) {
      score += 2;
    }

    // Name keyword match
    if (q && nameLower.includes(q)) {
      score += 5;
    }

    if (score > 0) {
      results.push({
        id: ex.id,
        name: ex.n,
        bodyPart: ex.bp,
        equipment: ex.eq,
        score
      });
    }
  }

  // Sort by relevance score
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}

/**
 * Retrieves relevant exercise substitutions and biomechanics rationale
 */
export function getSmartSubstitutions(query) {
  const q = String(query || '').toLowerCase();

  if (q.includes('پرس') || q.includes('سینه') || q.includes('bench')) {
    return SMART_SWAP_MAP.bench_press;
  }
  if (q.includes('اسکوات') || q.includes('اسکات') || q.includes('squat') || q.includes('پا')) {
    return SMART_SWAP_MAP.barbell_squat;
  }
  if (q.includes('ددلیفت') || q.includes('deadlift') || q.includes('کمر')) {
    return SMART_SWAP_MAP.deadlift;
  }
  if (q.includes('لت') || q.includes('زیربغل') || q.includes('بارفیکس') || q.includes('pulldown') || q.includes('row')) {
    return SMART_SWAP_MAP.lat_pulldown;
  }

  return [];
}

/**
 * Retrieves concise, cited sports science reference blocks matching the query.
 */
export function getSportsScienceKnowledgeChunk(query, options = {}) {
  const matches = searchSportsScienceKB(query, { limit: options.limit ?? 3, category: options.category ?? null });
  return formatSportsScienceChunks(matches);
}
