import React from 'react'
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
    isLoading,
    showHistorySheet,
    setShowHistorySheet,
    showLibrarySheet,
    setShowLibrarySheet,
    showComingSoonModal,
    setShowComingSoonModal,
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
    pinnedNoteIndices,
    pinnedAdvice,
    setPinnedAdvice,
    handleTogglePinAdvice,
    isAdmin,
    activeModel,
    showModelDropdown,
    setShowModelDropdown,
    modelDropdownRef,
    scrollRef,
    scrollEndRef,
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
    resetTextareaHeight,
    filteredSpecialists,
    totalSpecialistPromptsCount,
    isLiveWorkout,
    currentExName,
    primaryShortcuts,
    liveWorkoutShortcuts,
  } = useAiAssistant()

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col bg-[#f5f7fb] dark:bg-[#09090b] text-[var(--label)] overflow-x-hidden select-none">
      {/* 1. Atmospheric Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-sky-400/30 via-blue-500/20 to-transparent blur-3xl dark:from-blue-600/20 dark:via-cyan-600/15 dark:to-transparent" />
        <div className="absolute top-1/3 -left-28 w-96 h-96 rounded-full bg-gradient-to-tr from-purple-400/25 via-indigo-500/20 to-transparent blur-3xl dark:from-purple-900/25 dark:via-indigo-950/20 dark:to-transparent" />
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[32rem] h-64 rounded-full bg-gradient-to-t from-emerald-400/15 via-sky-300/10 to-transparent blur-3xl dark:from-blue-950/30 dark:to-transparent" />
      </div>

      {/* 2. Top Navigation Bar */}
      <AssistantHeader
        nav={nav}
        isFa={isFa}
        formatDigits={formatDigits}
        chatSessions={chatSessions}
        messages={messages}
        startNewChat={startNewChat}
        setIsSelectionMode={setIsSelectionMode}
        setSelectedSessionIds={setSelectedSessionIds}
        setShowHistorySheet={setShowHistorySheet}
        isAdmin={isAdmin}
        modelDropdownRef={modelDropdownRef}
        showModelDropdown={showModelDropdown}
        setShowModelDropdown={setShowModelDropdown}
        activeModel={activeModel}
        handleSelectModel={handleSelectModel}
      />

      {/* Header Spacer */}
      <div className="w-full shrink-0 pointer-events-none" style={{ height: 'calc(var(--sat, 0px) + 57px)' }} aria-hidden="true" />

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
      <main ref={scrollRef} className={`relative z-10 flex-1 overflow-y-auto px-4 pt-4 ${messages.length === 0 ? 'pb-24' : 'pb-36'} max-w-2xl w-full mx-auto`}>
        {messages.length === 0 ? (
          <AssistantWelcome
            isFa={isFa}
            isLiveWorkout={isLiveWorkout}
            currentExName={currentExName}
            timer={timer}
            liveWorkoutShortcuts={liveWorkoutShortcuts}
            primaryShortcuts={primaryShortcuts}
            handleSend={handleSend}
            setShowLibrarySheet={setShowLibrarySheet}
            totalSpecialistPromptsCount={totalSpecialistPromptsCount}
            formatDigits={formatDigits}
            inputText={inputText}
            handleTextareaChange={handleTextareaChange}
            resetTextareaHeight={resetTextareaHeight}
            inputRef={inputRef}
            isLoading={isLoading}
            setShowComingSoonModal={setShowComingSoonModal}
          />
        ) : (
          <AssistantMessageList
            messages={messages}
            isFa={isFa}
            formatDigits={formatDigits}
            handleSaveAsRoutine={handleSaveAsRoutine}
            savedRoutineIndices={savedRoutineIndices}
            nav={nav}
            toast={toast}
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
            scrollEndRef={scrollEndRef}
          />
        )}
      </main>

      {/* 4. Bottom Composer Dock */}
      {messages.length > 0 && (
        <AssistantComposer
          keyboardOffset={keyboardOffset}
          isFa={isFa}
          setShowLibrarySheet={setShowLibrarySheet}
          inputRef={inputRef}
          inputText={inputText}
          handleTextareaChange={handleTextareaChange}
          handleSend={handleSend}
          isLoading={isLoading}
          handleStop={handleStop}
        />
      )}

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

      {/* 7. Coming Soon Service Announcement Modal */}
      {showComingSoonModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-sm bg-white dark:bg-[#141522] rounded-3xl p-5 shadow-2xl border border-black/[0.08] dark:border-white/[0.12] text-center">
            <ComingSoonView
              badge={isFa ? 'به‌زودی' : 'Coming Soon'}
              title={isFa ? 'ورودی صوتی و دستیار تعاملی' : 'Voice Input & Interactive Coach'}
              desc={isFa ? 'امکان صحبت صوتی مستقیم با هوش مصنوعی و دریافت فیدبک صوتی حین اجرای ست‌ها در فاز بعدی فعال می‌شود.' : 'Direct audio interaction and live voice cues during workout sets will launch in the upcoming release.'}
              features={[
                { icon: 'mic', label: isFa ? 'تشخیص صوت فارسی و نام حرکات' : 'Persian Voice & Exercise Cues' },
                { icon: 'sound', label: isFa ? 'فیدبک صوتی آنی حین استراحت' : 'Instant Audio Cues in Rest Periods' },
              ]}
            />
            <button
              type="button"
              onClick={() => setShowComingSoonModal(false)}
              className="w-full mt-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[12.5px] cursor-pointer transition-all active:scale-95"
            >
              {isFa ? 'متوجه شدم' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
