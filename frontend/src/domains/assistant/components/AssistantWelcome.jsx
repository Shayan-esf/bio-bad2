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
  setShowLibrarySheet,
  totalSpecialistPromptsCount,
  formatDigits,
  inputText,
  handleTextareaChange,
  resetTextareaHeight,
  inputRef,
  isLoading,
  setShowComingSoonModal,
  isBetaRestricted,
  setShowBetaNoticeModal,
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
        {isFa ? 'دستیار ورزشی و مربی هوشمند بیوپاد' : 'BioPad AI Athletic Assistant'}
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
                {isFa ? 'دستیار در فاز آزمایشی خصوصی (بتا) است' : 'AI Assistant is in Private Beta'}
              </div>
              <div className="text-[10.5px] text-amber-700/80 dark:text-amber-300/80 truncate">
                {isFa ? 'دسترسی فعلاً به مدیران سیستم و کاربران مجاز آزمایشی محدود است' : 'Access limited to admins and authorized testers'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBetaNoticeModal && setShowBetaNoticeModal(true)}
            className="text-[11px] font-bold text-amber-800 dark:text-amber-300 underline shrink-0 cursor-pointer"
          >
            {isFa ? 'اطلاعات بیشتر' : 'Details'}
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
                {isFa ? 'تمرین زنده فعال' : 'Active Live Workout'}
              </span>
              <span className="text-[12.5px] font-extrabold text-[var(--label)] truncate block">
                {currentExName || (isFa ? 'تمرین در جریان است' : 'Workout in progress')}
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

      {/* Hero Quick Prompts Grid */}
      <div className="w-full space-y-2 mb-6">
        <div className="flex items-center justify-between px-1 mb-1">
          <span className="text-[12px] font-black text-[var(--label-2)] uppercase tracking-wider flex items-center gap-1.5">
            <Icon name="sparkles" style={{ fontSize: 12 }} className="text-blue-500" />
            <span>{isFa ? 'پیشنهادهای سریع و پرکاربرد' : 'Quick Prompt Presets'}</span>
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
                onClick={() => handleSend(promptToSend)}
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
                    <div className="text-[10.5px] text-[var(--label-3)] line-clamp-1 mt-0.5 font-medium">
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
                  {isFa ? 'بانک پرسش‌ها و پرامپت‌های تخصصی مربی' : 'Specialist Prompt & Question Bank'}
                </span>
                <span className="text-[10.5px] text-[var(--label-3)] font-medium block truncate">
                  {isFa ? 'مجموعه سناریوهای هایپرتروفی، بیومکانیک و رژیم' : 'Hypertrophy, biomechanics & diet scenarios'}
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

      {/* Primary Input Composer on Welcome Screen */}
      <div className="w-full">
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className="relative flex items-end gap-2 p-1.5 px-2 rounded-[22px] border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#181924]/95 backdrop-blur-xl shadow-lg shadow-black/[0.04] dark:shadow-black/40 focus-within:border-blue-500/50 transition-all"
        >
          <button
            type="button"
            onClick={() => setShowLibrarySheet(true)}
            className="w-9 h-9 rounded-xl text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10 transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
            title={isFa ? 'بانک پرامپت‌های تخصصی' : 'Prompt library'}
          >
            <Icon name="sparkles" style={{ fontSize: 16 }} />
          </button>

          <textarea
            ref={inputRef}
            rows={1}
            value={inputText}
            onChange={handleTextareaChange}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
                resetTextareaHeight()
              }
            }}
            placeholder={isFa ? 'سوال ورزشی، رژیم غذایی یا درخواست برنامه...' : 'Ask about exercises, workouts, or diet...'}
            className="flex-1 max-h-36 py-2 px-1 text-[13.5px] bg-transparent text-[var(--label)] placeholder:text-[var(--label-3)] border-0 focus:outline-none resize-none leading-relaxed font-medium"
            dir={isFa ? 'rtl' : 'ltr'}
          />

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setShowComingSoonModal(true)}
              className="w-9 h-9 rounded-xl text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10 transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
              title={isFa ? 'ورودی صوتی و مربی تعاملی (به‌زودی)' : 'Voice input (Coming soon)'}
            >
              <Icon name="mic" style={{ fontSize: 16 }} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (inputText.trim()) {
                  handleSend()
                  resetTextareaHeight()
                }
              }}
              disabled={!inputText.trim() || isLoading}
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                inputText.trim()
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/30 cursor-pointer active:scale-90'
                  : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-3)] opacity-40 cursor-default'
              }`}
              title={isFa ? 'ارسال پیام' : 'Send message'}
            >
              <Icon name="arrowUp" style={{ fontSize: 16 }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
