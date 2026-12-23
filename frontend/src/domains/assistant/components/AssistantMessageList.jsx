import { t } from '@shared/lib/i18n/i18n.js'
import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { FormattedAssistantMessage } from './FormattedAssistantMessage.jsx'
import { AssistantExerciseCard } from './AssistantExerciseCard.jsx'
import { AssistantProgramAnalysisCard } from './AssistantProgramAnalysisCard.jsx'
import { AssistantWorkoutAnalysisCard } from './AssistantWorkoutAnalysisCard.jsx'
import { AssistantReportCard } from './AssistantReportCard.jsx'
import { AssistantStagedFlow } from './AssistantStagedFlow.jsx'
import { StructuredBlocksRenderer } from './StructuredBlocksRenderer.jsx'

function WorkoutHistoryCard({ data, isFa }) {
  const [showAll, setShowAll] = useState(false)
  const items = data?.items || []
  const visibleItems = showAll ? items : items.slice(0, 4)

  return (
    <section className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white/70 dark:border-white/[0.08] dark:bg-white/[0.03]">
      <header className="flex items-start gap-3 border-b border-black/[0.06] px-3.5 py-3 dark:border-white/[0.08]">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <Icon name="chartLine" style={{ fontSize: 15 }} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-extrabold leading-5 text-[var(--label)]">{data.title}</h3>
          <p className="mt-0.5 text-[11px] text-[var(--label-3)]">{data.subtitle}</p>
        </div>
      </header>

      <ol className="divide-y divide-black/[0.05] px-3 dark:divide-white/[0.06]">
        {visibleItems.map((item, index) => (
          <li key={index} className="py-2.5">
            <div className="flex items-start gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-black/[0.04] text-[10px] font-bold text-[var(--label-2)] dark:bg-white/[0.06]">
                {isFa ? new Intl.NumberFormat('fa-IR').format(index + 1) : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                  <span className="text-xs font-bold leading-5 text-[var(--label)]">{item.name}</span>
                  {item.date && <time className="text-[10px] text-[var(--label-3)]">{item.date}</time>}
                </div>
                {item.sets.length ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {item.sets.map((set, setIndex) => (
                      <span key={setIndex} className="rounded-lg bg-blue-500/[0.07] px-2 py-1 text-[10.5px] font-medium text-[var(--label-2)]">{set}</span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-0.5 text-[10.5px] text-[var(--label-3)]">
                    {t("No sets have been logged for this exercise yet.")}
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>

      {items.length > 4 && (
        <button type="button" onClick={() => setShowAll(value => !value)}
          className="flex min-h-10 w-full items-center justify-center gap-1 border-t border-black/[0.06] px-3 text-xs font-bold text-blue-700 hover:bg-blue-500/[0.04] dark:border-white/[0.08] dark:text-blue-300">
          <span>{showAll
            ? (t("Show fewer"))
            : (isFa ? 'نمایش همهٔ حرکات (' + new Intl.NumberFormat('fa-IR').format(items.length) + ')' : 'Show all ' + items.length + ' exercises')}</span>
          <Icon name={showAll ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
        </button>
      )}
      <footer className="border-t border-black/[0.05] px-3.5 py-2 text-[10px] text-[var(--label-3)] dark:border-white/[0.07]">
        {data.source}
      </footer>
    </section>
  )
}

function getReplyPreview(text) {
  const normalized = String(text || '').trim()
  if (normalized.length <= 320) return null
  const firstParagraph = normalized.split(/\n\s*\n/)[0]?.trim()
  if (firstParagraph && firstParagraph.length >= 35 && firstParagraph.length < normalized.length) return firstParagraph
  const boundary = normalized.lastIndexOf(' ', 280)
  return normalized.slice(0, boundary > 180 ? boundary : 280).trim()
}

function formatUpdatedAt(value, isFa) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(isFa ? 'fa-IR' : undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

const messageStatus = {
  failed: ['دریافت پاسخ کامل نشد.', 'The reply could not be completed.'],
  stopped: ['دریافت پاسخ متوقف شد.', 'Reply stopped.'],
  unavailable: ['دستیار فعلاً نمی‌تواند به این سؤال پاسخ دهد.', 'The assistant cannot answer this question right now.'],
  quota: ['سهمیه پیام‌های امروز تمام شده است.', 'You’ve reached today’s message limit.'],
  signin: ['برای استفاده از دستیار وارد حساب خود شوید.', 'Sign in to use the assistant.'],
  restricted: ['دسترسی به دستیار در مرحله بتای خصوصی محدود است.', 'Access is limited during the private beta.'],
}

export default function AssistantMessageList({
  messages,
  isFa,
  formatDigits,
  handleSaveAsRoutine,
  savedRoutineIndices,
  nav,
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
  onRetry,
  startRest,
  handleAiAction,
}) {
  return (
    <div className="flex flex-col gap-4">
      {messages.map((msg, index) => {
        const isUser = msg.role === 'user'
        const messageId = msg.id || index
        const isComplete = !isUser && (!msg.status || msg.status === 'complete')
        const status = messageStatus[msg.status]
        const canRetry = index === messages.length - 1 && ['failed', 'stopped', 'unavailable'].includes(msg.status)
        const { metrics, suggestions, action, guardrailAlerts, provider } = msg.structured || {}
        const workoutHistory = msg.structured?.workoutHistory
        const workoutAnalysis = msg.structured?.workoutAnalysis
        const replyPreview = !isUser && isComplete && !workoutHistory ? getReplyPreview(msg.content) : null
        const dataSource = msg.structured?.dataSource || msg.structured?.source
        const dataUpdatedAt = formatUpdatedAt(msg.structured?.dataUpdatedAt || msg.structured?.lastUpdated, isFa)
        const dataStatus = msg.structured?.dataStatus
        const showLocal = typeof provider === 'string' && provider.startsWith('local-')
        const hasAction = typeof action?.label === 'string' && /^\/[a-z0-9][a-z0-9/-]*$/i.test(action.route)


        return (
          <div
            key={msg.id || index}
            className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0 max-w-[92%] sm:max-w-[84%] ${
              isUser ? 'ms-auto' : 'me-auto'
            } animate-fade-in`}
          >
            {/* Message Bubble Container */}
            <div
              className={`relative min-w-0 max-w-full wrap-anywhere p-3.5 sm:p-4 rounded-[22px] text-start shadow-xs transition-all ${
                isUser
                  ? 'bg-blue-600 text-white rounded-ee-sm shadow-blue-600/20'
                  : 'bg-white/95 dark:bg-[#151621]/95 text-[var(--label)] border border-black/[0.06] dark:border-white/[0.08] rounded-es-sm backdrop-blur-md shadow-sm'
              }`}
            >
              {isUser ? (
                <p dir="auto" className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {msg.content}
                </p>
              ) : (
                <div className="space-y-3">
                  {isComplete && showLocal && (
                    <p className="text-xs text-[var(--label-2)]">{t("Answer from the built-in guide")}</p>
                  )}
                  {msg.status === 'streaming' && (
                    <p className="text-xs text-[var(--label-2)] flex items-center gap-1.5">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                      <span>{msg.stageLabel || t("Receiving reply…")}</span>
                    </p>
                  )}
                  {status && (
                    <div role={canRetry ? 'status' : undefined} className="space-y-2 text-sm">
                      <p className="font-semibold">{status[isFa ? 0 : 1]}</p>
                      {canRetry && (
                        <button type="button" onClick={onRetry} className="min-h-9 rounded-lg bg-blue-500/10 px-3 font-semibold text-blue-700 dark:text-blue-300">
                          {t("Try again")}
                        </button>
                      )}
                    </div>
                  )}
                  {isComplete && msg.structured?.report ? (
                    <div className="space-y-3">
                      <AssistantReportCard
                        report={msg.structured.report}
                        blocks={msg.structured.blocks}
                        confidence={msg.structured.confidence}
                        sources={msg.structured.sources}
                        isFa={isFa}
                      />
                      {Array.isArray(msg.structured.stages) && msg.structured.stages.length > 0 && (
                        <AssistantStagedFlow stages={msg.structured.stages} isFa={isFa} />
                      )}
                    </div>
                  ) : isComplete && msg.structured?.analysis ? (
                    <AssistantProgramAnalysisCard analysis={msg.structured.analysis} isFa={isFa} />
                  ) : workoutAnalysis ? (
                    <AssistantWorkoutAnalysisCard analysis={workoutAnalysis} isFa={isFa} />
                  ) : workoutHistory ? (
                    <WorkoutHistoryCard data={workoutHistory} isFa={isFa} />
                  ) : isComplete && Array.isArray(msg.structured?.stages) && msg.structured.stages.length > 0 ? (
                    <AssistantStagedFlow stages={msg.structured.stages} isFa={isFa} />
                  ) : replyPreview ? (
                    <>
                      <FormattedAssistantMessage text={replyPreview} isFa={isFa} />
                      <details className="group border-t border-black/[0.06] pt-2 dark:border-white/[0.08]">
                        <summary className="min-h-9 cursor-pointer list-none text-xs font-semibold text-blue-700 marker:hidden dark:text-blue-300">
                          <span className="group-open:hidden">{t("More details")}</span>
                          <span className="hidden group-open:inline">{t("Hide details")}</span>
                        </summary>
                        <div className="pt-2">
                          <FormattedAssistantMessage text={msg.content.slice(replyPreview.length).trim()} isFa={isFa} />
                        </div>
                      </details>
                    </>
                  ) : (
                    <FormattedAssistantMessage text={msg.content} isFa={isFa} />
                  )}
                  {isComplete && !msg.structured?.report && Array.isArray(msg.structured?.blocks) && msg.structured.blocks.length > 0 && (
                    <StructuredBlocksRenderer blocks={msg.structured.blocks} isFa={isFa} />
                  )}

                  {isComplete && (dataSource || dataUpdatedAt || ['missing', 'incomplete', 'stale', 'disconnected', 'freshness-unknown'].includes(dataStatus)) && (
                    <p className="border-t border-black/[0.05] pt-2 text-[11px] leading-relaxed text-[var(--label-2)] dark:border-white/[0.07]">
                      {dataSource && <span>{isFa ? `منبع: ${dataSource}` : `Source: ${dataSource}`}</span>}
                      {dataSource && dataUpdatedAt && <span aria-hidden="true"> · </span>}
                      {dataUpdatedAt && <span>{isFa ? `آخرین به‌روزرسانی: ${dataUpdatedAt}` : `Last updated: ${dataUpdatedAt}`}</span>}
                      {dataStatus === 'freshness-unknown' && <span>{dataSource ? ' · ' : ''}{t("Sync time is unavailable")}</span>}
                      {['missing', 'incomplete', 'stale', 'disconnected'].includes(dataStatus) && <span>{dataSource || dataUpdatedAt ? ' · ' : ''}{isFa ? ({ missing: 'داده شخصی مرتبط در دسترس نیست', incomplete: 'داده‌های مرتبط ناقص‌اند', stale: 'این داده‌ها قدیمی‌اند', disconnected: 'اتصال داده سلامت برقرار نیست' }[dataStatus]) : ({ missing: 'Relevant personal data is unavailable', incomplete: 'Some relevant data is missing', stale: 'This data may be outdated', disconnected: 'Health data is not connected' }[dataStatus])}</span>}
                    </p>
                  )}

                  {isComplete && Array.isArray(guardrailAlerts) && guardrailAlerts.length > 0 && (
                    <aside className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed">
                      <p className="font-bold">{t("Exercise safety notes")}</p>
                      <ul className="mt-1 list-disc space-y-1 ps-4">
                        {guardrailAlerts.map((alert, index) => <li dir="auto" key={index}>{alert}</li>)}
                      </ul>
                    </aside>
                  )}
                  {isComplete && Array.isArray(metrics) && metrics.length > 0 && (
                    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
                      {metrics.map((metric, index) => (
                        <div key={index} className="rounded-xl bg-black/[0.04] px-3 py-2 dark:bg-white/[0.06]">
                          <dt dir="auto" className="text-xs text-[var(--label-2)]">{metric.label}</dt>
                          <dd dir="auto" className="text-sm font-semibold">{metric.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {isComplete && Array.isArray(msg.structured?.exercises) && msg.structured.exercises.length > 0 && (
                    <div className="pt-2 border-t border-black/[0.04] dark:border-white/[0.06] space-y-1.5">
                      <div className="text-[11px] font-black text-blue-600 dark:text-blue-400 flex items-center gap-1">
                        <Icon name="dumbbell" style={{ fontSize: 11 }} />
                        <span>{provider === 'workout-data' ? (t("Swap options")) : (t("Related exercises"))}</span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {msg.structured.exercises.map((item, exIdx) => (
                          <AssistantExerciseCard key={exIdx} item={item} isFa={isFa} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* One-Tap AI Action Buttons (supports multiple actions[]) */}
                  {isComplete && (() => {
                    const actionList = Array.isArray(msg.structured?.actions) && msg.structured.actions.length > 0
                      ? msg.structured.actions
                      : (action ? [action] : [])
                    const validActions = actionList.filter(a => a && a.label && (a.type || a.route))
                    if (!validActions.length) return null
                    return (
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        {validActions.map((act, actIdx) => (
                          <button
                            key={`${act.type || act.route}-${actIdx}`}
                            type="button"
                            onClick={() => {
                              if (act.route && !act.type && typeof nav === 'function') {
                                nav(act.route)
                              } else if (typeof handleAiAction === 'function') {
                                handleAiAction(act, messageId, msg.text)
                              } else if (act.type === 'start_rest' && typeof startRest === 'function') {
                                startRest(Math.max(15, Math.min(600, Number(act.value) || 90)))
                              } else if (act.type === 'save_note' && typeof handleSaveToDayNote === 'function') {
                                handleSaveToDayNote(act.value || msg.text, messageId)
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[11.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs text-white active:scale-95 ${
                              act.type === 'start_rest'
                                ? 'bg-emerald-600 hover:bg-emerald-500'
                                : act.type === 'log_water'
                                  ? 'bg-sky-600 hover:bg-sky-500'
                                  : act.type === 'log_caffeine'
                                    ? 'bg-amber-600 hover:bg-amber-500'
                                    : 'bg-indigo-600 hover:bg-indigo-500'
                            }`}
                          >
                            <Icon
                              name={act.type === 'start_rest' ? 'clock' : act.type === 'swap_exercise' ? 'refresh' : 'bookmark'}
                              style={{ fontSize: 12 }}
                            />
                            <span>{act.label}</span>
                          </button>
                        ))}
                      </div>
                    )
                  })()}

                  {/* Workout Routine Generation Action Ribbon */}
                  {isComplete && provider !== 'workout-data' && Array.isArray(msg.structured?.exercises) && msg.structured.exercises.length >= 2 && (
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savedRoutineIndices.includes(messageId)}
                        onClick={() => handleSaveAsRoutine(msg.structured.exercises, messageId)}
                        className={`px-3 py-1.5 rounded-xl text-[11.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          savedRoutineIndices.includes(messageId)
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white active:scale-95'
                        }`}
                      >
                        <Icon name={savedRoutineIndices.includes(messageId) ? 'check' : 'plus'} style={{ fontSize: 12 }} />
                        <span>
                          {savedRoutineIndices.includes(messageId)
                            ? (t("Added to Routines"))
                            : (t("Save movements (3 × 10 each)"))}
                        </span>
                      </button>

                      {savedRoutineIndices.includes(messageId) && (
                        <button
                          type="button"
                          onClick={() => nav('/plan')}
                          className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                        >
                          {t("View in Plan")}
                        </button>
                      )}
                    </div>
                  )}
                  {isComplete && hasAction && (
                    <button type="button" onClick={() => nav(action.route)} className="min-h-9 rounded-lg bg-blue-500/10 px-3 text-sm font-semibold text-blue-700 dark:text-blue-300">
                      {action.label}
                    </button>
                  )}
                </div>
              )}
            </div>
            {isComplete && index === messages.length - 1 && Array.isArray(suggestions) && suggestions.length > 0 && (
              <div className="mt-2 flex max-w-full flex-wrap gap-2" aria-label={t("Suggested follow-up questions")}>
                {[...new Set(suggestions)].filter(suggestion => typeof suggestion === 'string' && suggestion.trim()).slice(0, 3).map(suggestion => (
                  <button type="button" dir="auto" key={suggestion} onClick={() => handleSend(suggestion)} className="min-h-9 max-w-full wrap-anywhere rounded-xl border border-blue-500/25 bg-blue-500/5 px-3 py-1.5 text-start text-xs font-semibold text-blue-700 hover:bg-blue-500/10 dark:text-blue-300">
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Micro Action Bar under Assistant Messages */}
            {isComplete && (
              <div className="flex flex-wrap items-center gap-1 mt-1 px-1 text-[11px] text-[var(--label-3)]">
                {/* Pin Tip / Advice Action */}
                <button
                  type="button"
                  onClick={() => handleTogglePinAdvice(msg.content)}
                  className={`grid min-h-8 min-w-8 place-items-center rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer ${
                    pinnedAdvice?.text === msg.content ? 'text-amber-500' : 'text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                  title={t("Pin advice to top")}
                >
                  <Icon name="pin" style={{ fontSize: 11 }} />
                </button>

                {/* Save to Daily Notes */}
                <button
                  type="button"
                  disabled={isMessageSavedInNote(msg.content)}
                  onClick={() => handleSaveToDayNote(msg.content)}
                  className="grid min-h-8 min-w-8 place-items-center rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                  title={t("Save to today note")}
                >
                  <Icon name={isMessageSavedInNote(msg.content) ? 'check' : 'calendar'} style={{ fontSize: 11 }} />
                </button>

                {/* Copy Text */}
                <button
                  type="button"
                  onClick={() => copyToClipboard(msg.content, messageId)}
                  className="grid min-h-8 min-w-8 place-items-center rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                  title={t("Copy answer")}
                >
                  <Icon name={copiedIndex === messageId ? 'check' : 'copy'} style={{ fontSize: 11 }} />
                </button>

                {/* Helpful Feedback thumbs up / down */}
                <div className="flex items-center gap-0.5 ms-1 border-s border-black/[0.06] dark:border-white/[0.08] ps-1">
                  <button
                    type="button"
                    onClick={() => toggleFeedback(messageId, 'up')}
                    aria-label={t("Helpful answer")}
                    aria-pressed={feedbackState[messageId] === 'up'}
                    className={`grid min-h-8 min-w-8 place-items-center rounded-lg transition-colors cursor-pointer ${
                      feedbackState[messageId] === 'up'
                        ? 'text-emerald-500 bg-emerald-500/10'
                        : 'text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon name="thumbUp" style={{ fontSize: 11 }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFeedback(messageId, 'down')}
                    aria-label={t("Unhelpful answer")}
                    aria-pressed={feedbackState[messageId] === 'down'}
                    className={`grid min-h-8 min-w-8 place-items-center rounded-lg transition-colors cursor-pointer ${
                      feedbackState[messageId] === 'down'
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
      {isLoading && messages.at(-1)?.status !== 'streaming' && (
        <div role="status" className="flex items-center gap-2 p-3 rounded-2xl bg-white/95 dark:bg-[#151621]/95 border border-black/[0.06] dark:border-white/[0.08] w-fit shadow-xs animate-pulse">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-[11.5px] font-bold text-purple-600 dark:text-purple-400">
            {t("Preparing a reply…")}
          </span>
        </div>
      )}

    </div>
  )
}
