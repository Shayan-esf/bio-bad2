/* AI Assistant Tool & Function Calling Harness.
 * Provides structured schemas and deterministic local tool execution for
 * catalogue movement lookups, smart biomechanical substitutions, and 1RM overload math.
 */

import { LIBRARY, LIB_BY_ID, libraryHas, libraryName } from '../exercises/library.js';
import { searchExercises, getSmartSubstitutions } from './rag/knowledge-retriever.js';
import { resolveToCatalogueId, checkInjuryContraindication } from './rag/guardrails.js';
import { extractFullUserRagProfile } from './rag/user-data-reader.js';
import { generateStructuredReport } from './reports/report-engine.js';

/**
 * Standard OpenAI / Gemini function-calling JSON schemas
 */
export const ASSISTANT_TOOL_SCHEMAS = [
  {
    name: 'lookup_catalogue_exercise',
    description: 'جستجوی حرکات در کاتالوگ رسمی ۱۳۲۴ حرکت بر اساس نام (فارسی یا انگلیسی)، عضله یا تجهیزات و دریافت شناسه ۴ رقمی دقیق.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'نام یا کلیدواژه حرکت به فارسی یا انگلیسی' },
        bodyPart: { type: 'string', description: 'عضله هدف مانند chest, back, upper legs, shoulders, upper arms' },
        equipment: { type: 'string', description: 'تجهیزات مانند barbell, dumbbell, cable, machine, body weight' },
        limit: { type: 'number', description: 'تعداد نتایج (پیش‌فرض ۵)' }
      },
      required: ['query']
    }
  },
  {
    name: 'find_smart_substitution',
    description: 'یافتن جایگزین هوشمند و بیومکانیک برای یک حرکت در صورت آسیب مفصل، اشغال بودن دستگاه یا کمبود تجهیزات.',
    parameters: {
      type: 'object',
      properties: {
        exerciseId: { type: 'string', description: 'شناسه ۴ رقمی حرکت مبدا' },
        reason: { type: 'string', enum: ['joint_pain', 'equipment_unavailable', 'variation'], description: 'دلیل تعویض حرکت' },
        injury: { type: 'string', description: 'نوع آسیب در صورت وجود (knee, lower_back, shoulder, wrist)' }
      },
      required: ['exerciseId']
    }
  },
  {
    name: 'calculate_1rm_and_overload',
    description: 'محاسبه تخمینی یک تکرار بیشینه (1RM) بر اساس فرمول Epley و تعیین وزنه‌های پیشرفت دوگانه (+۲.۵٪) و دامنه‌های تکرار.',
    parameters: {
      type: 'object',
      properties: {
        weight: { type: 'number', description: 'وزنه جابجا شده به کیلوگرم' },
        reps: { type: 'number', description: 'تعداد تکرار اجرا شده با فرم صحیح' },
        targetRir: { type: 'number', description: 'تکرارهای ذخیره هدف (پیش‌فرض ۱ تا ۲)' }
      },
      required: ['weight', 'reps']
    }
  },
  {
    name: 'get_biometric_recovery_status',
    description: 'دریافت وضعیت آمادگی بیومتریک کاربر (باتری ریکاوری، خواب عمیق، بدهی خواب و پنجره منع کافئین).',
    parameters: {
      type: 'object',
      properties: {
        uid: { type: 'string', description: 'شناسه اختیاری کاربر' }
      }
    }
  },
  {
    name: 'generate_structured_report',
    description: 'تولید گزارش ساختاریافته و مستند (بدون عددسازی) شامل KPI، مقایسه، شکاف داده و مراحل اقدام بعدی بر اساس داده‌های واقعی کاربر.',
    parameters: {
      type: 'object',
      properties: {
        reportType: {
          type: 'string',
          enum: ['weekly-training', 'energy-nutrition', 'sleep-recovery', 'progress-summary', 'today-brief'],
          description: 'نوع گزارش درخواستی'
        },
        periodDays: {
          type: 'number',
          description: 'بازه زمانی گزارش به روز (پیش‌فرض ۷)'
        }
      }
    }
  }
];

const TOOL_CACHE_TTL_MS = 5 * 60 * 1000;
const TOOL_CACHE_MAX = 200;
const CACHEABLE_TOOLS = new Set(['lookup_catalogue_exercise', 'find_smart_substitution', 'calculate_1rm_and_overload']);
const toolResultCache = new Map();

function getCachedToolResult(name, args) {
  if (!CACHEABLE_TOOLS.has(name)) return null;
  const key = `${name}:${JSON.stringify(args || {})}`;
  const entry = toolResultCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    toolResultCache.delete(key);
    return null;
  }
  return entry.value;
}

function setCachedToolResult(name, args, value) {
  if (!CACHEABLE_TOOLS.has(name)) return;
  if (toolResultCache.size >= TOOL_CACHE_MAX) {
    const firstKey = toolResultCache.keys().next().value;
    if (firstKey) toolResultCache.delete(firstKey);
  }
  const key = `${name}:${JSON.stringify(args || {})}`;
  toolResultCache.set(key, { value, expiresAt: Date.now() + TOOL_CACHE_TTL_MS });
}

/**
 * Deterministically executes a tool call and returns structured JSON result.
 */
export async function executeTool(name, args = {}, context = {}) {
  const cached = getCachedToolResult(name, args);
  if (cached) return cached;

  const { uid, clientContext, readHealthStore } = context;

  let result;
  switch (name) {
    case 'lookup_catalogue_exercise': {
      const q = String(args.query || '').trim();
      const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);
      const results = searchExercises(q, {
        limit,
        bodyPart: args.bodyPart,
        equipment: args.equipment
      });

      result = {
        query: q,
        count: results.length,
        exercises: results.map(r => ({
          id: r.id,
          name: r.name,
          bodyPart: r.bodyPart,
          equipment: r.equipment
        }))
      };
      setCachedToolResult(name, args, result);
      return result;
    }

    case 'find_smart_substitution': {
      const resolved = resolveToCatalogueId(String(args.exerciseId || ''));
      if (!resolved.valid) return { originalExercise: null, substitutions: [] };
      const id = resolved.id;
      const injury = args.injury || null;

      // Check biomechanical injury contraindications
      let injurySub = null;
      if (injury) {
        const contra = checkInjuryContraindication(id, [injury]);
        if (!contra.safe) {
          injurySub = {
            id: contra.substituteId,
            name: contra.substituteName,
            reason: `${contra.reason} [تطبیق بیومکانیک برای ${contra.injury}]`
          };
        }
      }

      // Check smart swap map
      const swaps = getSmartSubstitutions(resolved.name || id);
      const list = injurySub ? [injurySub] : [];
      for (const s of swaps) {
        if (!list.some(x => x.id === s.id)) {
          list.push({
            id: s.id,
            name: s.name,
            reason: s.rationale
          });
        }
      }

      if (list.length === 0) {
        // Fallback: find another exercise in same body part
        const exMeta = LIB_BY_ID.get(id);
        if (exMeta?.bp) {
          const sameBp = LIBRARY.filter(e => e.bp === exMeta.bp && e.id !== id).slice(0, 3);
          for (const s of sameBp) {
            list.push({
              id: s.id,
              name: s.n,
              reason: `جایگزین در گروه عضلانی یکسان (${exMeta.bp})`
            });
          }
        }
      }

      result = {
        originalExercise: { id, name: libraryName(id) || resolved.name },
        substitutions: list.slice(0, 4)
      };
      setCachedToolResult(name, args, result);
      return result;
    }

    case 'calculate_1rm_and_overload': {
      const w = Math.max(Number(args.weight) || 0, 1);
      const r = Math.max(Number(args.reps) || 1, 1);
      const targetRir = Number(args.targetRir) || 2;

      // Epley Formula: 1RM = weight * (1 + reps / 30)
      const oneRm = Math.round(w * (1 + r / 30) * 10) / 10;

      // Target working weight for 8-10 reps at target RIR
      // If target 8 reps with RIR 2, total effort corresponds to ~10 reps to failure
      const targetWeightFor8Reps = Math.round(oneRm / (1 + (8 + targetRir) / 30) * 2) / 2;
      const progressiveOverloadNextStep = Math.round((w * 1.025) * 2) / 2;

      result = {
        inputWeightKg: w,
        inputReps: r,
        estimated1RmKg: oneRm,
        nextProgressionStepKg: progressiveOverloadNextStep,
        suggestedRepRanges: {
          strength_5reps: Math.round(oneRm * 0.87 * 2) / 2,
          hypertrophy_8reps: targetWeightFor8Reps,
          hypertrophy_12reps: Math.round(oneRm * 0.70 * 2) / 2
        },
        rule: 'قاعده پیشرفت دوگانه: ابتدا رسیدن به سقف تکرار در تمامی ست‌ها، سپس افزایش ۲.۵٪ وزنه.'
      };
      setCachedToolResult(name, args, result);
      return result;
    }

    case 'get_biometric_recovery_status': {
      const profile = extractFullUserRagProfile(uid, clientContext, { readHealthStore });
      const raw = profile.raw || {};

      return {
        battery: raw.battery ?? raw.readinessScore ?? null,
        sleepHours: raw.sleepHours ?? null,
        sleepDebtMinutes: raw.sleepDebtMinutes ?? null,
        caffeineMg: raw.caffeineMg ?? null,
        restingHr: raw.restingHr ?? null,
        injuries: raw.injuries || [],
        summary: profile.textChunk.slice(0, 400)
      };
    }

    case 'generate_structured_report': {
      return generateStructuredReport({
        uid,
        clientContext,
        reportType: args.reportType || null,
        periodDays: args.periodDays || null
      });
    }

    default:
      return { error: `ابزار ناشناخته: ${name}` };
  }
}
