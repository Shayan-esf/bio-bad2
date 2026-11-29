import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import ComingSoonView from '@shared/ui/ComingSoonView.jsx'
import { useAiAssistant } from '../hooks/useAiAssistant.js'
import AssistantHeader from './AssistantHeader.jsx'
import AssistantHud from './AssistantHud.jsx'
import AssistantWelcome from './AssistantWelcome.jsx'
import AssistantMessageList from './AssistantMessageList.jsx'
import AssistantComposer from './AssistantComposer.jsx'
import AssistantHistorySheet from './AssistantHistorySheet.jsx'
import AssistantPromptSheet from './AssistantPromptSheet.jsx'

export default function AiAssistantView() {
  const {
    nav,
    isFa,
    toast,
    timer,
    startRest,
    stopRest,
    adjustRest,
    pauseRest,
    resumeRest,
    activeWorkout,
    messages,
    inputText,
    quickSwap,
    resolveQuickSwap,
    pickQuickSwapTarget,
    handleShortcut,
    workoutLimit,
    resolveWorkoutLimit,
    isLoading,
    showHistorySheet,
    setShowHistorySheet,
    showLibrarySheet,
    setShowLibrarySheet,
    showComingSoonModal,
    setShowComingSoonModal,
    showEngineNotice,
    setShowEngineNotice,
    assistantStatus,
    isBetaRestricted,
    showBetaNoticeModal,
    setShowBetaNoticeModal,
    engineFeatures,
    librarySearch,
    setLibrarySearch,
    chatSessions,
    currentSessionId,
    copiedIndex,
    feedbackState,
    isSelectionMode,
    setIsSelectionMode,
    selectedSessionIds,
    setSelectedSessionIds,
    savedRoutineIndices,
    pinnedAdvice,
    setPinnedAdvice,
    handleTogglePinAdvice,
    isAdmin,
    activeModel,
    showModelDropdown,
    setShowModelDropdown,
    modelDropdownRef,
    scrollRef,
    handleChatScroll,
    inputRef,
    keyboardOffset,
    formatDigits,
    handleSaveToDayNote,
    isMessageSavedInNote,
    handleSaveAsRoutine,
    handleSelectModel,
    handleStop,
    handleSend,
    startNewChat,
    selectSession,
    toggleSelectSession,
    handleSelectAll,
    handleDeleteSelected,
    copyToClipboard,
    toggleFeedback,
    handleTextareaChange,
    filteredSpecialists,
    totalSpecialistPromptsCount,
    isLiveWorkout,
    currentExName,
    primaryShortcuts,
    liveWorkoutShortcuts,
  } = useAiAssistant()

  return (
    <div
      className="assistant-viewport relative flex h-dvh w-full flex-col overflow-hidden bg-[#f5f7fb] text-[var(--label)] dark:bg-[#09090b]"
      style={{ paddingBottom: keyboardOffset > 0 ? keyboardOffset : 'max(var(--native-kb, 0px), var(--sab, 0px))' }}
    >
      {/* 1. Atmospheric Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-sky-400/30 via-blue-500/20 to-transparent blur-3xl dark:from-blue-600/20 dark:via-cyan-600/15 dark:to-transparent" />
        <div className="absolute top-1/3 -left-28 w-96 h-96 rounded-full bg-gradient-to-tr from-blue-400/20 via-indigo-500/20 to-transparent blur-3xl dark:from-blue-900/20 dark:via-indigo-950/20 dark:to-transparent" />
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[32rem] h-64 rounded-full bg-gradient-to-t from-emerald-400/15 via-sky-300/10 to-transparent blur-3xl dark:from-blue-950/30 dark:to-transparent" />
      </div>

      {/* 2. Top Navigation Bar */}
      <AssistantHeader
        nav={nav}
        isFa={isFa}
        messages={messages}
        startNewChat={startNewChat}
        setIsSelectionMode={setIsSelectionMode}
        setSelectedSessionIds={setSelectedSessionIds}
        setShowHistorySheet={setShowHistorySheet}
        isAdmin={isAdmin}
        betaMode={assistantStatus?.betaMode}
        modelDropdownRef={modelDropdownRef}
        showModelDropdown={showModelDropdown}
        setShowModelDropdown={setShowModelDropdown}
        activeModel={activeModel}
        handleSelectModel={handleSelectModel}
      />

      {/* Live Rest Timer & Active Workout HUD Banner */}
      {messages.length > 0 && (
        <AssistantHud
          isFa={isFa}
          timer={timer}
          formatDigits={formatDigits}
          adjustRest={adjustRest}
          resumeRest={resumeRest}
          pauseRest={pauseRest}
          stopRest={stopRest}
          activeWorkout={activeWorkout}
          startRest={startRest}
          nav={nav}
          pinnedAdvice={pinnedAdvice}
          setPinnedAdvice={setPinnedAdvice}
          toast={toast}
        />
      )}

      {/* 3. Main Chat Scroll View */}
      <main
        ref={scrollRef}
        onScroll={handleChatScroll}
        dir={isFa ? 'rtl' : 'ltr'}
        className="relative z-10 mx-auto min-h-0 w-full max-w-4xl flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-4"
      >
        {messages.length === 0 ? (
          <AssistantWelcome
            isFa={isFa}
            isLiveWorkout={isLiveWorkout}
            currentExName={currentExName}
            timer={timer}
            liveWorkoutShortcuts={liveWorkoutShortcuts}
            primaryShortcuts={primaryShortcuts}
            handleSend={handleSend}
            handleShortcut={handleShortcut}
            setShowLibrarySheet={setShowLibrarySheet}
            totalSpecialistPromptsCount={totalSpecialistPromptsCount}
            formatDigits={formatDigits}
            isBetaRestricted={isBetaRestricted}
            setShowBetaNoticeModal={setShowBetaNoticeModal}
          />
        ) : (
          <AssistantMessageList
            messages={messages}
            isFa={isFa}
            formatDigits={formatDigits}
            handleSaveAsRoutine={handleSaveAsRoutine}
            savedRoutineIndices={savedRoutineIndices}
            nav={nav}
            handleTogglePinAdvice={handleTogglePinAdvice}
            pinnedAdvice={pinnedAdvice}
            handleSaveToDayNote={handleSaveToDayNote}
            isMessageSavedInNote={isMessageSavedInNote}
            copyToClipboard={copyToClipboard}
            copiedIndex={copiedIndex}
            toggleFeedback={toggleFeedback}
            feedbackState={feedbackState}
            handleSend={handleSend}
            isLoading={isLoading}
            onRetry={() => handleSend(null, true)}
          />
        )}
      </main>

      {quickSwap && (
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-wrap items-center gap-2 px-4 pb-2" dir={isFa ? 'rtl' : 'ltr'}>
          {quickSwap.target && (
            <button type="button" className="btn primary" onClick={() => resolveQuickSwap(true)}>
              {isFa ? 'بله، جایگزین پیشنهاد بده' : 'Yes, suggest a replacement'}
            </button>
          )}
          {quickSwap.options.length > 0 && (
            <select className="max-w-full rounded-lg bg-[var(--surface-2)] p-2 text-sm"
              aria-label={isFa ? 'حرکت‌های برنامهٔ امروز' : 'Exercises in today’s plan'}
              value="" onChange={event => pickQuickSwapTarget(quickSwap.options[Number(event.target.value)])}>
              <option value="" disabled>{isFa ? 'انتخاب حرکت از برنامهٔ امروز' : 'Choose from today’s plan'}</option>
              {quickSwap.options.map((option, index) => (
                <option key={index} value={index}>{option.routineName} · {option.name}</option>
              ))}
            </select>
          )}
          <button type="button" className="btn" onClick={() => resolveQuickSwap(false)}>
            {isFa ? 'لغو' : 'Cancel'}
          </button>
        </div>
      )}
      {workoutLimit && (
        <div className="relative z-10 mx-auto flex w-full max-w-4xl gap-2 px-4 pb-2" dir={isFa ? 'rtl' : 'ltr'}>
          <button type="button" className="btn primary" onClick={() => resolveWorkoutLimit(true)}>{isFa ? 'تأیید و ذخیره' : 'Confirm and save'}</button>
          <button type="button" className="btn" onClick={() => resolveWorkoutLimit(false)}>{isFa ? 'لغو' : 'Cancel'}</button>
        </div>
      )}
      {/* 4. Bottom Composer Dock */}
      <AssistantComposer
        isFa={isFa}
        setShowLibrarySheet={setShowLibrarySheet}
        inputRef={inputRef}
        inputText={inputText}
        handleTextareaChange={handleTextareaChange}
        handleSend={handleSend}
        isLoading={isLoading}
        handleStop={handleStop}
      />

      {/* 5. History & Archive Sheet */}
      <AssistantHistorySheet
        show={showHistorySheet}
        onClose={() => {
          setShowHistorySheet(false)
          setIsSelectionMode(false)
          setSelectedSessionIds([])
        }}
        isSelectionMode={isSelectionMode}
        setIsSelectionMode={setIsSelectionMode}
        selectedSessionIds={selectedSessionIds}
        setSelectedSessionIds={setSelectedSessionIds}
        handleSelectAll={handleSelectAll}
        chatSessions={chatSessions}
        formatDigits={formatDigits}
        isFa={isFa}
        handleDeleteSelected={handleDeleteSelected}
        selectSession={selectSession}
        toggleSelectSession={toggleSelectSession}
        currentSessionId={currentSessionId}
        startNewChat={startNewChat}
      />

      {/* 6. Prompt Bank Sheet */}
      <AssistantPromptSheet
        show={showLibrarySheet}
        onClose={() => {
          setShowLibrarySheet(false)
          setLibrarySearch('')
        }}
        isFa={isFa}
        formatDigits={formatDigits}
        totalSpecialistPromptsCount={totalSpecialistPromptsCount}
        librarySearch={librarySearch}
        setLibrarySearch={setLibrarySearch}
        filteredSpecialists={filteredSpecialists}
        handleSend={handleSend}
      />

      {/* 7. Modern Interactive Voice Assistant Coming Soon Modal */}
      {showComingSoonModal && (
        <div
          onClick={() => setShowComingSoonModal(false)}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-in"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={e => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[28px] p-5 sm:p-6 bg-white/95 dark:bg-[#12131d]/95 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.12] shadow-2xl shadow-blue-900/10 dark:shadow-black/60 text-center overflow-hidden"
            dir={isFa ? 'rtl' : 'ltr'}
          >
            {/* Ambient Radial Accent */}
            <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-gradient-to-br from-blue-500/25 via-sky-400/20 to-transparent blur-2xl pointer-events-none" aria-hidden="true" />
            <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-gradient-to-tr from-indigo-500/20 via-blue-500/15 to-transparent blur-2xl pointer-events-none" aria-hidden="true" />

            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => setShowComingSoonModal(false)}
              className="absolute top-3.5 end-3.5 w-8 h-8 rounded-full bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.1] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer active:scale-90 z-20"
              aria-label={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" style={{ fontSize: 13 }} />
            </button>

            {/* Glowing Hero Vector / Soundwave Capsule */}
            <div className="relative mx-auto mb-3.5 w-16 h-16 flex items-center justify-center z-10">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 opacity-25 blur-md animate-pulse" />
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-500/20 via-sky-500/15 to-indigo-500/20 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-inner">
                <Icon name="mic" style={{ fontSize: 26 }} />
              </div>
            </div>

            {/* Release Badge */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-[10.5px] font-black mb-2 z-10 relative">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping inline-block" />
              <span>{isFa ? 'فاز بعدی توسعه • دستیار صوتی تعاملی' : 'Upcoming Release • Interactive Voice'}</span>
            </div>

            {/* Title & Description */}
            <h3 className="text-[16px] sm:text-[17px] font-black text-[var(--label)] mb-1.5 tracking-tight z-10 relative">
              {isFa ? 'مربی صوتی هوشمند بیوپاد' : 'BioPad AI Voice Coach'}
            </h3>
            <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed mb-4 font-normal z-10 relative">
              {isFa
                ? 'امکان مکالمه بدون دست حین اجرای ست‌ها، ثبت خودکار وزنه‌ها و دریافت نکات اصلاح فرم با صدای زنده مربی در دست آماده‌سازی نهایی است.'
                : 'Hands-free voice recognition for set logging, form cues, and real-time exercise swaps without touching your phone.'}
            </p>

            {/* Feature Highlights */}
            <div className="space-y-2 mb-4 text-start z-10 relative">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06]">
                <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Icon name="mic" style={{ fontSize: 14 }} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-bold text-[var(--label)]">
                    {isFa ? 'تشخیص گفتار و اصطلاحات بدنسازی' : 'Gym Slang Recognition'}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] truncate">
                    {isFa ? 'فهم دقیق نام حرکات و مکالمه روان فارسی' : 'Understands workout terms and exercise names'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06]">
                <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Icon name="speaker" style={{ fontSize: 14 }} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-bold text-[var(--label)]">
                    {isFa ? 'شمارش صوتی زمان استراحت' : 'Rest Timer Audio Cues'}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] truncate">
                    {isFa ? 'اعلام پایان تایمر و ریتم تنفس حین تمرین' : 'Audio countdown and breathing rhythm'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06]">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Icon name="sparkles" style={{ fontSize: 14 }} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-bold text-[var(--label)]">
                    {isFa ? 'فرمان صوتی جایگزینی حرکات' : 'Voice-Activated Exercise Swaps'}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] truncate">
                    {isFa ? 'درخواست آنی حرکت معادل برای دستگاه اشغال' : 'Instant alternatives when gym machines are busy'}
                  </div>
                </div>
              </div>
            </div>

            {/* Development Progress Indicator */}
            <div className="mb-4 p-2.5 rounded-xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/15 flex items-center justify-between text-[11px] z-10 relative">
              <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300 font-bold">
                <Icon name="clock" style={{ fontSize: 12 }} />
                <span>{isFa ? 'پیشرفت توسعه موتور صوتی:' : 'Voice Engine Progress:'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 rounded-full bg-blue-500/20 overflow-hidden">
                  <div className="w-[85%] h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full" />
                </div>
                <span className="font-mono font-black text-blue-600 dark:text-blue-400 text-[10.5px]">
                  {formatDigits(85)}٪
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={() => setShowComingSoonModal(false)}
              className="w-full py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-blue-700 hover:from-blue-500 hover:to-sky-500 text-white font-extrabold text-[13px] cursor-pointer shadow-lg shadow-blue-600/25 active:scale-[0.98] transition-all z-10 relative"
            >
              {isFa ? 'متوجه شدم، منتظرم' : 'Got it, can’t wait!'}
            </button>
          </div>
        </div>
      )}

      {/* 8. AI Engine Release Notice: shown in place of a reply while the engine isn't finished */}
      {showEngineNotice && (
        <ComingSoonView
          isOverlay
          title="دستیار هوشمند بیوپاد"
          subtitle="پاسخ‌دهندهٔ هوشمند در حال آموزش روی داده‌های تمرین، تغذیه و خواب است و به‌زودی در چت فعال می‌شود."
          badgeText="به زودی تکمیل می‌شود • شمارش معکوس انتشار"
          features={engineFeatures}
          onClose={() => setShowEngineNotice(false)}
        />
      )}

      {/* 9. AI Engine Beta Mode Notice */}
      {showBetaNoticeModal && (
        <ComingSoonView
          isOverlay
          title={isFa ? 'دستیار هوشمند بیوپاد (فاز آزمایشی بتا)' : 'BioPad AI Assistant (Private Beta)'}
          subtitle={
            isFa
              ? 'دستیار هوشمند در حال حاضر در فاز آزمایشی خصوصی (Beta) قرار دارد. دسترسی به این قابلیت فعلاً به مدیران سیستم و کاربران آزمایشی منتخب محدود است و به زودی برای تمامی ورزشکاران فعال خواهد شد.'
              : 'The AI Assistant is currently in private beta testing. Access is restricted to system administrators and designated beta testers.'
          }
          badgeText={isFa ? 'فاز آزمایشی خصوصی • Private Beta' : 'Private Beta Testing'}
          features={[
            {
              icon: 'shield',
              titleFa: 'دسترسی محدود آزمایشی',
              titleEn: 'Limited Beta Access',
              descFa: 'این قابلیت در حال ارزیابی کیفیت پاسخ‌ها و سنجش مدل‌های هوش مصنوعی است.',
              descEn: 'Testing model safety and real-time inference quality.'
            },
            {
              icon: 'users',
              titleFa: 'درخواست دسترسی بتا',
              titleEn: 'Request Beta Access',
              descFa: 'در صورت نیاز به بررسی بتا، با مدیر سیستم جهت افزودن شناسه کاربری‌تان هماهنگ فرمایید.',
              descEn: 'Contact your administrator to add your user ID to the beta whitelist.'
            }
          ]}
          onClose={() => setShowBetaNoticeModal(false)}
        />
      )}
    </div>
  )
}
