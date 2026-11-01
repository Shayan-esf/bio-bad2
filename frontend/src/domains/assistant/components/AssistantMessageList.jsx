import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { FormattedAssistantMessage } from './FormattedAssistantMessage.jsx'
import { AssistantExerciseCard } from './AssistantExerciseCard.jsx'

export default function AssistantMessageList({
  messages,
  isFa,
  formatDigits,
  handleSaveAsRoutine,
  savedRoutineIndices,
  nav,
  toast,
  handleTogglePinAdvice,
  pinnedAdvice,
  handleSaveToDayNote,
  isMessageSavedInNote,
  copyToClipboard,
  copiedIndex,
  toggleFeedback,
  feedbackState,
  handleSend,
  isLoading,
  scrollEndRef,
}) {
  return (
    <div className="flex flex-col gap-4">
      {messages.map((msg, index) => {
        const isUser = msg.role === 'user'

        return (
          <div
            key={msg.id || index}
            className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[94%] sm:max-w-[85%] ${
              isUser ? 'ms-auto' : 'me-auto'
            } animate-fade-in`}
          >
            {/* Message Bubble Container */}
            <div
              className={`relative p-3.5 sm:p-4 rounded-[22px] text-start shadow-xs transition-all ${
                isUser
                  ? 'bg-purple-600 text-white rounded-ee-sm shadow-purple-600/20'
                  : 'bg-white/95 dark:bg-[#151621]/95 text-[var(--label)] border border-black/[0.06] dark:border-white/[0.08] rounded-es-sm backdrop-blur-md shadow-sm'
              }`}
            >
              {isUser ? (
                <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap font-medium">
                  {msg.content}
                </p>
              ) : (
                <div className="space-y-3">
                  {/* Rich Formatted Assistant Markdown Body */}
                  <FormattedAssistantMessage
                    text={msg.content}
                    exercises={msg.structured?.exercises}
                    isFa={isFa}
                  />

                  {/* Structured Matched Exercises interactive cards carousel */}
                  {Array.isArray(msg.structured?.exercises) && msg.structured.exercises.length > 0 && (
                    <div className="pt-2 border-t border-black/[0.04] dark:border-white/[0.06] space-y-1.5">
                      <div className="text-[11px] font-black text-purple-600 dark:text-purple-400 flex items-center gap-1">
                        <Icon name="dumbbell" style={{ fontSize: 11 }} />
                        <span>{isFa ? 'حرکات تشخیص‌داده‌شده در پاسخ:' : 'Detected Exercises:'}</span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {msg.structured.exercises.map((item, exIdx) => (
                          <AssistantExerciseCard key={exIdx} item={item} isFa={isFa} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Workout Routine Generation Action Ribbon */}
                  {Array.isArray(msg.structured?.exercises) && msg.structured.exercises.length >= 2 && (
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveAsRoutine(msg.structured.exercises, index)}
                        className={`px-3 py-1.5 rounded-xl text-[11.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          savedRoutineIndices.includes(index)
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white active:scale-95'
                        }`}
                      >
                        <Icon name={savedRoutineIndices.includes(index) ? 'check' : 'plus'} style={{ fontSize: 12 }} />
                        <span>
                          {savedRoutineIndices.includes(index)
                            ? (isFa ? 'برنامه به روتین‌ها اضافه شد' : 'Added to Routines')
                            : (isFa ? 'ذخیره کل حرکات به‌عنوان روتین تمرینی' : 'Save all as Workout Routine')}
                        </span>
                      </button>

                      {savedRoutineIndices.includes(index) && (
                        <button
                          type="button"
                          onClick={() => nav('/plan')}
                          className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                        >
                          {isFa ? 'مشاهده در برنامه' : 'View in Plan'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Micro Action Bar under Assistant Messages */}
            {!isUser && (
              <div className="flex items-center gap-1 mt-1 px-1 text-[11px] text-[var(--label-3)]">
                {/* Pin Tip / Advice Action */}
                <button
                  type="button"
                  onClick={() => handleTogglePinAdvice(msg.content)}
                  className={`p-1 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer ${
                    pinnedAdvice?.text === msg.content ? 'text-amber-500' : 'text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                  title={isFa ? 'پین کردن نکته به بالای صفحه' : 'Pin advice to top'}
                >
                  <Icon name="pin" style={{ fontSize: 11 }} />
                </button>

                {/* Save to Daily Notes */}
                <button
                  type="button"
                  onClick={() => handleSaveToDayNote(msg.content)}
                  className="p-1 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                  title={isFa ? 'افزودن به یادداشت روزانه امروز' : 'Save to today note'}
                >
                  <Icon name={isMessageSavedInNote(msg.content) ? 'check' : 'calendar'} style={{ fontSize: 11 }} />
                </button>

                {/* Copy Text */}
                <button
                  type="button"
                  onClick={() => copyToClipboard(msg.content, index)}
                  className="p-1 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                  title={isFa ? 'کپی متن پاسخ' : 'Copy answer'}
                >
                  <Icon name={copiedIndex === index ? 'check' : 'copy'} style={{ fontSize: 11 }} />
                </button>

                {/* Helpful Feedback thumbs up / down */}
                <div className="flex items-center gap-0.5 ms-1 border-s border-black/[0.06] dark:border-white/[0.08] ps-1">
                  <button
                    type="button"
                    onClick={() => toggleFeedback(index, 'up')}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      feedbackState[index] === 'up'
                        ? 'text-emerald-500 bg-emerald-500/10'
                        : 'text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon name="thumbUp" style={{ fontSize: 11 }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFeedback(index, 'down')}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      feedbackState[index] === 'down'
                        ? 'text-rose-500 bg-rose-500/10'
                        : 'text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon name="thumbDown" style={{ fontSize: 11 }} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}

      {/* Real-time Streaming Pulse Indicator */}
      {isLoading && (
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/95 dark:bg-[#151621]/95 border border-black/[0.06] dark:border-white/[0.08] w-fit shadow-xs animate-pulse">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-[11.5px] font-bold text-purple-600 dark:text-purple-400">
            {isFa ? 'مربی در حال تحلیل و پاسخ‌گویی...' : 'Coach is analyzing...'}
          </span>
        </div>
      )}

      <div ref={scrollEndRef} className="h-2" />
    </div>
  )
}
