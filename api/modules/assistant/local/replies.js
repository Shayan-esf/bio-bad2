/* The local answer to a question — no provider, no network.
 *
 * The four family files hold the deterministic rules, one family per kind of question, and the
 * first block whose keywords match owns the turn. The order below IS that order: training, then
 * recovery, then a named muscle group or a broad status, then what goes in — and last the greeting
 * and the honest "no live answer" reply. A rule cannot move between the families without an
 * explicit decision about which question it answers first.
 */
import { trainingIntents } from './training-intents.js';
import { recoveryIntents } from './recovery-intents.js';
import { bodyIntents } from './body-intents.js';
import { nutritionIntents } from './nutrition-intents.js';
import { searchSportsScienceKB } from '../rag/sports-science-kb.js';

/**
 * Intelligent Local Sports & Biometric Reasoning Engine
 * Delivers clinical, nuanced, and data-driven responses tailored to the app's features.
 */
export function generateLocalAssistantResponse(message, context = {}) {
  const query = (message || '').trim().toLowerCase();

  // Extract biometric context values without hardcoded fake data
  const b = {
    battery: context.battery ?? context.readinessScore ?? null,
    sleepHours: context.sleepHours ?? null,
    sleepDebt: context.sleepDebtMinutes ?? null,
    caffeineMg: context.caffeineMg ?? null,
    hr: context.restingHr ?? null,
    hrv: context.hrv ?? null
  };

  // The first family with a block that matches the question owns the turn, in this order.
  for (const family of [trainingIntents, recoveryIntents, bodyIntents, nutritionIntents]) {
    const answer = family(query, b, context);
    if (answer) return answer;
  }

  // 7. General / Friendly Greeting or Honest Network Notice
  const isGreeting = !query || ['سلام', 'درود', 'صبح بخیر', 'عصر بخیر', 'شب بخیر', 'hi', 'hello'].some(g => query === g || query.startsWith(g));
  if (isGreeting) {
    return {
      reply: `سلام! مربی هوشمند تمرین آماده است. سوال درباره برنامه، تعویض حرکات، ریکاوری یا خواب بپرسید:`,
      metrics: [],
      suggestions: [
        'برنامه تمرینی امروز من',
        'تعویض هوشمند پرس سینه',
        'تحلیل ریکاوری و خواب'
      ],
      action: null
    };
  }

  // 6. Instant zero-token evidence-based answer from the Sports Science KB
  const kbMatches = searchSportsScienceKB(message, { limit: 2 });
  if (kbMatches.length > 0 && kbMatches[0].score >= 3) {
    const primary = kbMatches[0];
    const replyLines = kbMatches.map(e => (
      `• **${e.titleFa}** *(شواهد: ${e.evidenceLevel === 'strong' ? 'قوی' : 'متوسط'})*\n` +
      `${e.summaryFa}\n` +
      `_منبع: ${e.citation}_`
    ));
    return {
      reply: replyLines.join('\n\n'),
      source: 'sports-science-kb',
      citations: kbMatches.map(e => ({ id: e.id, titleFa: e.titleFa, citation: e.citation, evidenceLevel: e.evidenceLevel })),
      metrics: [{ label: 'سطح شواهد', value: primary.evidenceLevel === 'strong' ? 'قوی' : 'متوسط' }],
      suggestions: [
        'حجم هفتگی مناسب هایپرتروفی',
        'دوز و زمان مصرف کراتین',
        'زمان مصرف کافئین قبل از تمرین',
      ],
      action: { label: 'مشاهده مقالات علمی', route: '/articles' },
    };
  }

  // If query does not match any deterministic rule
  return {
    isUnhandled: true,
    reply: `• **وضعیت اتصال:** در حال حاضر اتصال به سرورهای هوش مصنوعی ابری برقرار نیست و پاسخ زنده دریافت نشد.\n` +
      `• **توصیه:** پرسش شما نیازمند تحلیل مدل آنلاین است. لطفاً برای پاسخ کامل، دقایقی بعد مجدداً تلاش فرمایید.`,
    metrics: [{ label: 'وضعیت مدل', value: 'آفلاین' }],
    suggestions: [
      'برنامه تمرینی امروز من',
      'تعویض هوشمند پرس سینه',
      'فرق پروتئین کازئین و وی'
    ],
    action: { label: 'مشاهده برنامه تمرین', route: '/plan' }
  };
}
