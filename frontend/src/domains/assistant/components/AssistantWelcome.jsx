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
}) {
  return (
    <div className="flex flex-col items-center justify-center pt-4 pb-6 text-center animate-fade-in">
      {/* Animated BioPod Vector Mark */}
      <div className="relative mb-3 flex items-center justify-center">
        <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-blue-500/20 via-sky-400/20 to-purple-500/20 blur-md animate-pulse" />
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
        <div className="flex items-center justify-between px-1">
          <span className="text-[11.5px] font-extrabold text-[var(--label-3)] uppercase tracking-wider flex items-center gap-1">
            <Icon name="sparkles" style={{ fontSize: 11 }} className="text-purple-500" />
            <span>{isFa ? 'پیشنهادهای سریع و پرکاربرد' : 'Quick Prompt Presets'}</span>
          </span>
          <button
            type="button"
            onClick={() => setShowLibrarySheet(true)}
            className="text-[11.5px] font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{isFa ? `بانک پرامپت‌ها (${formatDigits(totalSpecialistPromptsCount)})` : 'Prompt Bank'}</span>
            <Icon name="chevronLeft" style={{ fontSize: 10 }} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-start">
          {(isLiveWorkout ? liveWorkoutShortcuts : primaryShortcuts).map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSend(preset.promptFa)}
              className="p-3 rounded-2xl bg-white/95 dark:bg-[#151621]/95 hover:bg-purple-500/5 dark:hover:bg-purple-500/10 border border-black/[0.06] dark:border-white/[0.08] hover:border-purple-500/30 transition-all cursor-pointer group active:scale-[0.99] text-start shadow-2xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Icon name={preset.icon} style={{ fontSize: 15 }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-black text-[var(--label)] group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate">
                    {preset.titleFa}
                  </div>
                  <div className="text-[11px] text-[var(--label-3)] truncate mt-0.5 font-normal">
                    {preset.promptFa}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Primary Input Composer on Welcome Screen */}
      <div className="w-full">
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className="relative flex items-end gap-2 p-1.5 px-2 rounded-[22px] border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#181924]/95 backdrop-blur-xl shadow-lg shadow-black/[0.04] dark:shadow-black/40 focus-within:border-purple-500/50 transition-all"
        >
          <button
            type="button"
            onClick={() => setShowLibrarySheet(true)}
            className="w-9 h-9 rounded-xl text-[var(--label-3)] hover:text-purple-600 hover:bg-purple-500/10 transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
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

          {inputText.trim() ? (
            <button
              type="button"
              onClick={() => {
                handleSend()
                resetTextareaHeight()
              }}
              disabled={isLoading}
              className="w-9 h-9 rounded-xl bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30 transition-all cursor-pointer active:scale-90"
            >
              <Icon name="arrowUp" style={{ fontSize: 16 }} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowComingSoonModal(true)}
              className="w-9 h-9 rounded-xl text-[var(--label-3)] hover:text-purple-600 hover:bg-purple-500/10 transition-all flex items-center justify-center shrink-0 cursor-pointer"
              title={isFa ? 'ورودی صوتی (به‌زودی)' : 'Voice input (Coming soon)'}
            >
              <Icon name="mic" style={{ fontSize: 16 }} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
