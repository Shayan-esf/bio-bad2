/* Intent classification for AI Assistant context selection and staged routing.
 * Keeps pure, deterministic routing logic independent of HTTP and LLM calls.
 */

import { detectQueryTopic } from '../harness/pruner.js';

const REPORT_RE = /(?:گزارش|جمع ?بندی|آمار|خلاصه هفتگی|خلاصه ماهانه|عملکرد من|روند پیشرفت|مقایسه.*هفته|weekly summary|report|progress summary|trend)/i;
const SWAP_RE = /(?:جایگزین|تعویض|دستگاه پره|اشغاله|جای\s+\S+|alternative|swap|substitute)/i;
const RECOVERY_RE = /(?:خواب|ریکاوری|باتری|خستگی|بی ?حال|کم ?انرژی|کافئین|قهوه|استرس|کوفتگی|doms|hrv|sleep|recovery|tired|fatigue|caffeine|readiness)/i;
const NUTRITION_RE = /(?:کالری|پروتئین|تغذیه|رژیم|غذا|وعده|کربوهیدرات|چربی ?سوزی|تراز انرژی|آب|calorie|protein|nutrition|diet|meal|macro|hydration)/i;
const PROGRAM_RE = /(?:برنامه|روتین|تقسیم ?بندی|اسپلیت|حجم هفتگی|ست و تکرار|چند روز|program|routine|split|schedule)/i;
const WORKOUT_LOG_RE = /(?:دفعه قبل|جلسه قبل|آخرین تمرین|رکورد|1rm|یک تکرار بیشینه|پیشرفت دوگانه|last session|previous workout|record)/i;
const SCIENCE_RE = /(?:تفاوت|فرق|چیست|چیه|مکانیسم|علمی|بیومکانیک|آناتومی|کراتین|کازئین|وی|difference|what is|creatine|casein|whey|biomechanics)/i;

/**
 * Classifies a user query into an intent, optional report period, and context needs.
 * @param {string} message
 * @returns {{
 *   intent: 'report'|'swap'|'recovery'|'nutrition'|'program'|'workout_log'|'general_science'|'coaching',
 *   periodDays: number,
 *   topic: string|null,
 *   needs: {
 *     includeHealthJson: boolean,
 *     includeDailyLogsJson: boolean,
 *     includeExercises: boolean,
 *     includeSwaps: boolean,
 *     includeScience: boolean,
 *     tokenBudget: number
 *   }
 * }}
 */
export function classifyAssistantIntent(message) {
  const q = String(message || '').replace(/\u200C/g, ' ').replace(/\s+/g, ' ').trim();
  const topic = detectQueryTopic(q);

  let periodDays = 7;
  if (/(?:ماهانه|۳۰\s*روز|30\s*روز|این ماه|ماه قبل|monthly|30\s*days)/i.test(q)) periodDays = 30;
  else if (/(?:۱۴\s*روز|14\s*روز|دو هفته|two weeks)/i.test(q)) periodDays = 14;
  else if (/(?:امروز|today)/i.test(q) && !/(?:هفته|week)/i.test(q)) periodDays = 1;

  const isReport = REPORT_RE.test(q);
  const isSwap = SWAP_RE.test(q);
  const isRecovery = RECOVERY_RE.test(q);
  const isNutrition = NUTRITION_RE.test(q);
  const isProgram = PROGRAM_RE.test(q);
  const isWorkoutLog = WORKOUT_LOG_RE.test(q);
  const isScience = SCIENCE_RE.test(q);

  let intent = 'coaching';
  if (isReport) intent = 'report';
  else if (isSwap) intent = 'swap';
  else if (isRecovery) intent = 'recovery';
  else if (isNutrition) intent = 'nutrition';
  else if (isWorkoutLog) intent = 'workout_log';
  else if (isProgram) intent = 'program';
  else if (isScience && !topic) intent = 'general_science';

  const isFatigueDuringWorkout = isRecovery && Boolean(topic);

  return {
    intent,
    periodDays,
    topic,
    needs: {
      includeHealthJson: isReport || isRecovery || isFatigueDuringWorkout || intent === 'coaching',
      includeDailyLogsJson: isReport || isNutrition || isRecovery || isFatigueDuringWorkout,
      includeExercises: isSwap || isProgram || isWorkoutLog || (Boolean(topic) && !isReport),
      includeSwaps: isSwap,
      includeScience: isScience || intent === 'coaching' || isRecovery || isNutrition,
      tokenBudget: isReport || isProgram ? 3200 : isSwap || isScience ? 1800 : 2400
    }
  };
}
