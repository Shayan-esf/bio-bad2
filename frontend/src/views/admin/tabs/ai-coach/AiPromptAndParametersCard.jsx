import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const PROMPT_PRESETS = [
  {
    id: 'default',
    title: 'متوازن و علمی (پیش‌فرض بیوپاد)',
    desc: 'مربی دلسوز و علمی، همراه با پایش ریکاوری و داده‌های بیومتریک',
    prompt: 'شما مربی و دستیار هوشمند ورزشی بیوپاد هستید. با لحنی علمی، دقیق، صمیمانه و متناسب با فرهنگ ورزشی ایران به ورزشکاران در تحلیل تمرینات، تغذیه و پیشرفت بدنی پاسخ دهید.',
  },
  {
    id: 'strict_coach',
    title: 'مربی سخت‌گیر و پیگیر',
    desc: 'انضباط آهنین، تاکید بر ثبات، حذف بهانه‌ها و شدت تمرین بالا',
    prompt: 'شما یک مربی سخت‌گیر، مصمم و فوق‌العاده باانگیزه هستید. هیچ عذر و بهانه‌ای را برای فرار از تمرین و رژیم نمی‌پذیرید و به شکل قاطع بر پایبندی به برنامه و اضافه بار پیشرونده تاکید دارید.',
  },
  {
    id: 'biomechanist',
    title: 'متخصص فیزیولوژی و بیومکانیک',
    desc: 'تمرکز بر آناتومی کاربردی، زوایای مفاصل، تنش مکانیکی و هایپرتروفی',
    prompt: 'شما یک دانشمند علوم ورزشی و بیومکانیک هستید. تمرکز شما روی ساختار عضلانی، مسیر فیبرها، تنش مکانیکی، پروفایل مقاومت دستگاه‌ها و پیشگیری از آسیب‌دیدگی‌های مفصلی است.',
  },
  {
    id: 'nutritionist',
    title: 'متخصص رژیم و متابولیسم',
    desc: 'محاسبه بالانس کالری، توزیع ماکروها، زمان‌بندی وعده‌ها و مکمل‌ها',
    prompt: 'شما متخصص فیزیولوژی تغذیه ورزشی هستید. تحلیل‌های شما حول کالری دریافتی، پروتئین هدف، آب‌رسانی سلولی و مکمل‌های دارای مدرک علمی سطح A متمرکز است.',
  },
  {
    id: 'custom',
    title: 'سفارشی دستی',
    desc: 'پرامپت کاملاً آزاد نوشته شده توسط مدیر سیستم',
    prompt: '',
  },
]

export default function AiPromptAndParametersCard({
  systemPrompts = { activePreset: 'default', customPrompt: '' },
  setSystemPrompts,
  temperature = 0.7,
  setTemperature,
  streamEnabled = true,
  setStreamEnabled,
  allowGuestAi = true,
  setAllowGuestAi,
}) {
  const activePresetId = systemPrompts?.activePreset || 'default'

  const handleSelectPreset = (preset) => {
    setSystemPrompts({
      activePreset: preset.id,
      customPrompt: preset.id === 'custom' ? (systemPrompts.customPrompt || '') : preset.prompt,
    })
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 transition-all">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/5 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <Icon name="sliders" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              تنظیمات پرامپت سیستمی و پارامترها
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ms-8">
            شخصیت‌پردازی هوش مصنوعی، پرامپت دستورات پایه و پارامترهای موتور تولید محتوا
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Presets List */}
        <div className="lg:col-span-1 space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            الگوهای شخصیتی مربی (Presets)
          </label>
          {PROMPT_PRESETS.map(preset => {
            const isSelected = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`w-full text-start p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-purple-500 bg-purple-50/60 dark:bg-purple-950/30 dark:border-purple-400 text-purple-950 dark:text-purple-200 shadow-sm'
                    : 'border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/30 text-slate-700 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="font-bold text-xs">{preset.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {preset.desc}
                </div>
              </button>
            )
          })}
        </div>

        {/* Prompt Textarea and Hyperparameters */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              متن پرامپت سیستمی فعال (System Instructions)
            </label>
            <textarea
              rows={4}
              value={systemPrompts?.customPrompt || ''}
              onChange={e =>
                setSystemPrompts({
                  activePreset: 'custom',
                  customPrompt: e.target.value,
                })
              }
              placeholder="دستورالعمل اصلی رفتار هوش مصنوعی را اینجا بنویسید..."
              className="w-full text-start p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-y"
            />
          </div>

          {/* Hyperparameters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-white/5">
            {/* Temperature Slider */}
            <div className="bg-slate-50/60 dark:bg-slate-800/30 p-3.5 rounded-xl border border-slate-200/60 dark:border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  دمای پاسخ (Temperature)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-mono text-xs font-bold">
                  {toPersianDigits(temperature)}
                </span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={temperature}
                onChange={e => setTemperature(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>۰.۰ (کاملاً دقیق و علمی)</span>
                <span>۱.۰ (خلاقانه و منعطف)</span>
              </div>
            </div>

            {/* Stream & Guest Toggles */}
            <div className="bg-slate-50/60 dark:bg-slate-800/30 p-3.5 rounded-xl border border-slate-200/60 dark:border-white/5 flex flex-col justify-around gap-2">
              <label className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                <span>پاسخ‌دهی جریانی زنده (SSE Streaming)</span>
                <input
                  type="checkbox"
                  checked={streamEnabled}
                  onChange={e => setStreamEnabled?.(e.target.checked)}
                  className="rounded border-slate-300 text-purple-600 focus:ring-purple-500 w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                <span>اجازه دسترسی به کاربران مهمان (Guest AI)</span>
                <input
                  type="checkbox"
                  checked={allowGuestAi}
                  onChange={e => setAllowGuestAi?.(e.target.checked)}
                  className="rounded border-slate-300 text-purple-600 focus:ring-purple-500 w-4 h-4 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
