/**
 * AI Models and API Keys Configuration Manager
 * Centralized registry for Google Gemini, TokenHarbor AI, and On-Device LLMs.
 */

const STORAGE_ACTIVE_MODEL_KEY = 'biopod_active_ai_model_v1';
const STORAGE_CUSTOM_KEYS = 'biopod_custom_ai_keys_v1';

export const DEFAULT_API_KEYS = {
  thk: 'thk_live_u4y1yFRtDo5GPn9PBOVqvYs6809XNUqyMu33UHHxFi7ouB0csf7lZwqu6zE_1RgY'
};

export const AI_PROVIDERS = {
  thk: {
    id: 'thk',
    name: 'TokenHarbor AI',
    nameFa: 'توکن‌هاربر (TokenHarbor)',
    icon: 'cpu',
    badgeColor: 'purple',
    baseUrl: 'https://tokenharbor.ai/v1'
  },
  local: {
    id: 'local',
    name: 'Local Offline Engine',
    nameFa: 'موتور آفلاین دستگاه',
    icon: 'shield',
    badgeColor: 'emerald',
    baseUrl: ''
  }
};

export const AI_MODELS_CATALOG = [
  // --- سویچر هوشمند خودکار (Smart Router) ---
  {
    id: 'auto',
    provider: 'auto',
    name: 'Smart Router (Auto)',
    nameFa: 'سویچر هوشمند خودکار (پیشنهادی)',
    tagFa: 'مسیریابی بر اساس سوال',
    tagEn: 'Adaptive Router',
    descriptionFa: 'انتخاب خودکار بین DeepSeek V3 برای تحلیل ورزشی و تغذیه، و لاما برای تعویض سریع حرکات',
    descriptionEn: 'Auto-switches to best model: DeepSeek V3 for nutrition/biomechanics, Llama for rapid swaps',
    isDefault: true,
    tone: 'indigo'
  },

  // --- سرویس اصلی: TokenHarbor AI (https://tokenharbor.ai/v1/chat/completions) ---
  {
    id: 'deepseek-chat',
    provider: 'thk',
    name: 'DeepSeek V3',
    nameFa: 'دیپ‌سیک V3 (چت و تحلیل)',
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
    tagFa: 'زنجیره تفکر R1',
    tagEn: 'DeepSeek R1',
    descriptionFa: 'حل مسائل پیچیده طراحی برنامه، دیسلود و مدیریت خستگی عصبی',
    descriptionEn: 'Chain-of-thought reasoning for complex athletic programming',
    tone: 'indigo'
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'thk',
    name: 'Llama 3.3 70B',
    nameFa: 'متا لاما ۳.۳ (۷۰B Instruct)',
    tagFa: 'پرچمدار متا',
    tagEn: 'Meta Flagship',
    descriptionFa: 'پاسخ‌های بسیار روان و تسلط بالا به اصطلاحات تخصصی هایپرتروفی',
    descriptionEn: 'Top-tier general sports science and programming comprehension',
    tone: 'rose'
  },
  {
    id: 'meta-llama/llama-3.1-8b-instruct',
    provider: 'thk',
    name: 'Llama 3.1 8B',
    nameFa: 'متا لاما ۳.۱ (۸B سبک)',
    tagFa: 'سریع و کم‌مصرف',
    tagEn: 'Fast & Lightweight',
    descriptionFa: 'سرعت بالا در پاسخ به سوالات ساده و تعویض حرکات دمبل/سیم‌کش',
    descriptionEn: 'High speed, lightweight responses for quick workout queries',
    tone: 'amber'
  },
  {
    id: 'openai/gpt-4o-mini',
    provider: 'thk',
    name: 'GPT-4o Mini',
    nameFa: 'اوپن‌ای‌آی GPT-4o Mini',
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
    tagFa: '۱۰۰٪ آفلاین',
    tagEn: 'Offline Rulebook',
    descriptionFa: 'پاسخ فوری بر اساس قوانین فیزیولوژی بدون نیاز به اتصال اینترنت',
    descriptionEn: 'Local physiological heuristics with zero network latency',
    tone: 'zinc'
  }
];

/**
 * Check if the active session is run by an admin or running on localhost
 */
export function isDevOrAdmin(user = null) {
  if (typeof window === 'undefined') return true;
  const isLocalhost = Boolean(
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '::1' ||
    window.location.hostname.endsWith('.local')
  );
  const isAdminUser = Boolean(
    user?.isAdmin ||
    user?.role === 'admin' ||
    user?.is_admin ||
    user?.admin
  );
  return isLocalhost || isAdminUser;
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
 * Get active model ID from localStorage (defaults to gemini-flash-latest)
 */
export function getActiveModelId() {
  try {
    const id = localStorage.getItem(STORAGE_ACTIVE_MODEL_KEY);
    if (id && AI_MODELS_CATALOG.some(m => m.id === id)) {
      return id;
    }
  } catch {}
  return 'auto';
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
(از شناسه‌های ۴ رقمی کاتالوگ مانند 0025 یا 0314 یا نام‌های استاندارد انگلیسی/فارسی استفاده کنید).
۴. در انتهای پیام، دقیقاً ۳ شورت‌کات / پیشنهاد پیگیری بسیار کوتاه (۲ تا ۴ کلمه‌ای) مرتبط با ادامه تمرین به این ساختار الزامی ارائه دهید:
[SUGGESTIONS]
- شورت‌کات اول
- شورت‌کات دوم
- شورت‌کات سوم

محتوای علمی:
- استفاده از اصطلاحات دقیق بدنسازی: RIR، پیشرفت دوگانه، ست‌های رمپ‌آپ صعودی، بیومکانیک مفصل و هایپرتروفی.
- اعداد و توصیه‌ها باید کاملاً واقع‌بینانه و ایمن برای مفاصل باشند.`;
