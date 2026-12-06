import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AssistantHud({
  isFa,
  timer,
  formatDigits,
  adjustRest,
  resumeRest,
  pauseRest,
  stopRest,
  activeWorkout,
  startRest,
  nav,
  pinnedAdvice,
  setPinnedAdvice,
  toast,
  liveBiometrics,
  handleSend,
  isOffline = false,
  handleOfflineTool,
  PINNED_ADVICE_KEY = 'biopod_pinned_ai_advice_v1',
}) {
  const hasBio = liveBiometrics && (
    liveBiometrics.battery !== null ||
    liveBiometrics.sleepHours !== null ||
    liveBiometrics.stress !== null ||
    liveBiometrics.hrv !== null ||
    liveBiometrics.daysSinceLastWorkout !== null
  )
  return (
    <>
      {/* Offline / Weak-Signal Gym Tools Banner */}
      {isOffline && (
        <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
          <div className="p-2.5 px-3 rounded-2xl bg-amber-500/15 border border-amber-500/35 bg-white/95 dark:bg-[#141522]/95 backdrop-blur-xl text-start shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span className="text-[11.5px] font-black text-amber-800 dark:text-amber-200 truncate">
                  {isFa ? 'آفلاین / آنتن ضعیف — ابزارهای محلی باشگاه فعال‌اند' : 'Offline — Local gym tools ready'}
                </span>
              </div>
            </div>
            {typeof handleOfflineTool === 'function' && (
              <div className="mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'timer_60', label: isFa ? 'تایمر ۶۰ث' : '60s Rest' },
                  { id: 'timer_90', label: isFa ? 'تایمر ۹۰ث' : '90s Rest' },
                  { id: 'quick_swap', label: isFa ? 'تعویض حرکت محلی' : 'Local Swap' },
                  { id: 'calc_1rm', label: isFa ? 'محاسبه ۱RM' : '1RM Calc' },
                ].map(tool => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => handleOfflineTool(tool.id)}
                    className="shrink-0 px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 text-[10.5px] font-black transition-colors cursor-pointer active:scale-95"
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Biometric Awareness Strip */}
      {hasBio && (
        <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-[#141522]/85 border border-black/[0.06] dark:border-white/[0.08] backdrop-blur-md flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] font-bold text-[var(--label-2)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            {liveBiometrics.battery !== null && (
              <span className="shrink-0">{isFa ? `آمادگی ${formatDigits(liveBiometrics.battery)}٪` : `Readiness ${liveBiometrics.battery}%`}</span>
            )}
            {liveBiometrics.sleepHours !== null && (
              <span className="shrink-0 opacity-80">· {isFa ? `خواب ${formatDigits(liveBiometrics.sleepHours)} ساعت` : `Sleep ${liveBiometrics.sleepHours}h`}</span>
            )}
            {liveBiometrics.stress !== null && (
              <span className={`shrink-0 ${Number(liveBiometrics.stress) >= 4 ? 'text-rose-600 dark:text-rose-400' : 'opacity-80'}`}>
                · {isFa ? `استرس ${formatDigits(liveBiometrics.stress)}/۵` : `Stress ${liveBiometrics.stress}/5`}
              </span>
            )}
            {liveBiometrics.hrv !== null && (
              <span className="shrink-0 opacity-80">· HRV {formatDigits(Math.round(liveBiometrics.hrv))}</span>
            )}
            {liveBiometrics.daysSinceLastWorkout !== null && (
              <span className="shrink-0 opacity-80">
                · {liveBiometrics.daysSinceLastWorkout === 0
                  ? (isFa ? 'تمرین امروز ثبت شده' : 'Trained today')
                  : (isFa ? `آخرین تمرین: ${formatDigits(liveBiometrics.daysSinceLastWorkout)} روز پیش` : `Last workout: ${liveBiometrics.daysSinceLastWorkout}d ago`)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* In-Gym Active Workout & Live Rest Timer HUD Banner */}
      {timer && timer.left > 0 ? (
        <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-blue-500/15 border border-emerald-500/30 dark:border-emerald-400/30 bg-white/95 dark:bg-[#141522]/95 backdrop-blur-xl shadow-xs animate-slide-up text-start">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Icon name="timer" style={{ fontSize: 16 }} />
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {isFa ? 'زمان استراحت ست زنده' : 'Active Rest Period'}
                  </div>
                  <div className="text-[18px] font-mono font-black text-[var(--label)] leading-none mt-0.5">
                    {formatDigits(Math.floor(timer.left / 60))}:{formatDigits(String(timer.left % 60).padStart(2, '0'))}
                  </div>
                </div>
              </div>

              {/* Quick Rest Controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => adjustRest(15)}
                  className="px-2 py-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] text-[11px] font-mono font-bold text-[var(--label)] transition-colors cursor-pointer"
                  title="+15s"
                >
                  +۱۵s
                </button>
                <button
                  type="button"
                  onClick={() => (timer.paused ? resumeRest() : pauseRest())}
                  className="w-7 h-7 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Icon name={timer.paused ? 'play' : 'pause'} style={{ fontSize: 11 }} />
                </button>
                <button
                  type="button"
                  onClick={stopRest}
                  className="w-7 h-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Icon name="xmark" style={{ fontSize: 12 }} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : activeWorkout ? (
        <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
          <div className="p-2.5 px-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25 bg-white/95 dark:bg-[#141522]/95 backdrop-blur-xl flex items-center justify-between gap-3 text-start animate-fade-in shadow-2xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse shrink-0" />
              <div className="min-w-0">
                <span className="text-[12px] font-black text-sky-700 dark:text-sky-300 block truncate">
                  {isFa ? 'جلسه تمرینی جاری در جریان است' : 'Workout In Progress'}
                </span>
                <span className="text-[10px] text-[var(--label-3)] block truncate font-medium">
                  {isFa ? 'برای ثبت ست یا راهنمای اجرای حرکت می‌توانید سوال کنید.' : 'Ask for cues, tips, or exercise alternatives.'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startRest(60)}
                className="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-700 dark:text-sky-300 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Icon name="timer" style={{ fontSize: 11 }} />
                <span>{isFa ? 'تایمر ۶۰ث' : 'Rest 60s'}</span>
              </button>
              <button
                type="button"
                onClick={() => nav('/workout')}
                className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                title={isFa ? 'رفتن به صفحه تمرین' : 'Go to workout'}
              >
                <Icon name="arrowUpRight" style={{ fontSize: 13 }} />
              </button>
            </div>
          </div>
          {typeof handleSend === 'function' && (
            <div className="mt-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { label: isFa ? 'ست قبلی سخت بود' : 'Last set felt heavy', prompt: isFa ? 'ست قبلی خیلی سنگین بود و RIR نزدیک صفر شد. برای ست بعدی وزنه یا استراحت را چطور تنظیم کنم؟' : 'Last set felt very heavy (near failure). How should I adjust load or rest for the next set?' },
                { label: isFa ? 'درد مفصل دارم' : 'Joint discomfort', prompt: isFa ? 'حین حرکت فعلی احساس درد/ناراحتی خفیف مفصل دارم. چطور فرم را اصلاح کنم یا با چه حرکت ایمنی جایگزینش کنم؟' : 'I feel mild joint discomfort on my current exercise. How should I adjust or swap it safely?' },
                { label: isFa ? 'دستگاه پر است' : 'Machine is taken', prompt: isFa ? 'دستگاه حرکت فعلی شلوغ است. بهترین جایگزین هم‌عضله با دمبل یا سیم‌کش چیست؟' : 'The machine for my current exercise is taken. Give me the best dumbbell or cable swap.' },
              ].map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleSend(chip.prompt)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 text-[10.5px] font-bold text-sky-700 dark:text-sky-300 transition-colors cursor-pointer active:scale-95"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Persistent Pinned Tip / Exercise Advice Floating Card */}
      {pinnedAdvice && (
        <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
          <div className="p-3 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 bg-white/95 dark:bg-[#141522]/95 backdrop-blur-xl shadow-xs text-start flex items-start justify-between gap-3 animate-slide-up">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Icon name="pin" style={{ fontSize: 11 }} />
              </div>
              <div className="min-w-0">
                <div className="text-[10.5px] font-black text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <span>{isFa ? 'نکته سنجاق‌شده به بالای صفحه' : 'Pinned Coach Advice'}</span>
                </div>
                <div className="text-[12px] font-medium text-[var(--label)] mt-0.5 line-clamp-2 leading-relaxed">
                  {pinnedAdvice.text}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPinnedAdvice(null)
                try { localStorage.removeItem(PINNED_ADVICE_KEY) } catch {}
                toast(isFa ? 'نکته از پین برداشته شد' : 'Unpinned')
              }}
              className="p-1 rounded-lg text-amber-700/60 dark:text-amber-300/60 hover:text-amber-800 dark:hover:text-amber-200 transition-colors cursor-pointer shrink-0"
              title={isFa ? 'حذف پین' : 'Unpin'}
            >
              <Icon name="xmark" style={{ fontSize: 13 }} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
