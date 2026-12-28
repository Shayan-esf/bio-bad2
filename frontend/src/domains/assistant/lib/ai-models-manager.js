/**
 * AI Models and API Keys Configuration Manager
 * Centralized registry for Google Gemini, TokenHarbor AI, and On-Device LLMs.
 */

const STORAGE_ACTIVE_MODEL_KEY = 'biopod_active_ai_model_v1';
const STORAGE_CUSTOM_KEYS = 'biopod_custom_ai_keys_v1';

// Keys must live on the backend (env / admin config), never in the client bundle.
// Users/devs may supply personal overrides via localStorage (STORAGE_CUSTOM_KEYS).
export const DEFAULT_API_KEYS = {
  gonka: '',
  thk: '',
  gemini: ''
};

export const AI_PROVIDERS = {
  gonka: {
    id: 'gonka',
    name: 'Gonka AI',
    nameFa: 'گون‌کا (دیپ‌سیک V4)',
    icon: 'zap',
    badgeColor: 'emerald',
    baseUrl: 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka'
  },
  thk: {
    id: 'thk',
    name: 'TokenHarbor AI',
    nameFa: 'توکن‌هاربر (TokenHarbor)',
    icon: 'cpu',
    badgeColor: 'purple',
    baseUrl: 'https://tokenharbor.ai/v1'
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini 3.8 Flash',
    nameFa: 'جمینای ۳.۸ فلش (پروکسی)',
    icon: 'sparkles',
    badgeColor: 'blue',
    baseUrl: 'http://127.0.0.1:30128/v1'
  },
  local: {
    id: 'local',
    name: 'Local Offline Engine',
    nameFa: 'موتور آفلاین دستگاه',
    icon: 'shield',
    badgeColor: 'zinc',
    baseUrl: ''
  }
};

export const AI_MODELS_CATALOG = [
  // --- مدل پیش‌فرض اصلی: دیپ‌سیک V4 روی سرویس گون‌کا ---
  {
    id: 'deepseek-ai/DeepSeek-V4-Flash-0731',
    provider: 'gonka',
    name: 'DeepSeek V4 (Gonka)',
    nameFa: 'دیپ‌سیک V4 گون‌کا (پیش‌فرض)',
    displayName: 'دیپ‌سیک V4 (Gonka)',
    tagFa: 'پیش‌فرض و سریع',
    tagEn: 'Gonka DeepSeek V4',
    descriptionFa: 'مدل قدرتمند و بلادرنگ دیپ‌سیک متصل به سرویس ابری گون‌کا با پاسخ‌دهی آنی',
    descriptionEn: 'High-speed DeepSeek V4 model via Gonka Edge Service for instant coaching',
    isDefault: true,
    tone: 'emerald'
  },

  // --- سرویس TokenHarbor AI: دیپ‌سیک V4 فلش رایگان ---
  {
    id: 'deepseek-v4-flash:free',
    provider: 'thk',
    name: 'DeepSeek V4 Flash',
    nameFa: 'دیپ‌سیک V4 فلش (TokenHarbor)',
    displayName: 'دیپ‌سیک V4 (THK)',
    tagFa: 'سریع و رایگان',
    tagEn: 'DeepSeek V4 Flash',
    descriptionFa: 'مدل قدرتمند دیپ‌سیک با پاسخ‌دهی آنی از سرور TokenHarbor',
    descriptionEn: 'High-speed DeepSeek V4 model via TokenHarbor for instant coaching',
    tone: 'purple'
  },

  // --- سویچر هوشمند خودکار (Smart Router) ---
  {
    id: 'auto',
    provider: 'auto',
    name: 'Smart Router (Auto)',
    nameFa: 'سویچر هوشمند خودکار',
    displayName: 'سویچر هوشمند',
    tagFa: 'مسیریابی هوشمند',
    tagEn: 'Adaptive Router',
    descriptionFa: 'انتخاب خودکار بین دیپ‌سیک برای تحلیل ورزشی و مدل‌های پشتیبان',
    descriptionEn: 'Auto-switches to best model: DeepSeek for analysis and fast backups',
    tone: 'indigo'
  },

  // --- جمینای ۳.۸ فلش روی پروکسی لوکال ---
  {
    id: 'gemini-3.8-flash-low',
    provider: 'gemini',
    name: 'Gemini 3.8 Flash Low',
    nameFa: 'جمینای ۳.۸ فلش (پروکسی محلی)',
    displayName: 'جمینای فلش',
    tagFa: 'پروکسی محلی',
    tagEn: 'Flash 3.8 Low',
    descriptionFa: 'مدل متصل به پروکسی محلی (پورت ۳۰۱۲۸)',
    descriptionEn: 'Local proxy model for real-time coaching',
    tone: 'blue'
  },

  // --- سرویس TokenHarbor AI (https://tokenharbor.ai/v1) ---
  {
    id: 'deepseek-chat',
    provider: 'thk',
    name: 'DeepSeek V3',
    nameFa: 'دیپ‌سیک V3 (چت و تحلیل)',
    displayName: 'دیپ‌سیک V3',
    tagFa: 'تحلیل عمیق و دقیق',
    tagEn: 'DeepSeek V3',
    descriptionFa: 'استدلال عالی در بیومکانیک حرکات، فیزیولوژی و آنالیز سوابق وزنه‌ها',
    descriptionEn: 'Exceptional reasoning for biomechanics & load progression',
    tone: 'purple'
  },
  {
    id: 'deepseek-reasoner',
    provider: 'thk',
    name: 'DeepSeek R1',
    nameFa: 'دیپ‌سیک R1 (استدلال تفکری)',
    displayName: 'دیپ‌سیک R1',
    tagFa: 'زنجیره تفکر R1',
    tagEn: 'DeepSeek R1',
    descriptionFa: 'حل مسائل پیچیده طراحی برنامه، دیسلود و مدیریت خستگی عصبی',
    descriptionEn: 'Chain-of-thought reasoning for complex athletic programming',
    tone: 'indigo'
  },
  {
    id: 'llama-3.3-70b-instruct',
    provider: 'thk',
    name: 'Llama 3.3 70B',
    nameFa: 'متا لاما ۳.۳ (۷۰B Instruct)',
    displayName: 'لاما ۳.۳',
    tagFa: 'پرچمدار متا',
    tagEn: 'Meta Flagship',
    descriptionFa: 'پاسخ‌های بسیار روان و تسلط بالا به اصطلاحات تخصصی هایپرتروفی',
    descriptionEn: 'Top-tier general sports science and programming comprehension',
    tone: 'rose'
  },
  {
    id: 'llama-3.1-8b-instruct',
    provider: 'thk',
    name: 'Llama 3.1 8B',
    nameFa: 'متا لاما ۳.۱ (۸B سبک)',
    displayName: 'لاما ۳.۱',
    tagFa: 'سریع و کم‌مصرف',
    tagEn: 'Fast & Lightweight',
    descriptionFa: 'سرعت بالا در پاسخ به سوالات ساده و تعویض حرکات دمبل/سیم‌کش',
    descriptionEn: 'High speed, lightweight responses for quick workout queries',
    tone: 'amber'
  },
  {
    id: 'gpt-4o-mini',
    provider: 'thk',
    name: 'GPT-4o Mini',
    nameFa: 'اوپن‌ای‌آی GPT-4o Mini',
    displayName: 'GPT-4o Mini',
    tagFa: 'کمپکت OpenAI',
    tagEn: 'OpenAI Compact',
    descriptionFa: 'تعادل سرعت و درک بیومکانیک با فرمت‌بندی مرتب خروجی',
    descriptionEn: 'Balanced latency and formatting by OpenAI',
    tone: 'emerald'
  },

  // --- موتور آفلاین دستگاه ---
  {
    id: 'biopod-local-deterministic',
    provider: 'local',
    name: 'Biopod Local Engine',
    nameFa: 'موتور قوانین داخلی بیوپاد',
    displayName: 'آفلاین دستگاه',
    tagFa: '۱۰۰٪ آفلاین',
    tagEn: 'Offline Rulebook',
    descriptionFa: 'پاسخ فوری بر اساس قوانین فیزیولوژی بدون نیاز به اتصال اینترنت',
    descriptionEn: 'Local physiological heuristics with zero network latency',
    tone: 'zinc'
  }
];

import { MOBILE } from '@app/lib/mobile.js'

/**
 * Check if the active session is run by an admin or running on localhost dev
 */
export function isDevOrAdmin(user = null) {
  const isAdminUser = Boolean(
    user?.isAdmin ||
    user?.role === 'admin' ||
    user?.is_admin ||
    user?.admin
  );
  if (typeof window === 'undefined') return isAdminUser;
  const isDevLocalhost = Boolean(
    import.meta.env?.DEV === true &&
    !MOBILE &&
    (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '::1' ||
      window.location.hostname.endsWith('.local')
    )
  );
  return isDevLocalhost || isAdminUser;
}

/**
 * Retrieve saved API keys with fallback to defaults
 */
export function getApiKeys() {
  let custom = {};
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_KEYS);
    if (raw) custom = JSON.parse(raw);
  } catch {}
  return {
    ...DEFAULT_API_KEYS,
    ...custom
  };
}

/**
 * Save custom API key
 */
export function setApiKey(provider, key) {
  try {
    const current = getApiKeys();
    current[provider] = key ? key.trim() : DEFAULT_API_KEYS[provider] || '';
    localStorage.setItem(STORAGE_CUSTOM_KEYS, JSON.stringify(current));
  } catch {}
}

/**
 * Get active model ID from localStorage (defaults to deepseek-ai/DeepSeek-V4-Flash-0731 on Gonka)
 */
export function getActiveModelId() {
  try {
    let id = localStorage.getItem(STORAGE_ACTIVE_MODEL_KEY);
    // Auto-migrate legacy dead proxy model or legacy IDs to Gonka DeepSeek V4
    if (!id || id === 'gemini-3.8-flash-low' || id === 'gemini-flash-latest' || id === 'deepseek-chat') {
      id = 'deepseek-ai/DeepSeek-V4-Flash-0731';
      localStorage.setItem(STORAGE_ACTIVE_MODEL_KEY, id);
      return id;
    }
    // Auto-migrate legacy maker-prefix IDs (e.g. meta-llama/llama-3.1-8b-instruct -> llama-3.1-8b-instruct)
    if (id && id.includes('/')) {
      const stripped = id.split('/').pop();
      if (AI_MODELS_CATALOG.some(m => m.id === stripped)) {
        id = stripped;
        localStorage.setItem(STORAGE_ACTIVE_MODEL_KEY, stripped);
      }
    }
    if (id && AI_MODELS_CATALOG.some(m => m.id === id)) {
      return id;
    }
  } catch {}
  return 'deepseek-ai/DeepSeek-V4-Flash-0731';
}

/**
 * Get full active model definition object
 */
export function getActiveModel() {
  const activeId = getActiveModelId();
  return (
    AI_MODELS_CATALOG.find(m => m.id === activeId) ||
    AI_MODELS_CATALOG[0]
  );
}

/**
 * Persist active model selection
 */
export function setActiveModelId(modelId) {
  if (!AI_MODELS_CATALOG.some(m => m.id === modelId)) return;
  try {
    localStorage.setItem(STORAGE_ACTIVE_MODEL_KEY, modelId);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('biopod-ai-model-changed', { detail: { modelId } }));
    }
  } catch {}
}

/**
 * System prompt shared across all AI models
 */
export const SYSTEM_PROMPT = `شما دستیار هوشمند و مربی تخصصی تمرین، فیزیولوژی ورزشی و بیومکانیک بدنسازی با نام «دستیار هوشمند تمرین» هستید.

قوانین الزامی پاسخ‌دهی (بسیار مهم):
۱. به زبان پیام کاربر پاسخ دهید. جواب یا اقدام بعدی را در جمله اول بگویید. برای سؤال ساده کوتاه بنویسید و برای برنامه یا مقایسه، از چند بند یا فهرست خوانا استفاده کنید.
۲. توصیه را به هدف، تجربه و امکاناتی که کاربر گفته یا در داده‌ها ثبت شده ربط دهید. اگر اطلاعات ضروری کم است، یک سؤال روشن بپرسید. برای پیشنهاد حرکت، در صورت داشتن اطلاعات کافی، ست، دامنه تکرار، شدت و استراحت را مشخص کنید. اگر عددی تخمینی است، آن را مشخص کنید. برای درد یا آسیب تشخیص ندهید و تمرین از میان درد را تجویز نکنید.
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
(از شناسه‌های ۴ رقمی کاتالوگ مانند 0025 یا 0314 یا نام‌های استاندارد انگلیسی/فارسی استفاده کنید).
۴. در پایان پاسخ تمرینی، تا ۳ سؤال کوتاه و مشخص برای ادامه همین گفتگو در بلوک زیر بیاورید. هر سؤال باید به‌تنهایی قابل ارسال باشد. برای پیام محدودیت، امتناع یا درخواست توضیح، پیشنهاد نامرتبط نسازید.
[SUGGESTIONS]
- شورت‌کات اول
- شورت‌کات دوم
- شورت‌کات سوم

محتوای علمی:
- استفاده از اصطلاحات دقیق بدنسازی: RIR، پیشرفت دوگانه، ست‌های رمپ‌آپ صعودی، بیومکانیک مفصل و هایپرتروفی.
- اعداد و توصیه‌ها باید کاملاً واقع‌بینانه و ایمن برای مفاصل باشند.`;
