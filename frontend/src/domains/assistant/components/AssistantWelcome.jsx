import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'

export default function AssistantWelcome({
  isFa,
  isLiveWorkout,
  currentExName,
  timer,
  liveWorkoutShortcuts,
  primaryShortcuts,
  handleSend,
  handleShortcut,
  setShowLibrarySheet,
  totalSpecialistPromptsCount,
  formatDigits,
  isBetaRestricted,
  setShowBetaNoticeModal,
  liveBiometrics,
  proactiveCards = [],
  weeklyBrief = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center pt-4 pb-6 text-center animate-fade-in">
      {/* Animated BioPod Vector Mark */}
      <div className="relative mb-3 flex items-center justify-center">
        <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-blue-500/20 via-sky-400/20 to-blue-600/20 blur-md animate-pulse" />
        <div className="relative">
          <BioPodLogo size={70} interactive={true} />
        </div>
      </div>

      <h2 className="text-[20px] font-black tracking-tight text-[var(--label)] mb-1">
        {t("BioPad AI Athletic Assistant")}
      </h2>
      <p className="text-[12.5px] text-[var(--label-2)] max-w-md mx-auto mb-5 leading-relaxed font-normal">
        {isFa
          ? 'آنالیز تخصصی رکوردها، برنامه تمرینی سفارشی، جایگزینی هوشمند حرکات بر اساس آناتومی و راهنمای تغذیه دقیق'
          : 'Personalized routine generator, biomechanical exercise swaps, and recovery analytics.'}
      </p>

      {/* Beta Mode Access Restriction Banner */}
      {isBetaRestricted && (
        <div className="mb-4 w-full p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-3 text-start">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-bold text-amber-900 dark:text-amber-200">
                {t("AI Assistant is in Private Beta")}
              </div>
              <div className="text-[10.5px] text-amber-700/80 dark:text-amber-300/80 truncate">
                {t("Access limited to admins and authorized testers")}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBetaNoticeModal && setShowBetaNoticeModal(true)}
            className="text-[11px] font-bold text-amber-800 dark:text-amber-300 underline shrink-0 cursor-pointer"
          >
            {t("Details")}
          </button>
        </div>
      )}

      {/* Live In-Session Context Capsule */}
      {isLiveWorkout && (
        <div className="mb-4 w-full p-2.5 rounded-2xl bg-gradient-to-r from-sky-500/15 to-blue-500/15 border border-sky-500/25 flex items-center justify-between gap-3 text-start">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-300 block">
                {t("Active Live Workout")}
              </span>
              <span className="text-[12.5px] font-extrabold text-[var(--label)] truncate block">
                {currentExName || (t("Workout in progress"))}
              </span>
            </div>
          </div>
          {timer && timer.left > 0 && (
            <div className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-black">
              {formatDigits(timer.left)}s
            </div>
          )}
        </div>
      )}

      {/* One-Tap Structured Reports */}
      <div className="mb-4 w-full text-start">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--label-2)]">
          {isFa ? 'گزارش‌های سریع و ساختاریافته' : 'Quick structured reports'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(isFa
            ? [
                { label: 'گزارش هفتگی تمرین', prompt: 'گزارش هفتگی تمرین منو بده' },
                { label: 'گزارش تغذیه و کالری', prompt: 'گزارش تغذیه و کالری هفتگی منو بده' },
                { label: 'گزارش خواب و ریکاوری', prompt: 'گزارش خواب و ریکاوری منو بده' },
                { label: 'گزارش پیشرفت', prompt: 'گزارش پیشرفت هفتگی منو بده' },
              ]
            : [
                { label: 'Weekly training report', prompt: 'Give me my weekly report' },
                { label: 'Nutrition & energy', prompt: 'Give me my weekly calorie report' },
                { label: 'Sleep & recovery', prompt: 'Give me my sleep and recovery report' },
                { label: 'Progress summary', prompt: 'Give me my progress report' },
              ]
          ).map(item => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleSend?.(item.prompt)}
              className="flex items-center gap-2 rounded-2xl border border-indigo-500/15 bg-indigo-500/[0.06] px-3 py-2.5 text-start text-[11.5px] font-bold text-indigo-800 transition-all hover:bg-indigo-500/[0.12] active:scale-[0.98] dark:border-indigo-400/20 dark:text-indigo-200"
            >
              <Icon name="chartLine" style={{ fontSize: 13 }} />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Coach Brief Card */}
      {weeklyBrief && (
        <div className="mb-4 w-full text-start">
          <button
            type="button"
            onClick={() => handleSend(weeklyBrief.prompt)}
            className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-blue-600/12 via-indigo-500/8 to-sky-500/10 border border-blue-500/25 hover:border-blue-500/45 flex items-center justify-between gap-3 transition-all cursor-pointer active:scale-[0.99] shadow-2xs"
          >
            <div className="min-w-0">
              <div className="text-[10.5px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                {t("Weekly Coach Brief")}
              </div>
              <div className="text-[12.5px] font-black text-[var(--label)] mt-0.5 truncate">
                {isFa
                  ? `${formatDigits(weeklyBrief.sessions)} جلسه · ${formatDigits(weeklyBrief.totalSets)} ست کاری در ۷ روز اخیر`
                  : `${weeklyBrief.sessions} sessions · ${weeklyBrief.totalSets} working sets in last 7d`}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-blue-600 text-white text-[10.5px] font-black shrink-0">
              {t("Review")}
            </span>
          </button>
        </div>
      )}

      {/* Proactive Coaching Cards based on Live Telemetry */}
      {Array.isArray(proactiveCards) && proactiveCards.length > 0 && (
        <div className="mb-4 w-full space-y-2 text-start">
          {proactiveCards.map(card => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleSend(card.prompt)}
              className="w-full p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/25 hover:border-amber-500/45 flex items-center justify-between gap-3 transition-all cursor-pointer active:scale-[0.99]"
            >
              <div className="min-w-0">
                <div className="text-[12px] font-black text-[var(--label)] truncate">{card.title}</div>
                <div className="text-[11px] text-[var(--label-2)] truncate mt-0.5">{card.subtitle}</div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10.5px] font-black shrink-0">
                {t("Check")}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Hero Quick Prompts Grid */}
      <div className="w-full space-y-2 mb-6">
        <div className="flex items-center justify-between px-1 mb-1">
          <span className="text-[12px] font-black text-[var(--label-2)] uppercase tracking-wider flex items-center gap-1.5">
            <Icon name="sparkles" style={{ fontSize: 12 }} className="text-blue-500" />
            <span>{t("Quick Prompt Presets")}</span>
          </span>
          {isLiveWorkout && (
            <button
              type="button"
              onClick={() => setShowLibrarySheet(true)}
              className="px-2.5 py-1 rounded-xl bg-blue-500/10 hover:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-2xs"
            >
              <span>{isFa ? `بانک پرسش‌ها (${formatDigits(totalSpecialistPromptsCount)})` : 'Prompt Bank'}</span>
              <Icon name="chevronLeft" style={{ fontSize: 10 }} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 text-start">
          {(isLiveWorkout ? liveWorkoutShortcuts : primaryShortcuts).map(preset => {
            const title = preset.titleFa || preset.label
            const desc = preset.descFa || preset.desc || preset.promptFa
            const promptToSend = preset.promptFa || preset.prompt
            const badge = preset.badge

            return (
              <button
                key={preset.id}
                type="button"
                aria-label={['exercise_swap', 'swaps_now'].includes(preset.id)
                  ? (t("Quick exercise swap")) : undefined}
                onClick={() => handleShortcut ? handleShortcut(preset) : handleSend(promptToSend)}
                className="group relative flex flex-col justify-between p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-white via-white to-blue-50/50 dark:from-[#141522] dark:via-[#141522] dark:to-blue-950/25 border border-black/[0.06] dark:border-white/[0.08] hover:border-blue-400/60 dark:hover:border-blue-500/50 shadow-xs hover:shadow-md hover:shadow-blue-500/10 transition-all cursor-pointer active:scale-[0.98] text-start min-h-[112px] sm:min-h-[120px] overflow-hidden"
              >
                {/* Ambient Radial Accent */}
                <div
                  className="absolute -top-7 -end-7 w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/15 via-sky-400/10 to-transparent blur-lg group-hover:from-blue-500/25 group-hover:scale-125 transition-all duration-300 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top Row: Icon + Badge */}
                <div className="w-full flex items-center justify-between mb-2 z-10">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/15 to-sky-500/10 dark:from-blue-500/25 dark:to-sky-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                    <Icon name={preset.icon} style={{ fontSize: 16 }} />
                  </div>
                  {badge && (
                    <span className="text-[9.5px] font-black px-2 py-0.5 rounded-lg bg-blue-500/10 dark:bg-white/[0.06] text-blue-700 dark:text-blue-300 border border-blue-500/15 dark:border-white/5">
                      {badge}
                    </span>
                  )}
                </div>

                {/* Bottom Row: Title + Description */}
                <div className="w-full min-w-0 z-10">
                  <div className="text-[12.5px] sm:text-[13px] font-black text-[var(--label)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 leading-snug">
                    {title}
                  </div>
                  {desc && (
                    <div className="text-[10.5px] text-[var(--label-3)] line-clamp-2 leading-relaxed mt-0.5 font-medium">
                      {desc}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Specialized Prompt Bank Trigger Button (Positioned at bottom in idle/normal mode) */}
        {!isLiveWorkout && (
          <button
            type="button"
            onClick={() => setShowLibrarySheet(true)}
            className="w-full flex items-center justify-between p-3 rounded-2xl border border-blue-500/20 dark:border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-sky-500/5 to-indigo-500/10 hover:from-blue-500/15 hover:to-indigo-500/15 text-[var(--label)] shadow-2xs hover:shadow-xs active:scale-[0.99] transition-all cursor-pointer mt-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-blue-500/15 dark:bg-blue-500/25 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Icon name="sparkles" style={{ fontSize: 14 }} />
              </div>
              <div className="text-start min-w-0">
                <span className="text-[12.5px] font-black text-blue-700 dark:text-blue-300 block truncate">
                  {t("Specialist Prompt & Question Bank")}
                </span>
                <span className="text-[10.5px] text-[var(--label-3)] font-medium block truncate">
                  {t("Hypertrophy, biomechanics & diet scenarios")}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 ms-2">
              <span className="text-[10.5px] font-black px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 font-mono">
                {formatDigits(totalSpecialistPromptsCount)}
              </span>
              <Icon name="chevronLeft" style={{ fontSize: 13 }} className="text-blue-600 dark:text-blue-400" />
            </div>
          </button>
        )}
      </div>

    </div>
  )
}
