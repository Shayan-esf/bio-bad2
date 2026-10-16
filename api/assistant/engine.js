/* AI Assistant Engine for Health, Biometrics, and Athletic Performance.
 * Supports external LLM providers (OpenAI, Anthropic, Gemini, OpenAI-compatible)
 * as well as an intelligent local biometric & sports physiology reasoning engine.
 */

import { fetch as undiciFetch } from 'undici';
import fs from 'node:fs';
import path from 'node:path';
import { buildRagPrompt } from './rag/orchestrator.js';
import { applyOutputGuardrails, resolveToCatalogueId } from './rag/guardrails.js';
import { assistantCircuitBreaker } from './circuit-breaker.js';
import { ASSISTANT_TOOL_SCHEMAS, executeTool } from './tools.js';
import { assistantCache } from './harness/cache.js';
import { checkSafetyAndDomain } from './harness/shield.js';
import { detectQueryTopic, pruneAugmentedContext } from './harness/pruner.js';
import { evaluateResponseQuality, buildReflexionPrompt } from './harness/reflexion.js';
import { assistantTelemetry } from './harness/telemetry.js';
import { assistantShadowRouter } from './harness/shadow.js';

const DATA = process.env.DATA_DIR || '/data';
const rawFetch = typeof globalThis.fetch === 'function' ? globalThis.fetch : undiciFetch;

async function fetchFn(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(new Error(`API request timed out after ${timeoutMs}ms`));
  }, timeoutMs);

  try {
    const res = await rawFetch(url, {
      ...options,
      signal: options.signal || controller.signal
    });
    return res;
  } finally {
    clearTimeout(timeoutId);
  }
}

const DEFAULT_THK_KEY = 'thk_live_u4y1yFRtDo5GPn9PBOVqvYs6809XNUqyMu33UHHxFi7ouB0csf7lZwqu6zE_1RgY';
const DEFAULT_THK_BASE = 'https://tokenharbor.ai/v1';

// Reset circuit breaker for TokenHarbor on start
assistantCircuitBreaker.reset('thk');

function loadEnvIfPresent() {
  try {
    const candidates = [
      path.resolve(process.cwd(), '.env'),
      path.resolve(process.cwd(), '..', '.env'),
      path.join(DATA, '.env')
    ];
    for (const envPath of candidates) {
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.slice(0, eqIdx).trim();
            const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
        break;
      }
    }
  } catch {}
}

export function resolveSmartModelForQuery(query = '', requestedModel = null, requestedProvider = null) {
  // If user explicitly locked a non-default specific model (and not gemini), honor manual choice
  if (requestedModel && requestedModel !== 'auto' && !requestedModel.startsWith('gemini') && !requestedModel.startsWith('gemma')) {
    return { modelId: requestedModel, provider: requestedProvider || 'thk' };
  }

  const q = (query || '').toLowerCase();

  // 1. Nutrition, Supplements, Biochemistry (Whey, Casein, Creatine, Vitamins, Calories, Metabolism)
  if (
    q.includes('کازئین') || q.includes('وی') || q.includes('whey') || q.includes('casein') ||
    q.includes('پروتئین') || q.includes('کراتین') || q.includes('مکمل') || q.includes('گلوتامین') ||
    q.includes('ویتامین') || q.includes('bcaa') || q.includes('رژیم') || q.includes('کالری') || q.includes('چربی‌سوزی')
  ) {
    return {
      modelId: 'deepseek-chat',
      provider: 'thk',
      routerReason: 'تغذیه و بیوشیمی ورزشی (تحلیل استدلالی DeepSeek V3)'
    };
  }

  // 2. Complex Periodization, CNS Fatigue, Deload & Neural Recovery
  if (
    q.includes('دیسلود') || q.includes('پریودایزیشن') || q.includes('سیستم عصبی') || q.includes('خستگی عصبی') ||
    q.includes('اورلود تصاعدی') || q.includes('استپ وزنه') || q.includes('حجم هفتگی')
  ) {
    return {
      modelId: 'deepseek-reasoner',
      provider: 'thk',
      routerReason: 'برنامه‌ریزی، دیسلود و مدیریت خستگی عصبی (استدلال تفکری DeepSeek R1)'
    };
  }

  // 3. Fast In-Gym Exercise Swaps and Biomechanical Form Checks
  if (
    q.includes('تعویض') || q.includes('جایگزین') || q.includes('اشغال') || q.includes('دستگاه') ||
    q.includes('زاویه شانه') || q.includes('فرم حرکت')
  ) {
    return {
      modelId: 'meta-llama/llama-3.1-8b-instruct',
      provider: 'thk',
      routerReason: 'تعویض سریع حرکت در باشگاه (مدل سریع لاما ۳.۱)'
    };
  }

  // Default optimal model (TokenHarbor DeepSeek-V3)
  return {
    modelId: 'deepseek-chat',
    provider: 'thk',
    routerReason: 'مدل متوازن پیش‌فرض (TokenHarbor DeepSeek V3)'
  };
}

export function getAssistantConfig(requestedModel = null, requestedProvider = null) {
  loadEnvIfPresent();

  // Route any legacy gemini/gemma request to TokenHarbor models
  let cleanModel = requestedModel;
  if (!cleanModel || cleanModel === 'auto' || cleanModel.startsWith('gemini') || cleanModel.startsWith('gemma')) {
    cleanModel = 'deepseek-chat';
  }

  // TokenHarbor is the primary and exclusive provider
  const apiKey = process.env.THK_API_KEY || DEFAULT_THK_KEY;
  const baseUrl = process.env.THK_BASE_URL || DEFAULT_THK_BASE;
  const model = cleanModel;

  return {
    provider: 'thk',
    apiKey,
    baseUrl,
    model,
    hasApiKey: !!apiKey
  };
}

const SYSTEM_PROMPT = `شما دستیار هوشمند و مربی تخصصی تمرین، فیزیولوژی ورزشی و بیومکانیک بدنسازی با نام «دستیار هوشمند تمرین» هستید.

قوانین الزامی پاسخ‌دهی (بسیار مهم):
۱. فوق‌العاده کوتاه، ساختاریافته و بدون حاشیه پاسخ دهید (حداکثر ۳ تا ۵ خط یا چند بولت‌پوینت فشرده). از مقدمه‌چینی، احوالپرسی و زیاده‌گویی اکیداً خودداری کنید. ورزشکار حین تمرین پاسخ سریع، مستقیم و عددی می‌خواهد.
۲. فرمت پاسخ: استفاده از بولت‌های خوانا با ذکر دقیق نام حرکت، تعداد ست × دامنه تکرار، درصد وزنه یا RIR (تکرارهای ذخیره)، و استراحت پیشنهادی.
۳. پیشنهاد حرکات و جایگزین‌ها (کارت تعاملی در اپلیکیشن):
هرگاه در پاسخ حرکتی را برای تمرین، جایگزین دستگاه، گرم‌کردن یا اصلاح برنامه پیشنهاد می‌دهید، قبل از [SUGGESTIONS]، بلوک [EXERCISES] را با شناسه کاتالوگ (ID) یا نام دقیق انگلیسی/فارسی حرکت به این ساختار الزامی درج کنید تا کارت تعاملی حرکت در چت ساخته شود و کاربر بتواند با لمس آن جزئیات کامل، فیلم و بیومکانیک حرکت را باز کند:
[EXERCISES]
- exercise_id_or_name: تعداد ست × تکرار | دلیل یا نکته کلیدی
[/EXERCISES]
مثال:
[EXERCISES]
- 0025: ۴ ست × ۸-۱۰ تکرار (RIR 1-2) | پرس سینه با هالتر
- 0314: ۳ ست × ۱۰-۱۲ تکرار | پرس بالاسینه دمبل
[/EXERCISES]
(از شناسه‌های ۴ رقمی کاتالوگ مانند 0025 یا 0314 یا نام‌های انگلیسی استاندارد استفاده کنید).
۴. در انتهای پیام، دقیقاً ۳ شورت‌کات / پیشنهاد پیگیری بسیار کوتاه (۲ تا ۴ کلمه‌ای) مرتبط با ادامه تمرین به این ساختار الزامی ارائه دهید:
[SUGGESTIONS]
- شورت‌کات اول
- شورت‌کات دوم
- شورت‌کات سوم

محتوای علمی:
- استفاده از اصطلاحات دقیق بدنسازی: RIR، پیشرفت دوگانه، ست‌های رمپ‌آپ صعودی، بیومکانیک مفصل و هایپرتروفی.
- اعداد و توصیه‌ها باید کاملاً واقع‌بینانه و ایمن برای مفاصل باشند.`;

/**
 * Extracts and separates exercises block and suggestions block from LLM output
 */
export function parseReplyAndSuggestions(rawReply, fallbackSuggestions = []) {
  if (!rawReply) {
    return {
      reply: '',
      suggestions: fallbackSuggestions.slice(0, 3),
      exercises: []
    };
  }

  let text = String(rawReply);
  let suggestions = [];
  const exercises = [];
  const seenExIds = new Set();

  // 1. Match [EXERCISES] ... [/EXERCISES] or [EXERCISES] ... [SUGGESTIONS]
  const exMatch = text.match(/(?:---\s*)?\[EXERCISES\]\s*([\s\S]*?)(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/i);
  if (exMatch) {
    const block = exMatch[1];
    text = text.replace(exMatch[0], '').trim();
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const cleaned = line.replace(/^[-*•\d.)\]\s]+/, '').trim();
      if (!cleaned) continue;
      const colonIdx = cleaned.indexOf(':');
      let idOrName = colonIdx > -1 ? cleaned.slice(0, colonIdx).trim() : cleaned;
      let note = colonIdx > -1 ? cleaned.slice(colonIdx + 1).trim() : '';

      idOrName = idOrName.replace(/^\[(?:id:\s*)?|\]$/gi, '').trim();
      if (idOrName && !seenExIds.has(idOrName.toLowerCase())) {
        seenExIds.add(idOrName.toLowerCase());
        exercises.push({
          id: idOrName,
          name: idOrName,
          note: note || null
        });
      }
    }
  }

  // 2. Also check for inline tags like [ex:0025] or [exercise:0025]
  const inlineRegex = /\[(?:ex|exercise):\s*([a-zA-Z0-9_-]+)(?:\s*\|\s*([^\]]+))?\]/gi;
  let inlineMatch;
  while ((inlineMatch = inlineRegex.exec(text)) !== null) {
    const id = inlineMatch[1];
    const note = inlineMatch[2] || '';
    if (id && !seenExIds.has(id.toLowerCase())) {
      seenExIds.add(id.toLowerCase());
      exercises.push({
        id,
        name: id,
        note: note || null
      });
    }
  }
  text = text.replace(inlineRegex, '$1');

  // 3. Match [SUGGESTIONS] or SUGGESTIONS: or پیشنهادها block
  const match = text.match(/(?:---\s*)?(?:\[SUGGESTIONS\]|SUGGESTIONS:|پیشنهادهای بعدی:|شورت‌کات‌ها:|پیشنهادات:)\s*([\s\S]*?)$/i);
  if (match) {
    const block = match[1];
    text = text.replace(match[0], '').trim();
    const lines = block
      .split('\n')
      .map(l => l.replace(/^[-*•\d.)\]\s]+/, '').trim())
      .filter(l => l.length > 0 && !l.startsWith('[') && !l.startsWith('{'));

    if (lines.length > 0) {
      suggestions = lines.slice(0, 3);
    }
  }

  // Ensure exactly 3 concise suggestions
  if (suggestions.length < 3) {
    const existing = new Set(suggestions);
    for (const f of fallbackSuggestions) {
      if (!existing.has(f)) {
        suggestions.push(f);
        if (suggestions.length === 3) break;
      }
    }
  }

  return {
    reply: text.trim(),
    suggestions: suggestions.slice(0, 3),
    exercises: exercises.slice(0, 4)
  };
}

export function stripMarkupForHistory(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/(?:---\s*)?\[EXERCISES\][\s\S]*?(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/gi, '')
    .replace(/(?:---\s*)?\[SUGGESTIONS\][\s\S]*$/gi, '')
    .trim();
}

/**
 * Call external LLM endpoint
 */
async function callExternalLlm({ config, message, history = [], context = {} }) {
  const { provider, apiKey, baseUrl, model } = config;
  let contextStr = '';
  if (context?.retrievedAppKnowledge) {
    contextStr = `\n\n${context.retrievedAppKnowledge}`;
  } else if (typeof context === 'string') {
    contextStr = `\n\n${context}`;
  } else if (context && Object.keys(context).length > 0) {
    contextStr = `\n\n[داده‌های جاری کاربر]:\n${JSON.stringify(context, null, 2)}`;
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + contextStr },
    ...history.slice(-6).map(h => ({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: h.role === 'user' ? (h.text || h.content || '') : stripMarkupForHistory(h.text || h.content || '')
    })),
    { role: 'user', content: message }
  ];

  // TokenHarbor AI / OpenAI-compatible Chat Completions
  const completionsUrl = baseUrl.endsWith('/v1')
    ? `${baseUrl}/chat/completions`
    : `${baseUrl}/v1/chat/completions`;

  const res = await fetchFn(completionsUrl, {
    method: 'POST',
    headers: {
      'authorization': `Bearer ${apiKey}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 1200
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LLM error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content || '';
  return { reply, provider: provider || 'openai' };
}

/**
 * Intelligent Local Sports & Biometric Reasoning Engine
 * Delivers clinical, nuanced, and data-driven responses tailored to the app's features.
 */
export function generateLocalAssistantResponse(message, context = {}) {
  const query = (message || '').trim().toLowerCase();

  // Extract biometric context values without hardcoded fake data
  const battery = context.battery ?? context.readinessScore ?? null;
  const sleepHours = context.sleepHours ?? null;
  const sleepDebt = context.sleepDebtMinutes ?? null;
  const caffeineMg = context.caffeineMg ?? null;
  const hr = context.restingHr ?? null;
  const hrv = context.hrv ?? null;

  // 1. Exercise Substitution / Smart Swap
  if (query.includes('تعویض') || query.includes('جایگزین') || query.includes('اشغال') || query.includes('دستگاه') || query.includes('swap')) {
    return {
      reply: `• **جایگزین پرس سینه:** دمبل بالاسینه (دامنه امن شانه) یا دیپ مایل به جلو.\n` +
        `• **جایگزین اسکوات:** هاک‌اسکوات یا پرس‌پا (تنش چهارسر بدون فشار محوری مهره‌ها).\n` +
        `• **جایگزین لت:** بارفیکس مچ‌برعکس یا زیربغل دمبل تک‌خم (انقباض قله‌ای لت).\n\n` +
        `برای مشاهده ویدیو، نحوه اجرا و عضلات درگیر، کارت هر حرکت را در زیر لمس کنید:`,
      exercises: [
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'جایگزین پرس سینه (کاهش استرس مفصل شانه)' },
        { id: '0444', name: 'Hack Squat', note: 'جایگزین اسکوات (ایزوله چهارسر بدون بار محوری ستون فقرات)' },
        { id: '0652', name: 'Pull-up', note: 'جایگزین لت (انقباض قله‌ای عضلات پشتی)' }
      ],
      metrics: [
        { label: 'الگوی حرکتی', value: 'تطبیق بیومکانیک' },
        { label: 'کاهش ریسک مفصل', value: 'بهینه‌سازی' }
      ],
      suggestions: [
        'جایگزین ددلیفت با دمبل',
        'حرکات بخش بالایی سینه',
        'بانک حرکات باشگاه'
      ],
      action: { label: 'بانک حرکات و عضلات', route: '/library' }
    };
  }

  // 1.2 Post-Workout Review & Session Breakdown
  if (query.includes('تحلیل تمرین') || query.includes('بررسی تمرین') || query.includes('جلسه امروز چطور') || query.includes('review')) {
    const rw = context.recentWorkouts?.[0];
    const topEx = (rw?.topExercises || []).slice(0, 3).map(e => `${e.name} (${e.sets} ست${e.bestWeight ? ` با ${e.bestWeight}kg` : ''})`).join('، ');
    return {
      reply: `• **حجم و تناژ:** جلسه «${rw?.name || 'تمرین بدنسازی'}» در تاریخ ${rw?.date || 'اخیر'} با موفقیت تکمیل شد.\n` +
        `• **سنگین‌ترین ست‌ها:** ${topEx || 'ست‌های کاری با اضافه بار مطلوب ثبت شدند.'}\n` +
        `• **توصیه ریکاوری:** مصرف ۳۰g پروتئین تا ۹۰ دقیقه پس از تمرین، حداقل ۷ ساعت خواب و هیدراتاسیون کامل.`,
      exercises: (rw?.topExercises || []).slice(0, 3).map(e => ({
        id: e.id || '0025',
        name: e.name || 'حرکت تمرینی',
        note: `${e.sets || 3} ست کاری ثبت‌شده`
      })),
      metrics: [
        { label: 'جلسه تمرین', value: rw?.name || 'تمرین بدنسازی' },
        { label: 'کیفیت بار کاری', value: 'بهینه' }
      ],
      suggestions: [
        'نیاز به دیسلود دارم؟',
        'پروتئین و مکمل امروز',
        'برنامه جلسه بعد'
      ],
      action: { label: 'مشاهده تاریخچه و سوابق تمرینات', route: '/history' }
    };
  }

  // 2. Progressive Overload & Weight Progression
  if (query.includes('اورلود') || query.includes('وزنه') || query.includes('اضافه‌بار') || query.includes('استپ') || query.includes('rir') || query.includes('rpe')) {
    return {
      reply: `• **قاعده پیشرفت دوگانه:** ابتدا در تمام ست‌ها به سقف تکرار برسید، سپس وزنه را ۲.۵٪ افزایش دهید.\n` +
        `• **مدیریت RIR:** حرکات چندمفصلی روی RIR 1-2 و حرکات ایزولیشن ست آخر RIR 0.\n` +
        `• **شاخص دیسلود:** در صورت افت رکورد در ۲ جلسه پیاپی، ۱ هفته حجم تمرین را ۴۰٪ کاهش دهید.\n\n` +
        `حرکات شاخص اجرای اضافه‌بار (لمس کارت برای مشاهده جزئیات):`,
      exercises: [
        { id: '0025', name: 'Barbell Bench Press', note: 'پیشرفت دوگانه در الگوی فشاری سینه' },
        { id: '0043', name: 'Barbell Full Squat', note: 'تثبیت تکنیک قبل از افزایش وزنه' },
        { id: '0032', name: 'Barbell Deadlift', note: 'مدیریت خستگی سیستم عصبی مرکزی' }
      ],
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی عصبی', value: `${battery}٪` }] : []),
        { label: 'شدت پیشنهادی', value: 'RPE 8 / RIR 1-2' },
        { label: 'افزایش بار', value: '+۲.۵٪' }
      ],
      suggestions: [
        'زمان نیاز به دیسلود',
        'افزایش رکورد پرس سینه',
        'نمودار پیشرفت وزنه‌ها'
      ],
      action: { label: 'مشاهده آمار و نمودار رکوردها', route: '/stats' }
    };
  }

  // 3. Warm-up & Muscle Activation
  if (query.includes('گرم') || query.includes('warm') || query.includes('موبیلیتی') || query.includes('آماده‌سازی')) {
    return {
      reply: `• **موبیلیتی پویا (۳ دقیقه):** چرخش شانه در صفحه اسکپولار، Cat-Cow و لانج پویا برای مچ پا.\n` +
        `• **ست‌های رمپ‌آپ:** میله خالی (۱۰ تکرار) ➔ ۵۰٪ وزنه کاری (۵ تکرار) ➔ ۸۰٪ (۲ تکرار سرعتی بدون خستگی).\n` +
        `• **بازیابی فسفاژن:** ۲ دقیقه استراحت کامل قبل از شروع اولین ست کاری سنگین.\n\n` +
        `حرکات پیشنهادی برای فعال‌سازی پیش از تمرین:`,
      exercises: [
        { id: '0662', name: 'Push-up', note: 'فعال‌سازی کمربند شانه‌ای و روتاتور کاف' },
        { id: '0043', name: 'Barbell Full Squat', note: 'آماده‌سازی مچ پا و مفصل لگن' },
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'ست رمپ‌آپ با دمبل سبک بدون لاکتیک' }
      ],
      metrics: [
        { label: 'مدت گرم‌کردن', value: '۵ تا ۷ دقیقه' },
        { label: 'ست‌های رمپ‌آپ', value: '۳ ست سبک' }
      ],
      suggestions: [
        'کشش پویا یا ایستا؟',
        'برنامه تمرینی امروز',
        'شروع ثبت تمرین'
      ],
      action: { label: 'ورود به محیط اجرای تمرین', route: '/workout' }
    };
  }

  // 4. Workout Splits & Program Design
  if (query.includes('اسپلیت') || query.includes('تقسیم') || query.includes('split') || query.includes('برنامه') || query.includes('ppl') || query.includes('فول بادی')) {
    return {
      reply: `• **اسپلیت PPL (هل/کشش/پا):** مناسب ۳ تا ۶ روز تمرین با ریکاوری عالی شانه و تفکیک الگوهای حرکتی.\n` +
        `• **بالاتنه/پایین‌تنه:** بهترین گزینه برای ۴ روز در هفته (تحریک هر عضله ۲ بار در هفته برای سنتز پروتئین).\n` +
        `• **حجم بهینه:** ۱۰ تا ۲۰ ست موثر هفتگی برای هر گروه عضلانی اصلی.\n\n` +
        `حرکات شاخص این اسپلیت‌ها (برای مشاهده ویدیو، نحوه اجرا و عضلات درگیر، روی کارت هر حرکت ضربه بزنید):`,
      exercises: [
        { id: '0025', name: 'Barbell Bench Press', note: 'شاخص روز هل (Push): سینه، سرشانه و پشت‌بازو' },
        { id: '0652', name: 'Pull-up', note: 'شاخص روز کشش (Pull): زیربغل، فیله و جلوبازو' },
        { id: '0043', name: 'Barbell Full Squat', note: 'شاخص روز پا (Legs): چهارسر ران، همسترینگ و باسن' },
        { id: '0314', name: 'Incline Dumbbell Bench Press', note: 'شاخص روز بالاتنه (Upper): زاویه بهینه بالاسینه' }
      ],
      metrics: [
        { label: 'تعداد روز', value: '۳ تا ۵ روز' },
        { label: 'حجم عضله', value: '۱۰-۲۰ ست/هفته' },
        { label: 'فرکانس', value: '۲ بار در هفته' }
      ],
      suggestions: [
        'اسپلیت PPL یا بالا/پایین؟',
        'حجم هفتگی هر عضله',
        'ساخت برنامه در پلن'
      ],
      action: { label: 'مشاهده و ساخت برنامه هفتگی', route: '/plan' }
    };
  }

  // 5. Sleep & Recovery Analysis
  if (query.includes('خواب') || query.includes('sleep') || query.includes('دیشب') || query.includes('استراحت')) {
    if (sleepHours === null) {
      return {
        reply: `• **وضعیت خواب:** هنوز داده‌ای برای خواب دیشب ثبت نکرده‌اید.\n` +
          `• **توصیه علمی:** ثبت منظم خواب به محاسبه دقیق باتری ریکاوری و بهینه‌سازی بار تمرینی کمک می‌کند.`,
        metrics: [
          { label: 'مدت خواب', value: 'ثبت نشده' }
        ],
        suggestions: [
          'ثبت خواب در صفحه خواب',
          'بهترین ساعت خواب برای هایپرتروفی',
          'برنامه تمرینی امروز'
        ],
        action: { label: 'ورود به صفحه خواب', route: '/sleep' }
      };
    }
    return {
      reply: `• **خواب دیشب:** ${sleepHours} ساعت (${sleepDebt && sleepDebt > 30 ? `حدود ${sleepDebt} دقیقه کسری` : 'مطلوب'}).\n` +
        `• **راهکار امشب:** قطع کافئین ۸ ساعت قبل خواب، تاریکی کامل و ۲۰ دقیقه خواب زودتر برای جبران بدهی خواب.`,
      metrics: [
        { label: 'مدت خواب', value: `${sleepHours}h`, status: sleepHours >= 7 ? 'optimal' : 'warning' },
        ...(sleepDebt ? [{ label: 'کسری خواب', value: `${sleepDebt}m`, status: sleepDebt > 40 ? 'warning' : 'optimal' }] : [])
      ],
      suggestions: [
        'جبران کسری خواب',
        'زمان قطع قهوه امروز',
        'تمرین سنگین با خواب کم؟'
      ],
      action: { label: 'مشاهده جزئیات خواب', route: '/sleep' }
    };
  }

  // 2. Readiness & CNS Battery
  if (query.includes('آمادگی') || query.includes('باتری') || query.includes('ریکاوری') || query.includes('readiness') || query.includes('انرژی') || query.includes('خستگی')) {
    if (battery === null) {
      return {
        reply: `• **باتری آمادگی:** هنوز شاخص آمادگی امروز محاسبه نشده است.\n` +
          `• **توصیه اجرایی:** با ثبت خواب دیشب یا ضربان استراحت در تب امروز، باتری ریکاوری فعال می‌شود.`,
        metrics: [
          { label: 'باتری آمادگی', value: 'محاسبه نشده' }
        ],
        suggestions: [
          'ثبت خواب دیشب',
          'تمرین امروز با حس خستگی',
          'بانک حرکات تمرین'
        ],
        action: { label: 'مشاهده باتری آمادگی و ریکاوری', route: '/readiness' }
      };
    }
    const isHigh = battery >= 75;
    return {
      reply: `• **باتری آمادگی امروز:** ${battery}٪ (${isHigh ? 'بالا و آماده اضافه بار' : 'متوسط، نیاز به مدیریت خستگی'}).\n` +
        `• **استراتژی:** ${isHigh ? 'حرکات اصلی را با شدت RPE 8 و بار کامل اجرا کنید.' : 'تمرین را با وزنه سبک‌تر یا تکرار بالاتر و ۲ دقیقه استراحت پیش ببرید.'}`,
      metrics: [
        { label: 'باتری آمادگی', value: `${battery}٪`, status: isHigh ? 'optimal' : 'warning' },
        ...(hrv ? [{ label: 'شاخص HRV', value: `${hrv} ms`, status: 'optimal' }] : [])
      ],
      suggestions: [
        'برنامه متناسب با باتری امروز',
        'ستون‌های ریکاوری بدن',
        'تغذیه قبل تمرین امروز'
      ],
      action: { label: 'مشاهده باتری آمادگی و ریکاوری', route: '/readiness' }
    };
  }

  // 3. Caffeine & Alertness
  if (query.includes('کافئین') || query.includes('caffeine') || query.includes('قهوه') || query.includes('چای') || query.includes('انرژی‌زا')) {
    if (!caffeineMg) {
      return {
        reply: `• **کافئین امروز:** هیچ مصرفی ثبت نشده است.\n` +
          `• **زمان‌بندی مصرف:** بهترین زمان مصرف قهوه برای تقویت تمرین، ۳۰ تا ۴۵ دقیقه قبل از شروع جلسه است.`,
        metrics: [
          { label: 'کافئین فعال', value: '۰ mg' }
        ],
        suggestions: [
          'ثبت فنجان قهوه جدید',
          'دوز موثر کافئین در بدنسازی',
          'تاثیر کافئین بر خواب'
        ],
        action: { label: 'مشاهده وضعیت کافئین', route: '/caffeine' }
      };
    }
    return {
      reply: `• **کافئین فعال:** حدود ${caffeineMg} میلی‌گرم.\n` +
        `• **مرز مصرف:** آخرین فنجان را حداکثر تا ساعت ۱۶:۳۰ میل کنید تا چرخه خواب عمیق امشب حفظ شود.\n` +
        `• **آب مصرفی:** به ازای هر فنجان قهوه، یک لیوان آب برای حفظ هیدراتاسیون بنوشید.`,
      metrics: [
        { label: 'کافئین فعال', value: `${caffeineMg} mg`, status: caffeineMg > 300 ? 'warning' : 'optimal' },
        { label: 'ساعت قطع مصرف', value: '۱۶:۳۰', status: 'optimal' }
      ],
      suggestions: [
        'ثبت مصرف قهوه جدید',
        'کافئین قبل تمرین چقدر؟',
        'جایگزین قهوه بعدازظهر'
      ],
      action: { label: 'مشاهده وضعیت کافئین', route: '/caffeine' }
    };
  }

  // 4. Workout & Exercises
  if (query.includes('تمرین') || query.includes('حرکت') || query.includes('ورزش') || query.includes('workout') || query.includes('برنامه') || query.includes('عضله')) {
    return {
      reply: `• **آمادگی تمرین:** ${battery !== null ? `${battery}٪` : 'در دسترس نیست'}.\n` +
        `• **استراحت بین ست:** حرکات چندمفصلی ۲ تا ۳ دقیقه، حرکات تک‌مفصلی ۹۰ ثانیه.\n` +
        `• **توصیه اجرایی:** روی کنترل فاز منفی (Eccentric) تمرکز کنید و در صورت اشغال دستگاه از Smart Swap کمک بگیرید.`,
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی تمرین', value: `${battery}٪`, status: 'optimal' }] : []),
        { label: 'شدت پیشنهادی', value: 'RPE 8', status: 'optimal' }
      ],
      suggestions: [
        'حرکات جایگزین تمرین امروز',
        'تنظیم ست و تکرار',
        'مکمل‌های پس از تمرین'
      ],
      action: { label: 'مشاهده برنامه تمرین', route: '/plan' }
    };
  }

  // 5. Hydration & Water
  if (query.includes('آب') || query.includes('هیدراتاسیون') || query.includes('hydration') || query.includes('الکترولیت') || query.includes('تشنگی')) {
    return {
      reply: `• **هدف هیدراتاسیون:** ۳۰ تا ۳۵ میلی‌لیتر به ازای هر کیلوگرم وزن بدن.\n` +
        `• **حین تمرین:** ۵۰۰ تا ۷۵۰ میلی‌لیتر آب جرعه‌جرعه در طول جلسه برای حفظ توان انقباضی عضلات.`,
      metrics: [
        { label: 'هدف روزانه', value: '۲.۸ لیتر', status: 'optimal' }
      ],
      suggestions: [
        'زمان‌بندی آب در تمرین',
        'الکترولیت و نمک در آب',
        'بررسی وضعیت کافئین'
      ],
      action: { label: 'مشاهده هیدراتاسیون', route: '/hydration' }
    };
  }

  // 6. Nutrition & Calories
  if (query.includes('کازئین') || query.includes('وی') || (query.includes('پروتئین') && (query.includes('فرق') || query.includes('تفاوت') || query.includes('whey') || query.includes('casein')))) {
    return {
      reply: `• **پروتئین وی (Whey):** پروتئین زودجذب (هضم ۱ تا ۲ ساعت)، سرشار از آمینواسید شاخه‌دار لوسین (محرک اصلی مسیر mTOR برای هایپرتروفی). بهترین زمان مصرف: بلافاصله پس از تمرین برای آغاز فوری سنتز پروتئین عضلانی (MPS).\n` +
        `• **پروتئین کازئین (Casein):** پروتئین دیرجذب (هضم ۶ تا ۸ ساعت)، تشکیل ژل در معده و رهایش پیوسته آمینواسیدها در خون. بهترین زمان مصرف: قبل از خواب شبانه یا دوره‌های ناشتایی طولانی برای مهار کاتابولیسم.\n` +
        `• **جمع‌بندی کاربردی:** هر دو از شیر مشتق می‌شوند (۸۰٪ کازئین، ۲۰٪ وی). ترکیب بهینه: وی بعد از تمرین + کازئین قبل از خواب.`,
      metrics: [
        { label: 'جذب پروتئین وی', value: '۱-۲ ساعت' },
        { label: 'جذب کازئین', value: '۶-۸ ساعت' },
        { label: 'سنتز پروتئین', value: 'حداکثر' }
      ],
      suggestions: [
        'دوز بهینه پروتئین بعد تمرین',
        'منابع غذایی طبیعی کازئین',
        'زمان مصرف کراتین با وی'
      ],
      action: { label: 'مشاهده تغذیه و کالری', route: '/nutrition' }
    };
  }

  if (query.includes('کراتین') || query.includes('creatine')) {
    return {
      reply: `• **دوز مصرف:** ۳ تا ۵ گرم روزانه به طور مداوم؛ دوره بارگیری الزامی نیست (مصرف روزانه ۵g پس از ۳ تا ۴ هفته مخازن فسفوکراتین عضلات را کاملاً پر می‌کند).\n` +
        `• **زمان مصرف:** پس از تمرین به همراه کربوهیدرات یا پروتئین برای جذب بهتر بر اثر ترشح انسولین.\n` +
        `• **هیدراتاسیون:** حتماً روزانه حداقل ۳ تا ۳.۵ لیتر آب بنوشید، زیرا کراتین آب را درون سلول‌های عضلانی حبس می‌کند.`,
      metrics: [
        { label: 'دوز روزانه', value: '۵ گرم' },
        { label: 'زمان بهینه', value: 'بعد از تمرین' }
      ],
      suggestions: [
        'کراتین مونوهیدرات یا ترکیبی؟',
        'کراتین باعث ریزش مو می‌شود؟',
        'بررسی آب مصرفی امروز'
      ],
      action: { label: 'بررسی وضعیت آب', route: '/hydration' }
    };
  }

  if (query.includes('کالری') || query.includes('تغذیه') || query.includes('غذا') || query.includes('پروتئین') || query.includes('nutrition') || query.includes('رژیم')) {
    return {
      reply: `• **پروتئین روزانه:** ۱.۸ تا ۲.۲ گرم به ازای هر کیلوگرم وزن بدن (۳ تا ۴ وعده با حداقل ۳۰ گرم پروتئین).\n` +
        `• **تغذیه تمرینی:** کربوهیدرات پیچیده ۲ ساعت قبل تمرین و پروتئین زودجذب تا ۶۰ دقیقه پس از تمرین.`,
      metrics: [
        { label: 'پروتئین هدف', value: '۱.۸ g/kg', status: 'optimal' }
      ],
      suggestions: [
        'منابع پروتئین بعد تمرین',
        'زمان مصرف کراتین',
        'شمارنده کالری روزانه'
      ],
      action: { label: 'ثبت تغذیه در کالری‌شمار', route: '/nutrition' }
    };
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

/**
 * Main Chat Processing Dispatcher with RAG Context Augmentation, Cache, Shield, and Reflexion
 */
export async function processAssistantChat({ uid, message, history = [], context = {}, modelId = null, provider = null, isAdmin = false }) {
  const startTime = Date.now();

  // Smart Query Switcher: dynamically route to best specialized model/API based on query intent
  const smartRoute = resolveSmartModelForQuery(message, modelId, provider);
  const effectiveModel = smartRoute.modelId;
  const effectiveProvider = smartRoute.provider;
  const config = getAssistantConfig(effectiveModel, effectiveProvider);
  const contextSig = `${context.currentWeightKg || ''}:${(context.userProfile?.injuries || []).join(',')}`;

  // 1. Off-Topic & Safety Shield Barrier
  const shield = checkSafetyAndDomain(message);
  if (shield.blocked) {
    assistantTelemetry.record({
      provider: 'safety-shield',
      modelId: config.model,
      totalLatencyMs: Date.now() - startTime,
      promptLength: message.length,
      replyLength: shield.reply.length,
      shieldBlocked: true,
      success: true
    });
    return {
      reply: shield.reply,
      metrics: shield.metrics || [],
      suggestions: shield.suggestions || [],
      exercises: shield.exercises || [],
      action: null,
      provider: 'safety-shield',
      isLiveLlm: false,
      shieldBlocked: true
    };
  }

  // 2. Exact & Semantic Query Cache Check
  const cached = assistantCache.get(message, modelId || config.model, contextSig);
  if (cached) {
    assistantTelemetry.record({
      provider: cached.provider || config.model,
      modelId: config.model,
      totalLatencyMs: Date.now() - startTime,
      promptLength: message.length,
      replyLength: cached.reply.length,
      cacheHit: true,
      success: true
    });
    return cached;
  }

  // 3. Dynamic Intent & Context Pruning
  const topic = detectQueryTopic(message);

  // Run RAG pipeline to pull personal logs and exercise knowledge
  let ragResult = null;
  try {
    ragResult = buildRagPrompt({ uid, message, clientContext: context });
  } catch (err) {
    console.warn('[assistant-rag] RAG builder error:', err.message);
  }

  const rawRagContext = ragResult?.augmentedContext || '';
  const ragContext = pruneAugmentedContext(rawRagContext, topic);

  const enrichedContext = {
    ...context,
    ...(ragResult?.userProfile || {}),
    ragKnowledge: ragContext
  };

  const userProfile = {
    ...(context.userProfile || {}),
    ...(ragResult?.userProfile || {})
  };

  if (config.hasApiKey && assistantCircuitBreaker.canExecute(config.provider)) {
    try {
      const result = await callExternalLlm({
        config,
        message,
        history,
        context: {
          userBiometrics: context,
          retrievedAppKnowledge: ragContext
        }
      });
      assistantCircuitBreaker.recordSuccess(config.provider);

      // Parse suggestions and clean reply text from external LLM
      const localAnalysis = generateLocalAssistantResponse(message, context);
      let parsed = parseReplyAndSuggestions(result.reply, localAnalysis.suggestions);
      let finalLlmReply = result.reply;
      let reflexionTriggered = false;

      // 4. Reflexion / Self-Correction Loop for Biomechanical Violations
      const reflexionEval = evaluateResponseQuality(parsed.exercises, userProfile);
      if (reflexionEval.needsCorrection) {
        try {
          const reflexionTurns = buildReflexionPrompt(message, result.reply, reflexionEval.feedback);
          const correctedTurn = await callExternalLlm({
            config,
            message: reflexionTurns[2].content,
            history: [reflexionTurns[0], reflexionTurns[1]],
            context: {
              userBiometrics: context,
              retrievedAppKnowledge: ragContext
            }
          });
          if (correctedTurn?.reply) {
            finalLlmReply = correctedTurn.reply;
            parsed = parseReplyAndSuggestions(finalLlmReply, localAnalysis.suggestions);
            reflexionTriggered = true;
          }
        } catch (refErr) {
          console.warn('[assistant-reflexion] Reflexion turn failed, falling back to deterministic guardrails:', refErr.message);
        }
      }

      // Apply Strict Catalogue ID Enforcer & Injury Guardrails
      const guarded = applyOutputGuardrails({
        rawReply: parsed.reply,
        parsedExercises: parsed.exercises,
        parsedSuggestions: parsed.suggestions,
        userProfile
      });

      const totalLatencyMs = Date.now() - startTime;
      const finalResult = {
        reply: guarded.reply,
        metrics: [],
        suggestions: guarded.suggestions,
        exercises: guarded.exercises,
        action: null,
        provider: result.provider,
        isLiveLlm: true,
        ragLoaded: !!ragContext,
        guardrailAlerts: guarded.guardrailAlerts,
        latencyMs: totalLatencyMs,
        reflexionTriggered
      };

      // 5. Save to Cache
      assistantCache.set(message, finalResult, modelId || config.model, contextSig);

      // 6. Record Telemetry
      assistantTelemetry.record({
        provider: result.provider,
        modelId: config.model,
        totalLatencyMs,
        promptLength: message.length + ragContext.length,
        replyLength: guarded.reply.length,
        reflexionTriggered,
        success: true
      });

      // 7. Background Shadow Routing (Fire-and-forget, zero latency cost)
      if (assistantShadowRouter.shouldSample() && config.model !== 'deepseek-chat') {
        const shadowConfig = {
          provider: 'thk',
          apiKey: process.env.THK_API_KEY || DEFAULT_THK_KEY,
          baseUrl: process.env.THK_BASE_URL || DEFAULT_THK_BASE,
          model: 'deepseek-chat'
        };
        assistantShadowRouter.runShadowEvaluation({
          primaryModel: config.model,
          primaryResult: finalResult,
          shadowConfig,
          callFn: callExternalLlm,
          message,
          history,
          context: {
            userBiometrics: context,
            retrievedAppKnowledge: ragContext
          },
          userProfile
        }).catch(() => {});
      }

      return finalResult;
    } catch (err) {
      assistantCircuitBreaker.recordFailure(config.provider, err);
      console.warn(`[assistant] Primary LLM (${config.model}) error:`, err.message);

      // Server Tier 2 Failover: TokenHarbor DeepSeek-V3
      if (config.model !== 'deepseek-chat' && assistantCircuitBreaker.canExecute('thk')) {
        try {
          console.info('[assistant] Server Tier 2 Failover: Trying TokenHarbor DeepSeek-V3...');
          const thkConfig = {
            provider: 'thk',
            apiKey: process.env.THK_API_KEY || DEFAULT_THK_KEY,
            baseUrl: process.env.THK_BASE_URL || DEFAULT_THK_BASE,
            model: 'deepseek-chat'
          };
          const thkResult = await callExternalLlm({
            config: thkConfig,
            message,
            history,
            context: {
              userBiometrics: context,
              retrievedAppKnowledge: ragContext
            }
          });
          assistantCircuitBreaker.recordSuccess('thk');

          const localAnalysis = generateLocalAssistantResponse(message, context);
          const parsed = parseReplyAndSuggestions(thkResult.reply, localAnalysis.suggestions);
          const guarded = applyOutputGuardrails({
            rawReply: parsed.reply,
            parsedExercises: parsed.exercises,
            parsedSuggestions: parsed.suggestions,
            userProfile
          });

          const totalLatencyMs = Date.now() - startTime;
          const thkFinal = {
            reply: guarded.reply,
            metrics: [],
            suggestions: guarded.suggestions,
            exercises: guarded.exercises,
            action: null,
            provider: 'deepseek-chat (TokenHarbor Failover)',
            isLiveLlm: true,
            ragLoaded: !!ragContext,
            guardrailAlerts: guarded.guardrailAlerts,
            latencyMs: totalLatencyMs
          };

          assistantTelemetry.record({
            provider: 'deepseek-chat (failover)',
            modelId: 'deepseek-chat',
            totalLatencyMs,
            promptLength: message.length + ragContext.length,
            replyLength: guarded.reply.length,
            success: true
          });

          return thkFinal;
        } catch (thkErr) {
          assistantCircuitBreaker.recordFailure('thk', thkErr);
          console.warn('[assistant] Server Tier 2 Failover failed:', thkErr.message);
        }
      }

      const fallback = generateLocalAssistantResponse(message, enrichedContext);
      const totalLatencyMs = Date.now() - startTime;
      const userIsAdmin = Boolean(isAdmin || context.isAdmin || context.isDev);

      // If the deterministic offline rules can answer the question reliably
      if (!fallback.isUnhandled) {
        const guardedFallback = applyOutputGuardrails({
          rawReply: fallback.reply,
          parsedExercises: fallback.exercises || [],
          parsedSuggestions: fallback.suggestions || [],
          userProfile
        });

        assistantTelemetry.record({
          provider: 'local-rule',
          modelId: 'local',
          totalLatencyMs,
          promptLength: message.length,
          replyLength: guardedFallback.reply.length,
          success: true
        });

        return {
          ...fallback,
          reply: guardedFallback.reply,
          exercises: guardedFallback.exercises,
          suggestions: guardedFallback.suggestions,
          provider: 'local-rule',
          warning: userIsAdmin ? `[Admin]: API Error (${err.message}) — Handled by deterministic offline rule` : null,
          ragLoaded: !!ragContext,
          guardrailAlerts: guardedFallback.guardrailAlerts,
          latencyMs: totalLatencyMs
        };
      }

      // Query has no deterministic rule: Honest error handling without fake canned responses
      assistantTelemetry.record({
        provider: 'api-error',
        modelId: config.model,
        totalLatencyMs,
        promptLength: message.length,
        replyLength: 100,
        success: false,
        error: err.message
      });

      if (userIsAdmin) {
        return {
          reply: `⚠️ **خطای اتصال به سرور هوش مصنوعی (حالت مدیر / توسعه‌دهنده):**\n` +
            `• **مدل انتخابی:** \`${config.model}\` (سرویس‌دهنده: \`${config.provider}\`)\n` +
            `• **متن خطای دقیق:** \`${err.message}\`\n` +
            `• **پایانه درخواستی:** \`${config.baseUrl}\`\n` +
            `• **وضعیت مدار شکن (Circuit Breaker):** ${assistantCircuitBreaker.canExecute(config.provider) ? 'عادی (CLOSED)' : 'قطع موقت (OPEN)'}\n` +
            `• **راهکار:** لطفاً کلید API معتبر (\`THK_API_KEY\` یا \`GEMINI_API_KEY\`) را در فایل \`.env\` یا منوی مدیریت مدل‌ها بررسی فرمایید.`,
          metrics: [{ label: 'وضعیت خطا', value: 'API Failure' }],
          suggestions: ['تست اتصال سرور', 'بررسی کلیدهای API', 'استفاده از مدل آفلاین'],
          exercises: [],
          action: null,
          provider: 'system-error-admin',
          isLiveLlm: false,
          error: err.message,
          latencyMs: totalLatencyMs
        };
      }

      // Ordinary athlete user: Polite, honest, reassuring message (no fake placeholder)
      return {
        reply: `متاسفانه در حال حاضر ارتباط با سرور هوش مصنوعی با اختلال مواجه شده است و امکان تولید پاسخ تحلیلی زنده وجود ندارد.\n\n` +
          `پاسخ‌دهنده هوشمند پس از رفع موقت اختلال شبکه در دسترس خواهد بود. پوزش ما را بابت این وقفه بپذیرید. لطفاً دقایقی دیگر مجدداً تلاش فرمایید یا از بخش‌های زیر استفاده کنید:`,
        metrics: [{ label: 'وضعیت سرویس', value: 'اختلال موقت سرور' }],
        suggestions: [
          'برنامه تمرینی امروز',
          'تعویض هوشمند پرس سینه',
          'ثبت آب و ریکاوری'
        ],
        exercises: [],
        action: { label: 'مشاهده برنامه تمرینی', route: '/plan' },
        provider: 'service-unavailable-user',
        isLiveLlm: false,
        latencyMs: totalLatencyMs
      };
    }
  }

  // Local intelligent engine augmented with RAG
  const localResponse = generateLocalAssistantResponse(message, enrichedContext);
  const guardedLocal = applyOutputGuardrails({
    rawReply: localResponse.reply,
    parsedExercises: localResponse.exercises || [],
    parsedSuggestions: localResponse.suggestions || [],
    userProfile
  });

  const totalLatencyMs = Date.now() - startTime;
  assistantTelemetry.record({
    provider: 'local-engine',
    modelId: 'local',
    totalLatencyMs,
    promptLength: message.length,
    replyLength: guardedLocal.reply.length,
    success: true
  });

  return {
    ...localResponse,
    reply: guardedLocal.reply,
    exercises: guardedLocal.exercises,
    suggestions: guardedLocal.suggestions,
    provider: 'local-engine',
    isLiveLlm: false,
    ragLoaded: !!ragContext,
    guardrailAlerts: guardedLocal.guardrailAlerts,
    latencyMs: totalLatencyMs
  };
}

/**
 * SSE Streaming Generator for real-time token delivery to client with TTFT tracking
 */
export async function* streamAssistantChat({ uid, message, history = [], context = {}, modelId = null, provider = null, isAdmin = false, signal = null }) {
  const streamStart = Date.now();
  const fullResult = await processAssistantChat({ uid, message, history, context, modelId, provider, isAdmin });

  const text = fullResult.reply || '';
  const words = text.split(/(\s+)/);
  let buffer = '';
  let firstChunkYielded = false;
  let ttftMs = null;

  for (let i = 0; i < words.length; i++) {
    if (signal?.aborted) break;
    buffer += words[i];
    if (i % 2 === 1 || i === words.length - 1) {
      if (!firstChunkYielded) {
        firstChunkYielded = true;
        ttftMs = Date.now() - streamStart;
      }
      yield { type: 'chunk', text: buffer };
      buffer = '';
      await new Promise(r => setTimeout(r, 15));
    }
  }

  yield {
    type: 'done',
    reply: fullResult.reply,
    suggestions: fullResult.suggestions,
    exercises: fullResult.exercises,
    metrics: fullResult.metrics || [],
    action: fullResult.action || null,
    provider: fullResult.provider,
    isLiveLlm: fullResult.isLiveLlm,
    guardrailAlerts: fullResult.guardrailAlerts || null,
    latencyMs: fullResult.latencyMs || (Date.now() - streamStart),
    ttftMs: ttftMs || 25,
    isCached: !!fullResult.isCached
  };
}
