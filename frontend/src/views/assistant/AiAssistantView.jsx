import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Icon from '../../components/ui/Icon.jsx'
import BioPodLogo from '../../components/ui/BioPodLogo.jsx'
import { useUI } from '../../store/ui/useUI.js'
import { useStore } from '../../store/core/useStore.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  sendAssistantMessage,
  sendAssistantStreamMessage,
  fetchAssistantStatus,
  loadSavedChatSessions,
  saveChatSessions,
  clearSavedChatSessions
} from '../../lib/assistant/assistant-api.js'
import { AI_SHORTCUTS, PROMPT_SPECIALISTS } from '../../lib/assistant/assistant-prompt-bank.js'
import {
  isDevOrAdmin,
  getActiveModel,
  setActiveModelId,
  AI_MODELS_CATALOG,
  getApiKeys
} from '../../lib/assistant/ai-models-manager.js'
import { exerciseDetailSheet } from '../../sheets.jsx'
import { Thumb } from '../../components/media/Media.jsx'
import { exerciseNameFor, exerciseNameClass, t } from '../../lib/i18n/i18n.js'
import { MUSCLE_NAME } from '../../lib/exercise/muscles.js'
import { resolveExerciseFromCatalogue } from '../../lib/assistant/assistant-engine.js'
import {
  findExerciseInText,
  getSmartExerciseSwaps,
  getPersonalizedExerciseStats
} from '../../lib/assistant/assistant-exercise-matcher.js'
import { uid, todayISO } from '../../lib/i18n/format.js'
import { withDayNote, dayNoteOf } from '../../lib/workout/day-notes.js'
import { AssistantStructuredCardDispatcher } from '../../components/assistant/AssistantUiBank.jsx'
import ComingSoonView from '../../components/ui/ComingSoonView.jsx'

function renderInlineSpans(str, isFa = true) {
  if (!str) return null
  const parts = str.split(/(\*\*.*?\*\*|\*.*?\*|\[(?:ex:|exercise:)?\s*[\w؀-ۿ\s-]{2,30}\])/g)
  return parts.map((part, i) => {
    if (!part) return null

    // Bracketed exercise chip: [پرس سینه] or [0025] or [ex:0025]
    if (part.startsWith('[') && part.endsWith(']')) {
      const cleanTerm = part.slice(1, -1).replace(/^(?:ex|exercise):\s*/, '').trim()
      const ex = resolveExerciseFromCatalogue(cleanTerm) || findExerciseInText(cleanTerm)
      if (ex) {
        const exName = exerciseNameFor(ex) || ex.n
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              exerciseDetailSheet(ex)
            }}
            className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-lg bg-blue-100/90 dark:bg-blue-900/60 hover:bg-blue-200 dark:hover:bg-blue-800 text-blue-900 dark:text-blue-100 font-extrabold text-[11.5px] shadow-2xs transition-all active:scale-95 cursor-pointer border border-blue-300/80 dark:border-blue-700/60 align-baseline group"
            title={isFa ? `مشاهده ویدیو و جزئیات ${exName}` : `View ${exName}`}
          >
            <Icon name="dumbbell" style={{ fontSize: 11 }} className="text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            <span>{exName}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 9 }} className="opacity-70" />
          </button>
        )
      }
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2)
      return (
        <strong key={i} className="font-extrabold text-blue-950 dark:text-blue-100">
          <bdi>{inner}</bdi>
        </strong>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      const inner = part.slice(1, -1)
      return (
        <span key={i} className="font-bold text-[var(--label)]">
          <bdi>{inner}</bdi>
        </span>
      )
    }
    return <span key={i}>{part}</span>
  })
}

function FormattedAssistantMessage({ text, exercises = [], isFa = true }) {
  if (!text) return null
  const lines = text.split('\n')
  const blocks = []
  let currentList = []

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({
        type: 'list',
        items: [...currentList]
      })
      currentList = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      flushList()
      continue
    }

    // Headings: ### or ## or #
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/)
    if (headingMatch) {
      flushList()
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2]
      })
      continue
    }

    // Bullet or numbered items: •, -, *, 1., 2., etc.
    const bulletMatch = trimmed.match(/^([•\-\*]|\d+[\.\)])\s+(.*)$/)
    if (bulletMatch) {
      currentList.push({
        marker: bulletMatch[1],
        content: bulletMatch[2]
      })
      continue
    }

    flushList()
    blocks.push({
      type: 'p',
      text: trimmed
    })
  }
  flushList()

  return (
    <div className="flex flex-col gap-2.5 text-[13.5px] leading-relaxed text-start select-text" dir="auto">
      {/* UI Component Bank Dispatcher: Renders specialized interactive cards */}
      <AssistantStructuredCardDispatcher text={text} exercises={exercises} isFa={isFa} />

      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <div
              key={idx}
              className="font-black text-[14px] text-blue-700 dark:text-blue-300 pt-1 pb-0.5 border-b border-black/[0.04] dark:border-white/[0.06]"
            >
              {renderInlineSpans(block.text, isFa)}
            </div>
          )
        }

        if (block.type === 'list') {
          return (
            <div key={idx} className="flex flex-col gap-2 my-1">
              {block.items.map((item, itemIdx) => {
                const itemEx = findExerciseInText(item.content)

                // If this list item references an exercise, render it as an interactive exercise card!
                if (itemEx) {
                  const exName = exerciseNameFor(itemEx) || itemEx.n
                  const muscleKey = itemEx.tg || itemEx.bp
                  const muscleName = t(MUSCLE_NAME[muscleKey] || muscleKey)

                  return (
                    <div
                      key={itemIdx}
                      role="button"
                      tabIndex={0}
                      onClick={() => exerciseDetailSheet(itemEx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          exerciseDetailSheet(itemEx)
                        }
                      }}
                      dir={isFa ? 'rtl' : 'ltr'}
                      className="w-full flex items-start gap-3 p-3 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white/95 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-[#171827]/90 border border-blue-200/80 dark:border-blue-900/60 shadow-2xs hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-xs transition-all active:scale-[0.985] cursor-pointer text-start group select-none"
                      aria-label={isFa ? `مشاهده ویدیو و جزئیات حرکت ${exName}` : `View details for ${exName}`}
                    >
                      {/* Exercise Animated Thumbnail */}
                      <div className="flex-shrink-0 w-11 h-11 rounded-xl overflow-hidden bg-white dark:bg-black/50 border border-blue-200/80 dark:border-white/10 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform mt-0.5">
                        <Thumb ex={itemEx} />
                      </div>

                      <div className="flex-1 flex flex-col min-w-0">
                        <div className="text-[13px] leading-relaxed text-[var(--label)] group-hover:text-blue-950 dark:group-hover:text-white transition-colors">
                          {renderInlineSpans(item.content, isFa)}
                        </div>

                        {/* Interactive Footer Pill */}
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-blue-100/70 dark:border-white/[0.06] pt-1.5">
                          <span className="text-[10.5px] font-black text-blue-800 dark:text-blue-300 bg-blue-100/80 dark:bg-blue-950/80 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                            <Icon name="dumbbell" style={{ fontSize: 10 }} />
                            <span>{exName}</span>
                            {muscleName && <span className="opacity-75 font-normal">({muscleName})</span>}
                          </span>

                          <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:underline">
                            <span>{isFa ? 'مشاهده جزئیات و ویدیو' : 'View video & details'}</span>
                            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                }

                return (
                  <div
                    key={itemIdx}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-blue-50/60 dark:bg-white/[0.03] border border-blue-100/70 dark:border-white/[0.06]"
                  >
                    <span className="flex-shrink-0 mt-2 w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    <div className="flex-1 text-[13px] leading-relaxed text-[var(--label)]">
                      {renderInlineSpans(item.content, isFa)}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        }

        return (
          <p key={idx} className="m-0 leading-relaxed text-[var(--label)]">
            {renderInlineSpans(block.text, isFa)}
          </p>
        )
      })}
    </div>
  )
}

function AssistantExerciseCard({ item, isFa }) {
  const ex = item?.ex || resolveExerciseFromCatalogue(item?.id || item?.name) || findExerciseInText(item?.name || item?.id)
  if (!ex) return null

  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [showSwaps, setShowSwaps] = useState(false)
  const [swaps, setSwaps] = useState([])
  const [added, setAdded] = useState(false)

  const name = exerciseNameFor(ex) || ex.n || item.name
  const muscleKey = ex.tg || ex.bp
  const muscleName = t(MUSCLE_NAME[muscleKey] || muscleKey)
  const equipment = t(ex.eq)

  const stats = getPersonalizedExerciseStats(S, ex.id)
  const formatDigits = (val) => (isFa ? toPersianDigits(val) : String(val ?? ''))

  const handleToggleSwaps = (e) => {
    e.stopPropagation()
    if (!showSwaps && swaps.length === 0) {
      setSwaps(getSmartExerciseSwaps(ex, 2))
    }
    setShowSwaps(prev => !prev)
  }

  const handleAddToWorkout = (e) => {
    e.stopPropagation()
    const targetW = stats?.targetWeight || 0
    const newEntry = {
      id: ex.id,
      target: { sets: 3, reps: 10, weight: targetW },
      sets: [
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false }
      ]
    }

    if (S?.active) {
      update(s => {
        if (s.active) {
          s.active.entries = s.active.entries || []
          s.active.entries.push(newEntry)
        }
      })
      setAdded(true)
      toast(isFa ? `«${name}» به تمرین امروز اضافه شد` : `Added ${name} to session`, {
        action: isFa ? 'مشاهده تمرین' : 'View session',
        onAction: () => nav('/workout')
      })
    } else {
      update(s => {
        s.active = {
          id: uid(),
          d: todayISO(),
          start: Date.now(),
          routineIds: [],
          name: isFa ? 'تمرین دستیار هوشمند' : 'AI Assistant Workout',
          bw: null,
          cur: 0,
          entries: [newEntry],
          workoutView: s.workoutView || 'cards'
        }
      })
      setAdded(true)
      toast(isFa ? `تمرین جدید با «${name}» آغاز شد` : `Started session with ${name}`, {
        action: isFa ? 'ورود' : 'Open',
        onAction: () => nav('/workout')
      })
      nav('/workout')
    }
  }

  const handlePairSuperset = (e) => {
    e.stopPropagation()
    if (!S?.active) return
    const targetW = stats?.targetWeight || 0
    const newEntry = {
      id: ex.id,
      target: { sets: 3, reps: 10, weight: targetW },
      sets: [
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false }
      ],
      superset: 'A2'
    }

    update(s => {
      if (s.active && s.active.entries) {
        const curIdx = s.active.cur != null && s.active.cur >= 0 && s.active.cur < s.active.entries.length
          ? s.active.cur
          : s.active.entries.length - 1
        const targetEntry = s.active.entries[curIdx]
        if (targetEntry && !targetEntry.superset) {
          targetEntry.superset = 'A1'
        }
        s.active.entries.splice(curIdx + 1, 0, newEntry)
      }
    })
    setAdded(true)
    toast(isFa ? `«${name}» به عنوان سوپرست (A2) متصل شد` : `Paired ${name} as superset`, {
      action: isFa ? 'مشاهده در تمرین' : 'View in Workout',
      onAction: () => nav('/workout')
    })
  }

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="w-full flex flex-col rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white/95 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-[#171827]/90 border border-blue-200/80 dark:border-blue-900/60 shadow-2xs hover:border-blue-400 dark:hover:border-blue-600 transition-all overflow-hidden text-start"
    >
      {/* Main Clickable Header: opens exercise detail sheet */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => exerciseDetailSheet(ex)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            exerciseDetailSheet(ex)
          }
        }}
        className="w-full flex items-center justify-between gap-3 p-3 cursor-pointer group active:scale-[0.99] transition-transform select-none"
        aria-label={isFa ? `مشاهده جزئیات، ویدیو و سوابق حرکت ${name}` : `View details for ${name}`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Animated Thumbnail */}
          <div className="flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden bg-white dark:bg-black/50 border border-blue-200/80 dark:border-white/10 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
            <Thumb ex={ex} />
          </div>

          {/* Text info */}
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`text-[13px] font-black text-blue-950 dark:text-blue-100 truncate ${exerciseNameClass(ex)}`}>
                {name}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] mt-0.5 capitalize">
              {muscleName && (
                <span className="font-extrabold text-blue-700 dark:text-blue-300">
                  {muscleName}
                </span>
              )}
              {muscleName && equipment && <span>•</span>}
              {equipment && <span>{equipment}</span>}
            </div>

            {/* AI Note / Prescription badge if provided */}
            {item.note && (
              <div className="mt-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100/80 dark:bg-indigo-950/80 px-2 py-0.5 rounded-md inline-block w-fit line-clamp-1">
                {item.note}
              </div>
            )}
          </div>
        </div>

        {/* Trailing View details button */}
        <div className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600/10 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-2xs text-[11px] font-bold">
          <span className="hidden sm:inline">{isFa ? 'ویدیو' : 'View'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </div>
      </div>

      {/* Personalized Overload & 1RM Metric Bar */}
      <div className="px-3 pb-2 pt-0.5 flex items-center justify-between gap-2 border-t border-blue-100/60 dark:border-white/[0.04]">
        {stats?.hasHistory ? (
          <div className="flex items-center gap-2 flex-wrap text-[10.5px]">
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-extrabold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/40">
              <Icon name="bolt" style={{ fontSize: 10 }} />
              <span>{isFa ? `پیشنهاد امروز: ${formatDigits(stats.targetWeight)}kg` : `Target: ${stats.targetWeight}kg`}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 font-bold bg-blue-100/70 dark:bg-blue-950/70 px-2 py-0.5 rounded-md">
              <span>{isFa ? `تخمین 1RM: ${formatDigits(stats.est1RM)}kg` : `Est 1RM: ${stats.est1RM}kg`}</span>
            </span>
          </div>
        ) : (
          <span className="text-[10.5px] text-[var(--label-3)] font-medium">
            {isFa ? 'بدون سابقه قبلی • شروع با وزنه سبک' : 'No history yet • Start light'}
          </span>
        )}

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Quick Swap Trigger */}
          <button
            type="button"
            onClick={handleToggleSwaps}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
              showSwaps
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-2)] hover:text-amber-600 dark:hover:text-amber-400'
            }`}
            title={isFa ? 'تعویض حرکت در صورت اشغال بودن دستگاه' : 'Swap exercise'}
          >
            <Icon name="swap" style={{ fontSize: 11 }} />
            <span>{isFa ? 'تعویض' : 'Swap'}</span>
          </button>

          {/* Pair as Superset Button if active workout exists */}
          {S?.active && (S.active.entries || []).length > 0 && (
            <button
              type="button"
              onClick={handlePairSuperset}
              disabled={added}
              className="px-2 py-1 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 transition-all cursor-pointer bg-purple-100/90 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900 border border-purple-200/80 dark:border-purple-800/60 active:scale-95"
              title={isFa ? 'اتصال به حرکت جاری به عنوان سوپرست (A1/A2)' : 'Pair with active exercise as superset'}
            >
              <Icon name="bolt" style={{ fontSize: 10 }} />
              <span>{isFa ? 'سوپرست' : 'Superset'}</span>
            </button>
          )}

          {/* Add to Active Workout Direct Action */}
          <button
            type="button"
            onClick={handleAddToWorkout}
            disabled={added}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
              added
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs active:scale-95'
            }`}
          >
            <Icon name={added ? 'check' : 'dumbbell'} style={{ fontSize: 11 }} />
            <span>
              {added
                ? (isFa ? 'اضافه شد ✓' : 'Added ✓')
                : (isFa ? '+ تمرین' : '+ Workout')}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Smart Swap Alternatives Drawer */}
      {showSwaps && (
        <div className="p-2.5 bg-black/[0.02] dark:bg-black/30 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-col gap-1.5 animate-fade-in">
          <span className="text-[10px] font-extrabold text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <Icon name="swap" style={{ fontSize: 11 }} />
            <span>{isFa ? 'جایگزین‌های بیومکانیکی مشابه (در صورت اشغال دستگاه):' : 'Biomechanically similar alternatives:'}</span>
          </span>
          {swaps.length === 0 ? (
            <span className="text-[11px] text-[var(--label-3)]">{isFa ? 'جایگزین مستقیمی یافت نشد' : 'No direct swap found'}</span>
          ) : (
            swaps.map(alt => (
              <div
                key={alt.id}
                className="flex items-center justify-between p-2 rounded-xl bg-white/90 dark:bg-white/[0.04] border border-blue-200/50 dark:border-white/[0.06] shadow-2xs hover:border-blue-400 transition-all"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => exerciseDetailSheet(alt)}
                  className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/5 dark:bg-black/30 flex items-center justify-center shrink-0">
                    <Thumb ex={alt} />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[11.5px] font-bold text-[var(--label)] truncate">
                      {exerciseNameFor(alt) || alt.n}
                    </span>
                    <span className="text-[9.5px] text-[var(--label-3)]">
                      {t(alt.eq)} • {t(MUSCLE_NAME[alt.tg || alt.bp] || alt.tg || alt.bp)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => exerciseDetailSheet(alt)}
                    className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[10px] font-bold hover:bg-blue-100 transition-colors"
                  >
                    {isFa ? 'ویدیو' : 'View'}
                  </button>

                  {/* 1-Tap Live Swap in Active Workout (Competitive Moat) */}
                  {S?.active && (S.active.entries || []).length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        update(s => {
                          if (s.active && s.active.entries) {
                            const curIdx = s.active.cur || 0
                            if (s.active.entries[curIdx]) {
                              s.active.entries[curIdx].id = alt.id
                            }
                          }
                        })
                        toast(isFa ? `حرکت جاری تمرین به «${exerciseNameFor(alt) || alt.n}» تغییر یافت` : `Swapped active exercise to ${alt.n}`, {
                          action: isFa ? 'مشاهده تمرین' : 'View',
                          onAction: () => nav('/workout')
                        })
                      }}
                      className="px-2 py-0.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold shadow-2xs transition-colors cursor-pointer"
                      title={isFa ? 'جایگزینی مستقیم به جای حرکت جاری در تمرین فعال' : 'Swap current active exercise in session'}
                    >
                      {isFa ? 'تعویض زنده' : 'Live Swap'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      const altEntry = {
                        id: alt.id,
                        target: { sets: 3, reps: 10, weight: 0 },
                        sets: [
                          { w: 0, r: 10, done: false },
                          { w: 0, r: 10, done: false },
                          { w: 0, r: 10, done: false }
                        ]
                      }
                      if (S?.active) {
                        update(s => { s.active.entries.push(altEntry) })
                        toast(isFa ? `«${exerciseNameFor(alt) || alt.n}» به تمرین اضافه شد` : `Added ${alt.n}`)
                      } else {
                        update(s => {
                          s.active = {
                            id: uid(),
                            d: todayISO(),
                            start: Date.now(),
                            routineIds: [],
                            name: isFa ? 'تمرین دستیار هوشمند' : 'AI Assistant Workout',
                            bw: null,
                            cur: 0,
                            entries: [altEntry],
                            workoutView: s.workoutView || 'cards'
                          }
                        })
                        nav('/workout')
                      }
                    }}
                    className="px-2 py-0.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold shadow-2xs hover:opacity-95"
                  >
                    {isFa ? '+ تمرین' : '+ Workout'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default function AiAssistantView() {
  const nav = useNavigate()
  const loc = useLocation()
  const isFa = baseLang(getLang()) === 'fa'
  const toast = useUI(s => s.toast)

  // Floating Rest Timer & Active Workout integration
  const timer = useUI(s => s.timer)
  const startRest = useUI(s => s.startRest)
  const stopRest = useUI(s => s.stopRest)
  const adjustRest = useUI(s => s.adjustRest)
  const pauseRest = useUI(s => s.pauseRest)
  const resumeRest = useUI(s => s.resumeRest)
  const activeWorkout = useStore(s => s.S?.active)

  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showHistorySheet, setShowHistorySheet] = useState(false)
  const [showLibrarySheet, setShowLibrarySheet] = useState(false)
  const [showComingSoonModal, setShowComingSoonModal] = useState(false)
  const [librarySearch, setLibrarySearch] = useState('')
  const [chatSessions, setChatSessions] = useState([])
  const [currentSessionId, setCurrentSessionId] = useState(null)
  const [assistantStatus, setAssistantStatus] = useState(null)
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [feedbackState, setFeedbackState] = useState({})
  const [isSelectionMode, setIsSelectionMode] = useState(false)
  const [selectedSessionIds, setSelectedSessionIds] = useState([])
  const [savedRoutineIndices, setSavedRoutineIndices] = useState({})
  const [pinnedNoteIndices, setPinnedNoteIndices] = useState({})

  const PINNED_ADVICE_KEY = 'biopod_pinned_ai_advice_v1'
  const [pinnedAdvice, setPinnedAdvice] = useState(() => {
    try {
      const raw = localStorage.getItem(PINNED_ADVICE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  const handleTogglePinAdvice = (msg) => {
    setPinnedAdvice(prev => {
      const isAlreadyPinned = prev?.id === msg.id
      if (isAlreadyPinned) {
        try { localStorage.removeItem(PINNED_ADVICE_KEY) } catch {}
        toast(isFa ? 'پین نکته برداشته شد' : 'Unpinned cue')
        return null
      } else {
        const cleanText = (msg.text || '').replace(/\[\/?(?:EXERCISES|SUGGESTIONS)\][\s\S]*$/gi, '').trim()
        const newAdvice = { id: msg.id, text: cleanText.length > 220 ? cleanText.slice(0, 220) + '...' : cleanText }
        try { localStorage.setItem(PINNED_ADVICE_KEY, JSON.stringify(newAdvice)) } catch {}
        toast(isFa ? 'نکته به بالای صفحه پین شد' : 'Pinned cue to top')
        return newAdvice
      }
    })
  }

  // Admin Model Management State
  const user = useStore(s => s.user)
  const isAdmin = isDevOrAdmin(user)
  const [activeModel, setActiveModel] = useState(() => getActiveModel())
  const [showModelDropdown, setShowModelDropdown] = useState(false)
  const modelDropdownRef = useRef(null)

  const scrollRef = useRef(null)
  const scrollEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortControllerRef = useRef(null)
  const [keyboardOffset, setKeyboardOffset] = useState(0)

  const formatDigits = (val) => (isFa ? toPersianDigits(val) : String(val ?? ''))

  const getNowTimeString = () => {
    const d = new Date()
    const str = d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
    return isFa ? toPersianDigits(str) : d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const handleSaveToDayNote = (text, index) => {
    if (!text) return
    const cleanText = text.replace(/\[\/?(?:EXERCISES|SUGGESTIONS)\][\s\S]*$/gi, '').trim()
    const summary = cleanText.length > 220 ? cleanText.slice(0, 220) + '...' : cleanText
    const today = todayISO()
    const S_current = useStore.getState().S
    const existing = dayNoteOf(S_current, today) || {}

    // Append to existing note text if present, avoiding duplicate cue text
    const newText = existing.text
      ? (existing.text.includes(summary.slice(0, 50)) ? existing.text : `${existing.text}\n• ${summary}`.slice(0, 500))
      : summary

    const noteEntry = {
      ...existing,
      text: newText,
      tag: existing.tag || 'rest'
    }

    useStore.getState().update(s => {
      s.dayNotes = withDayNote(s.dayNotes, today, noteEntry)
    })

    setPinnedNoteIndices(prev => ({ ...prev, [index]: true }))
    toast(isFa ? 'نکته کلیدی به یادداشت امروز (Day Note) ذخیره شد' : 'Saved key cue to daily note', {
      action: isFa ? 'مشاهده یادداشت' : 'View note',
      onAction: () => nav('/today')
    })
  }

  const isMessageSavedInNote = (text, index) => {
    if (pinnedNoteIndices[index]) return true
    if (!text) return false
    const S_current = useStore.getState().S
    const existing = dayNoteOf(S_current, todayISO())
    if (!existing || !existing.text) return false
    const cleanText = text.replace(/\[\/?(?:EXERCISES|SUGGESTIONS)\][\s\S]*$/gi, '').trim()
    return existing.text.includes(cleanText.slice(0, 45))
  }

  const handleSaveAsRoutine = (exercises, msgIndex) => {
    if (!exercises || exercises.length === 0) return
    const rId = uid()
    const dStr = new Date().toLocaleDateString(isFa ? 'fa-IR' : 'en-US', { month: 'short', day: 'numeric' })
    const routineName = isFa ? `برنامه پیشنهادی هوش مصنوعی (${dStr})` : `AI Routine (${dStr})`

    const S_current = useStore.getState().S
    const routineExercises = exercises.map(item => {
      const resolved = item.ex || resolveExerciseFromCatalogue(item.id || item.name)
      const exId = resolved?.id || item.id
      const stats = getPersonalizedExerciseStats(S_current, exId)
      return {
        id: exId,
        sets: 3,
        reps: 10,
        weight: stats?.targetWeight || 0
      }
    })

    useStore.getState().update(s => {
      s.routines = s.routines || []
      s.routines.push({
        id: rId,
        name: routineName,
        emoji: 'dumbbell',
        ex: routineExercises
      })
    })

    setSavedRoutineIndices(prev => ({ ...prev, [msgIndex]: true }))
    toast(isFa ? `برنامه «${routineName}» در تب پلن ذخیره شد` : `Saved ${routineName} to Plan`, {
      action: isFa ? 'مشاهده در پلن' : 'View in Plan',
      onAction: () => nav('/plan')
    })
  }

  // Close admin model dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target)) {
        setShowModelDropdown(false)
      }
    }
    if (showModelDropdown) {
      document.addEventListener('pointerdown', handleOutsideClick)
    }
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
    }
  }, [showModelDropdown])

  // Hide tabbar and support ESC key while prompt library sheet is open
  useEffect(() => {
    if (!showLibrarySheet) return
    document.body.classList.add('hide-tabbar')
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowLibrarySheet(false)
        setLibrarySearch('')
        setSelectedCategory('all')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.classList.remove('hide-tabbar')
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showLibrarySheet])

  // React to model changes across tabs or dialogs
  useEffect(() => {
    const handleModelChange = () => {
      setActiveModel(getActiveModel())
    }
    window.addEventListener('biopod-ai-model-changed', handleModelChange)
    return () => {
      window.removeEventListener('biopod-ai-model-changed', handleModelChange)
    }
  }, [])

  // Load chat history & status; always show fresh welcome screen on entry
  useEffect(() => {
    const sessions = loadSavedChatSessions()
    setChatSessions(sessions)
    const newId = 'session_' + Date.now()
    setCurrentSessionId(newId)
    setMessages([])

    fetchAssistantStatus().then(status => {
      setAssistantStatus(status)
    })
  }, [loc.state?.fresh])

  // Auto scroll to latest message smoothly
  useEffect(() => {
    if (scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages, isLoading])

  // Track virtual keyboard on mobile to avoid obscuring bottom composer dock
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return

    const handleViewportChange = () => {
      const keyboardHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      setKeyboardOffset(keyboardHeight > 40 ? keyboardHeight : 0)
      if (keyboardHeight > 40 && scrollEndRef.current) {
        scrollEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
      }
    }

    vv.addEventListener('resize', handleViewportChange)
    vv.addEventListener('scroll', handleViewportChange)
    return () => {
      vv.removeEventListener('resize', handleViewportChange)
      vv.removeEventListener('scroll', handleViewportChange)
    }
  }, [])

  // Auto-resize textarea height between 36px and 120px
  const handleTextareaChange = (e) => {
    const val = e.target.value
    setInputText(val)
    const el = inputRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`
    }
  }

  // Reset textarea height after sending
  const resetTextareaHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }

  // Save current conversation to sessions
  const persistCurrentMessages = (updatedMessages) => {
    setMessages(updatedMessages)
    if (updatedMessages.length === 0) return

    setChatSessions(prev => {
      const title = updatedMessages.find(m => m.role === 'user')?.text || (isFa ? 'برنامه تمرینی' : 'Workout chat')
      const truncatedTitle = title.length > 36 ? title.slice(0, 36) + '...' : title
      const existingIdx = prev.findIndex(s => s.id === currentSessionId)
      const now = new Date()
      const timeStr = getNowTimeString()

      const sessionObj = {
        id: currentSessionId,
        title: truncatedTitle,
        time: timeStr,
        date: now.toISOString(),
        messages: updatedMessages,
        preview: updatedMessages[updatedMessages.length - 1]?.text?.slice(0, 50) || ''
      }

      let updated
      if (existingIdx >= 0) {
        updated = [...prev]
        updated[existingIdx] = sessionObj
      } else {
        updated = [sessionObj, ...prev]
      }

      saveChatSessions(updated)
      return updated
    })
  }

  // Handle model switch from admin dropdown
  const handleSelectModel = (model) => {
    setActiveModelId(model.id)
    setActiveModel(model)
    setShowModelDropdown(false)
    toast(
      isFa
        ? `مدل هوش مصنوعی به «${model.nameFa}» تغییر یافت`
        : `Switched AI model to ${model.name}`
    )
  }

  // Stop generation immediately
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsLoading(false)
    toast(isFa ? 'تولید پاسخ متوقف شد' : 'Response generation stopped')
  }

  // Send a message
  const handleSend = async (overrideText) => {
    const textToSend = (overrideText || inputText).trim()
    if (!textToSend || isLoading) return

    setInputText('')
    resetTextareaHeight()
    const userMsg = {
      id: 'msg_' + Date.now(),
      role: 'user',
      text: textToSend,
      time: getNowTimeString()
    }

    const updatedWithUser = [...messages, userMsg]
    persistCurrentMessages(updatedWithUser)
    setIsLoading(true)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      let streamingText = ''
      const botMsgId = 'msg_bot_' + Date.now()

      const res = await sendAssistantStreamMessage({
        message: textToSend,
        history: messages.slice(-8),
        signal: controller.signal,
        onChunk: (chunk) => {
          streamingText += chunk
          setMessages(prev => {
            const hasBot = prev.some(m => m.id === botMsgId)
            const botPlaceholder = {
              id: botMsgId,
              role: 'assistant',
              text: streamingText,
              metrics: [],
              suggestions: [],
              exercises: [],
              action: null,
              time: getNowTimeString()
            }
            if (hasBot) {
              return prev.map(m => m.id === botMsgId ? botPlaceholder : m)
            }
            return [...prev, botPlaceholder]
          })
        }
      })

      const botMsg = {
        id: botMsgId,
        role: 'assistant',
        text: res.reply,
        metrics: res.metrics || [],
        suggestions: res.suggestions || [],
        exercises: res.exercises || [],
        action: res.action || null,
        provider: res.provider,
        isLiveLlm: res.isLiveLlm,
        guardrailAlerts: res.guardrailAlerts || null,
        time: getNowTimeString()
      }

      persistCurrentMessages([...updatedWithUser, botMsg])
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'AbortError' || err?.message?.includes('Aborted')) {
        return
      }
      const errorMsg = {
        id: 'msg_err_' + Date.now(),
        role: 'assistant',
        text: isFa
          ? 'متاسفانه در برقراری ارتباط خطایی رخ داد. لطفاً مجدداً تلاش کنید.'
          : 'Failed to process message. Please try again.',
        time: getNowTimeString()
      }
      persistCurrentMessages([...updatedWithUser, errorMsg])
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  // Start a fresh conversation
  const startNewChat = () => {
    const newId = 'session_' + Date.now()
    setCurrentSessionId(newId)
    setMessages([])
    setShowHistorySheet(false)
    setIsSelectionMode(false)
    setSelectedSessionIds([])
  }

  // Switch to an existing session
  const selectSession = (session) => {
    setCurrentSessionId(session.id)
    setMessages(session.messages || [])
    setShowHistorySheet(false)
    setIsSelectionMode(false)
    setSelectedSessionIds([])
  }

  // Toggle selection for a session item
  const toggleSelectSession = (id) => {
    setSelectedSessionIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  // Select all / Deselect all
  const handleSelectAll = () => {
    if (selectedSessionIds.length === chatSessions.length) {
      setSelectedSessionIds([])
    } else {
      setSelectedSessionIds(chatSessions.map(s => s.id))
    }
  }

  // Delete selected sessions
  const handleDeleteSelected = () => {
    if (selectedSessionIds.length === 0) return
    const count = selectedSessionIds.length
    const remaining = chatSessions.filter(s => !selectedSessionIds.includes(s.id))
    setChatSessions(remaining)
    saveChatSessions(remaining)

    if (selectedSessionIds.includes(currentSessionId)) {
      if (remaining.length > 0) {
        setCurrentSessionId(remaining[0].id)
        setMessages(remaining[0].messages || [])
      } else {
        const newId = 'session_' + Date.now()
        setCurrentSessionId(newId)
        setMessages([])
      }
    }

    setIsSelectionMode(false)
    setSelectedSessionIds([])
    toast(isFa ? `${formatDigits(count)} گفتگو حذف شد` : `${count} sessions deleted`)
  }

  // Clear all chats
  const handleClearHistory = () => {
    clearSavedChatSessions()
    setChatSessions([])
    setMessages([])
    const newId = 'session_' + Date.now()
    setCurrentSessionId(newId)
    setShowHistorySheet(false)
    setIsSelectionMode(false)
    setSelectedSessionIds([])
    toast(isFa ? 'تاریخچه گفتگوها پاک شد' : 'Chat history cleared')
  }

  const copyToClipboard = (text, index) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    })
  }

  const toggleFeedback = (msgId, type) => {
    setFeedbackState(prev => ({
      ...prev,
      [msgId]: prev[msgId] === type ? null : type
    }))
    toast(isFa ? 'بازخورد شما با موفقیت ثبت شد' : 'Feedback registered')
  }

  const filteredSpecialists = PROMPT_SPECIALISTS.map(group => {
    const q = librarySearch.trim().toLowerCase()
    const matchingPrompts = group.prompts.filter(p => {
      if (!q) return true
      return (
        (p.title && p.title.toLowerCase().includes(q)) ||
        p.question.toLowerCase().includes(q)
      )
    })
    if (matchingPrompts.length === 0) return null
    return { ...group, prompts: matchingPrompts }
  }).filter(Boolean)

  const totalSpecialistPromptsCount = PROMPT_SPECIALISTS.reduce((sum, g) => sum + g.prompts.length, 0)
  const isLiveWorkout = !!(activeWorkout || (timer && timer.left > 0))

  // Current active exercise in workout (if session is live)
  const currentEntry = activeWorkout?.entries?.[activeWorkout.cur || 0]
  const currentExId = currentEntry?.id
  const currentEx = currentExId ? (resolveExerciseFromCatalogue(currentExId) || findExerciseInText(currentExId)) : null
  const currentExName = currentEx ? (exerciseNameFor(currentEx) || currentEx.n) : (currentEntry?.name || null)

  // 4 Primary Shortcut Cards for Gym & Workout
  const PRIMARY_SHORTCUT_IDS = ['exercise_swap', 'workout_plan', 'progressive_overload', 'intensity_techniques']
  const primaryShortcuts = AI_SHORTCUTS.filter(sc => PRIMARY_SHORTCUT_IDS.includes(sc.id))

  // In-Workout Live Shortcuts (Dynamic based on active session & current exercise)
  const liveWorkoutShortcuts = [
    {
      id: 'live_swap',
      label: currentExName ? (isFa ? `تعویض «${currentExName}»` : `Swap: ${currentExName}`) : (isFa ? 'دستگاه پره؛ تعویض فوری' : 'Instant Machine Swap'),
      desc: isFa ? 'جایگزین دمبل یا دستگاه آزاد هم‌عضله' : 'Same-muscle dumbbell / machine swap',
      prompt: currentExName
        ? `دستگاه یا تجهیزات مربوط به حرکت «${currentExName}» در باشگاه اشغال است یا احساس ناراحتی دارم. فوراً ۳ حرکت جایگزین بیومکانیکی آزاد یا دستگاه را برای همان عضله هدف معرفی کن.
ساختار الزامی پاسخ (فقط ۳ بولت فشرده، بدون مقدمه):
• حرکت اصلی ➔ حرکت جایگزین: دامنه تکرار | دلیل و مزیت بیومکانیکی
حرکات جایگزین را حتماً در بلوک [EXERCISES] با شناسه کاتالوگ درج کن.`
        : `دستگاهی که می‌خواستم در باشگاه اشغال است. بهترین جایگزین‌های بیومکانیکی آزاد یا دستگاه را برای همان تارگت عضله فوراً مشخص کن و در بلوک [EXERCISES] بگذار.`,
      icon: 'swap',
      tone: 'cyan',
      badge: isFa ? 'تعویض درجا' : 'Live Swap',
      gradient: 'from-cyan-500 to-blue-600',
      bg: 'bg-cyan-50 dark:bg-cyan-950/60',
      text: 'text-cyan-600 dark:text-cyan-400',
      border: 'border-cyan-200/80 dark:border-cyan-900/60'
    },
    {
      id: 'live_weight',
      label: currentExName ? (isFa ? `وزنه ست بعد «${currentExName}»` : `Next Weight: ${currentExName}`) : (isFa ? 'تنظیم وزنه ست بعدی' : 'Next Set Target Weight'),
      desc: isFa ? 'محاسبه اضافه‌بار و RIR هدف' : 'Target weight & RIR calculation',
      prompt: currentExName
        ? `با توجه به اینکه الان در حال اجرای حرکت «${currentExName}» هستم و سوابق وزنه من در اپلیکیشن ثبت است، وزنه پیشنهادی برای ست بعدی و RIR هدف چقدر باشد تا حداکثر تحریک هایپرتروفی ایجاد شود؟ (کوتاه و عددی در ۲ خط پاسخ بده)`
        : `با توجه به رکوردهای من در تمرینات، وزنه پیشنهادی برای ست بعدی و حد مجاز RIR را مشخص کن.`,
      icon: 'chartLine',
      tone: 'emerald',
      badge: isFa ? 'ست بعدی' : 'Next Set',
      gradient: 'from-emerald-500 to-teal-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/60',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-200/80 dark:border-emerald-900/60'
    },
    {
      id: 'live_technique',
      label: currentExName ? (isFa ? `نکته تکنیک «${currentExName}»` : `Form: ${currentExName}`) : (isFa ? 'فرم و مفاصل حرکت جاری' : 'Joint Form & Safety'),
      desc: isFa ? 'زاویه مفاصل، تنفس و ایمنی' : 'Joint alignment & breathing cues',
      prompt: currentExName
        ? `نکات طلایی بیومکانیک، زاویه مفاصل، نحوه صحیح تنفس و خطای رایج در اجرای حرکت «${currentExName}» را در ۳ بولت بسیار کوتاه بگو تا حین ست بیشترین حس عضله و ایمنی را داشته باشم.`
        : `مهم‌ترین نکات بیومکانیکی، مسیر حرکت و جلوگیری از آسیب در حرکت جاری را بگو.`,
      icon: 'shield',
      tone: 'blue',
      badge: isFa ? 'تکنیک حرکت' : 'Form Cue',
      gradient: 'from-blue-500 to-indigo-600',
      bg: 'bg-blue-50 dark:bg-blue-950/60',
      text: 'text-blue-600 dark:text-blue-400',
      border: 'border-blue-200/80 dark:border-blue-900/60'
    },
    {
      id: 'live_finisher',
      label: currentExName ? (isFa ? `دراپ‌ست آخر «${currentExName}»` : `Finisher: ${currentExName}`) : (isFa ? 'دراپ‌ست و پمپ نهایی' : 'Finisher / Drop Set'),
      desc: isFa ? 'خالی کردن عضله و ست ناتوانی' : 'Drop set & failure decision',
      prompt: currentExName
        ? `در ست پایانی «${currentExName}»، آیا صلاح است دراپ‌ست یا ست تا ناتوانی کامل (Failure) بروم؟ اگر بله، چند درصد وزنه را کم کنم و چند تکرار بزنم؟`
        : `آیا برای ست پایانی دراپ‌ست یا ست ناتوانی بروم؟ قوانین درصد کاهش وزنه را مشخص کن.`,
      icon: 'bolt',
      tone: 'rose',
      badge: isFa ? 'ست نهایی' : 'Finisher',
      gradient: 'from-rose-500 to-pink-600',
      bg: 'bg-rose-50 dark:bg-rose-950/60',
      text: 'text-rose-600 dark:text-rose-400',
      border: 'border-rose-200/80 dark:border-rose-900/60'
    }
  ]

  const displayedShortcuts = activeWorkout ? liveWorkoutShortcuts : primaryShortcuts

  const aiFeatures = [
    {
      icon: 'sparkles',
      title: 'پاسخ‌دهی آنی با مدل هوشمند Gemini 3.8 Flash',
      desc: 'تحلیل سیستم‌های تمرینی، دوره‌های کات و حجم، و تنظیم علمی ست‌ها و تکرارها.',
    },
    {
      icon: 'dumbbell',
      title: 'پیشنهاد هوشمند تعویض دستگاه‌های باشگاه',
      desc: 'جایگزینی سریع حرکات در صورت اشغال بودن دستگاه بر اساس منحنی مقاومت و آناتومی.',
    },
    {
      icon: 'bolt',
      title: 'تنظیم خودکار حجم و وزنه‌ها بر اساس خستگی (Autoregulation)',
      desc: 'پیشنهاد وزنه‌های مناسب هر ست بر اساس خستگی فیزیولوژیک و سوابق ثبت‌شده.',
    },
    {
      icon: 'chart',
      title: 'برنامه‌ریزی و طراحی دوره‌های تمرینی اختصاصی',
      desc: 'ارائه برنامه‌های هفتگی منطبق با اهداف هایپرتروفی، قدرت، کات و تفکیک عضلانی.',
    },
  ]

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col bg-[#f5f7fb] dark:bg-[#09090b] text-[var(--label)] overflow-x-hidden select-none">
      {/* 1. Atmospheric Ambient Glows (Fixed full-bleed layer, no clipping on scroll) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {/* Top-right radiant sky blue & cyan energy glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-sky-400/30 via-blue-500/20 to-transparent blur-3xl dark:from-blue-600/20 dark:via-cyan-600/15 dark:to-transparent" />
        {/* Center-left electric violet & purple glow */}
        <div className="absolute top-1/3 -left-28 w-96 h-96 rounded-full bg-gradient-to-tr from-purple-400/25 via-indigo-500/20 to-transparent blur-3xl dark:from-purple-900/25 dark:via-indigo-950/20 dark:to-transparent" />
        {/* Bottom subtle emerald/cyan recovery aura */}
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[32rem] h-64 rounded-full bg-gradient-to-t from-emerald-400/15 via-sky-300/10 to-transparent blur-3xl dark:from-blue-950/30 dark:to-transparent" />
      </div>

      {/* 2. Top Navigation Bar (Fixed Header) */}
      <header
        className="fixed top-0 left-0 right-0 z-30 w-full border-b border-black/[0.04] dark:border-white/[0.06] backdrop-blur-md bg-white/90 dark:bg-[#09090b]/90 shadow-2xs"
        style={{ paddingTop: 'var(--sat, 0px)' }}
      >
        <div className="max-w-2xl mx-auto px-4 pt-3 pb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
          {/* History / Archive Button */}
          <button
            type="button"
            onClick={() => {
              setIsSelectionMode(false)
              setSelectedSessionIds([])
              setShowHistorySheet(true)
            }}
            className="group relative flex items-center justify-center w-9 h-9 rounded-xl border border-blue-200/70 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.06] text-blue-600 dark:text-blue-400 shadow-xs hover:bg-blue-50/50 dark:hover:bg-white/[0.1] active:scale-95 transition-all cursor-pointer"
            aria-label={isFa ? 'تاریخچه گفتگوها' : 'Chat history'}
          >
            <Icon name="history" style={{ fontSize: 17 }} />
            {chatSessions.length > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-[10px] font-bold text-white shadow-xs">
                {formatDigits(chatSessions.length)}
              </span>
            )}
          </button>

          {/* New Chat Button */}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={startNewChat}
              className="flex items-center gap-1.5 h-9 px-3 rounded-xl border border-blue-200/70 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.06] text-[12px] font-bold text-blue-600 dark:text-blue-400 shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <Icon name="plus" style={{ fontSize: 14 }} />
              <span>{isFa ? 'گفتگوی جدید' : 'New chat'}</span>
            </button>
          )}
        </div>

        {/* Admin Model Selector Dropdown (Visible only for admin or localhost) */}
        {isAdmin && (
          <div ref={modelDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setShowModelDropdown(prev => !prev)}
              className="flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-purple-400/40 dark:border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/15 text-purple-700 dark:text-purple-300 shadow-xs active:scale-95 transition-all cursor-pointer font-bold text-[11px]"
              aria-label={isFa ? 'انتخاب مدل هوش مصنوعی (حالت ادمین)' : 'AI Model Selector (Admin Mode)'}
            >
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500" />
              </span>
              <span className="text-[9px] tracking-wider uppercase px-1 py-0.5 rounded bg-purple-600/20 dark:bg-purple-400/20 font-black text-purple-700 dark:text-purple-300">
                {isFa ? 'ادمین' : 'ADMIN'}
              </span>
              <span className="truncate max-w-[80px] sm:max-w-[120px]">
                {isFa ? activeModel.nameFa : activeModel.name}
              </span>
              <Icon
                name="chevronDown"
                style={{
                  fontSize: 12,
                  transform: showModelDropdown ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease'
                }}
              />
            </button>

            {/* Model Selection Dropdown Popover */}
            {showModelDropdown && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-76 sm:w-84 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#121320]/95 backdrop-blur-xl shadow-2xl p-2.5 z-50 text-start animate-fade-in">
                {/* Popover Header */}
                <div className="flex items-center justify-between px-2 pt-1 pb-2 border-b border-black/[0.06] dark:border-white/[0.08] mb-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-purple-600 flex items-center justify-center text-white text-[10px]">
                      <Icon name="sparkles" style={{ fontSize: 11 }} />
                    </div>
                    <span className="text-[12px] font-black text-[var(--label)]">
                      {isFa ? 'انتخاب مدل و ارائه‌دهنده' : 'AI Provider & Model'}
                    </span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                    {isFa ? 'API فعال' : 'API Ready'}
                  </span>
                </div>

                {/* Models List */}
                <div className="space-y-1.5 max-h-72 overflow-y-auto pr-0.5">
                  {AI_MODELS_CATALOG.map(m => {
                    const isSelected = m.id === activeModel.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectModel(m)}
                        className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-start transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-purple-500/15 border border-purple-500/40 dark:bg-purple-950/60'
                            : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.06] border border-transparent'
                        }`}
                      >
                        <div className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 ${
                          m.provider === 'thk'
                            ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                            : m.provider === 'gemini'
                            ? 'bg-gradient-to-tr from-blue-600 to-cyan-500'
                            : 'bg-gradient-to-tr from-emerald-600 to-teal-500'
                        }`}>
                          <Icon name={m.provider === 'thk' ? 'cpu' : m.provider === 'gemini' ? 'sparkles' : 'shield'} style={{ fontSize: 14 }} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 justify-between">
                            <span className="text-[12px] font-bold text-[var(--label)] truncate">
                              {isFa ? m.nameFa : m.name}
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                              m.provider === 'thk'
                                ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300'
                                : m.provider === 'gemini'
                                ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                                : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              {isFa ? m.tagFa : m.tagEn}
                            </span>
                          </div>

                          <p className="text-[10px] leading-tight text-[var(--label-2)] mt-0.5 line-clamp-2">
                            {isFa ? m.descriptionFa : m.descriptionEn}
                          </p>
                        </div>

                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[9px] shrink-0 self-center">
                            <Icon name="check" style={{ fontSize: 10 }} />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* API Key Status Footer */}
                <div className="mt-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[10px] text-[var(--label-3)] px-1">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                    <span>TokenHarbor (thk_live)</span>
                  </span>
                  <span className="font-mono text-purple-600 dark:text-purple-400">DeepSeek & Llama</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Back / Close Button */}
        <button
          type="button"
          onClick={() => nav(-1)}
          className="flex items-center justify-center w-9 h-9 rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.06] text-[var(--label)] shadow-xs hover:bg-black/[0.02] dark:hover:bg-white/[0.1] active:scale-95 transition-all cursor-pointer"
          aria-label={isFa ? 'بازگشت' : 'Back'}
        >
          <Icon name="chevronRight" style={{ fontSize: 18 }} />
        </button>
        </div>
      </header>

      {/* Header Spacer (keeps content clear of fixed navigation bar) */}
      <div className="w-full shrink-0 pointer-events-none" style={{ height: 'calc(var(--sat, 0px) + 57px)' }} aria-hidden="true" />

      {/* In-Gym Active Workout & Live Rest Timer HUD Banner (Top Live Activity - only shown during active chat) */}
      {messages.length > 0 && (
        timer && timer.left > 0 ? (
          <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-blue-500/15 border border-emerald-500/30 dark:border-emerald-400/30 bg-white/95 dark:bg-[#141522]/95 backdrop-blur-xl shadow-xs animate-slide-up text-start">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Icon name="timer" style={{ fontSize: 16 }} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        {isFa ? 'استراحت بین ست‌ها (ATP-CP)' : 'ATP-CP Rest'}
                      </span>
                      {timer.paused && (
                        <span className="text-[9px] bg-amber-500 text-white font-bold px-1.5 py-0.2 rounded-full">
                          {isFa ? 'متوقف' : 'PAUSED'}
                        </span>
                      )}
                    </div>
                    <span className="text-[15px] font-black font-mono text-[var(--label)] leading-none mt-0.5">
                      {formatDigits(`${Math.floor(timer.left / 60)}:${String(timer.left % 60).padStart(2, '0')}`)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => adjustRest(15)}
                    className="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold transition-all cursor-pointer"
                    title={isFa ? 'افزایش ۱۵ ثانیه' : '+15s'}
                  >
                    {isFa ? '+۱۵ث' : '+15s'}
                  </button>
                  <button
                    type="button"
                    onClick={() => timer.paused ? resumeRest() : pauseRest()}
                    className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 text-[var(--label)] flex items-center justify-center transition-all cursor-pointer"
                    title={timer.paused ? (isFa ? 'ادامه' : 'Resume') : (isFa ? 'توقف' : 'Pause')}
                  >
                    <Icon name={timer.paused ? 'play' : 'pause'} style={{ fontSize: 13 }} />
                  </button>
                  <button
                    type="button"
                    onClick={stopRest}
                    className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-rose-500 hover:text-white text-[var(--label-2)] text-[11px] font-bold transition-all cursor-pointer"
                    title={isFa ? 'اتمام استراحت' : 'Skip'}
                  >
                    {isFa ? 'رد' : 'Skip'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : activeWorkout ? (
          <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2 animate-fade-in">
            <div className="p-2.5 px-3 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-cyan-500/10 border border-blue-400/25 dark:border-blue-500/25 bg-white/90 dark:bg-[#141522]/90 backdrop-blur-xl shadow-xs text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="text-[12px] font-bold text-[var(--label)] truncate">
                    {activeWorkout.name || (isFa ? 'تمرین روز' : 'Workout Session')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startRest(90)}
                    className="px-2 py-1 rounded-lg bg-blue-100/80 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 hover:bg-blue-200 font-bold transition-all cursor-pointer text-[10.5px]"
                  >
                    ⏱ {isFa ? '۹۰ث' : '90s'}
                  </button>
                  <button
                    type="button"
                    onClick={() => nav('/workout')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-[11px] shadow-xs cursor-pointer"
                  >
                    <span>{isFa ? 'ورود' : 'Workout'}</span>
                    <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null
      )}

      {/* Pinned Tactical Advice Banner (In-Gym Reference) */}
      {pinnedAdvice && (
        <div className="relative z-20 w-full max-w-2xl mx-auto px-4 pt-2">
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-blue-500/15 via-indigo-500/10 to-purple-500/15 border border-blue-400/30 dark:border-blue-500/30 backdrop-blur-md shadow-xs animate-fade-in text-start">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Icon name="bookmark" style={{ fontSize: 13 }} />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  {isFa ? 'نکته پین‌شده تمرین' : 'Pinned Workout Cue'}
                </span>
                <p className="text-[12px] font-bold text-[var(--label)] truncate m-0">
                  {pinnedAdvice.text}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPinnedAdvice(null)
                try { localStorage.removeItem(PINNED_ADVICE_KEY) } catch {}
                toast(isFa ? 'پین نکته برداشته شد' : 'Unpinned cue')
              }}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[var(--label-2)] hover:text-rose-600 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              title={isFa ? 'حذف پین' : 'Unpin'}
            >
              <Icon name="close" style={{ fontSize: 12 }} />
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Chat Scroll View */}
      <main ref={scrollRef} className={`relative z-10 flex-1 overflow-y-auto px-4 pt-4 ${messages.length === 0 ? 'pb-24' : 'pb-36'} max-w-2xl w-full mx-auto`}>
        {messages.length === 0 ? (
          /* Empty / Welcome State */
          <div className="flex flex-col items-center justify-center pt-4 pb-6 text-center animate-fade-in">
            {/* Animated BioPod Vector Mark */}
            <div className="relative mb-3 flex items-center justify-center">
              <BioPodLogo size={52} interactive={true} />
            </div>

            {/* Welcome Typography */}
            <h1 className="text-[19px] sm:text-[20px] font-black tracking-tight text-[var(--label)] m-0 mb-1.5 leading-tight">
              {isFa ? 'سلام، من دستیار هوشمند سلامت و تمرین توام!' : 'Hello, I am your smart health & workout assistant!'}
            </h1>
            <p className="text-[13px] leading-relaxed text-[var(--label-2)] max-w-sm m-0 mb-3.5 font-medium px-2">
              {isFa
                ? (isLiveWorkout
                    ? (currentExName ? `حین اجرای «${currentExName}» همراهتم` : 'تمرین جاری فعاله؛ سوالت رو بپرس')
                    : 'امروز چجوری میتونم کمکت کنم؟')
                : (isLiveWorkout
                    ? (currentExName ? `Guiding you through ${currentExName}` : 'Workout in progress; ask anything')
                    : 'How can I help you today?')}
            </p>

            {/* In-Gym Adaptive Mode: Live workout banner on TOP + 2 quick gym chips */}
            {isLiveWorkout ? (
              <div className="w-full flex flex-col gap-2.5 animate-fade-in">
                {/* Active Rest Timer or Active Workout Banner */}
                {timer && timer.left > 0 ? (
                  <div className="w-full p-3 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-blue-500/15 border border-emerald-500/35 dark:border-emerald-400/30 bg-white/95 dark:bg-[#141522]/95 backdrop-blur-xl shadow-xs text-start animate-slide-up">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Icon name="timer" style={{ fontSize: 16 }} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                              {isFa ? 'استراحت بین ست‌ها (ATP-CP)' : 'ATP-CP Rest'}
                            </span>
                            {timer.paused && (
                              <span className="text-[9px] bg-amber-500 text-white font-bold px-1.5 py-0.2 rounded-full">
                                {isFa ? 'متوقف' : 'PAUSED'}
                              </span>
                            )}
                          </div>
                          <span className="text-[15px] font-black font-mono text-[var(--label)] leading-none mt-0.5">
                            {formatDigits(`${Math.floor(timer.left / 60)}:${String(timer.left % 60).padStart(2, '0')}`)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => adjustRest(15)}
                          className="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                          title={isFa ? 'افزایش ۱۵ ثانیه' : '+15s'}
                        >
                          {isFa ? '+۱۵ث' : '+15s'}
                        </button>
                        <button
                          type="button"
                          onClick={() => timer.paused ? resumeRest() : pauseRest()}
                          className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 text-[var(--label)] flex items-center justify-center transition-all cursor-pointer active:scale-95"
                          title={timer.paused ? (isFa ? 'ادامه' : 'Resume') : (isFa ? 'توقف' : 'Pause')}
                        >
                          <Icon name={timer.paused ? 'play' : 'pause'} style={{ fontSize: 13 }} />
                        </button>
                        <button
                          type="button"
                          onClick={stopRest}
                          className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-rose-500 hover:text-white text-[var(--label-2)] text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                          title={isFa ? 'اتمام استراحت' : 'Skip'}
                        >
                          {isFa ? 'رد' : 'Skip'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : activeWorkout ? (
                  <div className="w-full p-3 rounded-2xl bg-gradient-to-r from-blue-500/[0.08] via-indigo-500/[0.06] to-cyan-500/[0.08] dark:from-blue-500/[0.12] dark:via-indigo-500/[0.1] dark:to-cyan-500/[0.12] border border-blue-400/25 dark:border-blue-500/30 backdrop-blur-md shadow-2xs text-start animate-fade-in">
                    {/* Line 1: Active Workout Title & Navigate Button */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-300">
                            {isFa ? 'تمرین جاری' : 'Active Workout'}
                          </span>
                          <span className="text-[12.5px] font-bold text-[var(--label)] truncate mt-0.5">
                            {activeWorkout.name || (isFa ? 'تمرین روز' : 'Workout Session')}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => nav('/workout')}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-[11.5px] shadow-xs hover:opacity-95 active:scale-95 transition-all cursor-pointer shrink-0"
                      >
                        <span>{isFa ? 'ورود به تمرین' : 'Workout'}</span>
                        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
                      </button>
                    </div>

                    {/* Line 2: Inter-set Rest Timers (Clean action bar, no overflow) */}
                    <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-black/[0.04] dark:border-white/[0.06]">
                      <span className="text-[11px] font-bold text-[var(--label-2)] shrink-0">
                        {isFa ? 'تایمر استراحت:' : 'Rest timer:'}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startRest(90)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-100/80 dark:bg-blue-950/70 hover:bg-blue-200 text-blue-800 dark:text-blue-300 text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                        >
                          <Icon name="timer" style={{ fontSize: 11 }} />
                          <span>{isFa ? '۹۰ث استراحت' : '90s rest'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startRest(120)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-100/80 dark:bg-indigo-950/70 hover:bg-indigo-200 text-indigo-800 dark:text-indigo-300 text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                        >
                          <Icon name="timer" style={{ fontSize: 11 }} />
                          <span>{isFa ? '۱۲۰ث سنگین' : '120s heavy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* 2 Focused In-Gym Quick Action Chips (Live Swap & Next Weight) */}
                <div className="w-full grid grid-cols-2 gap-2">
                  {liveWorkoutShortcuts.slice(0, 2).map(sc => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleSend(sc.prompt)}
                      className="group relative flex items-center gap-2.5 p-2.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white/95 dark:bg-[#141522]/95 shadow-xs hover:border-blue-400/50 hover:shadow-sm active:scale-[0.98] transition-all text-start cursor-pointer overflow-hidden min-h-[64px]"
                    >
                      <div className={`flex items-center justify-center w-8 h-8 rounded-xl ${sc.bg} ${sc.text} border ${sc.border} shrink-0 group-hover:scale-105 transition-transform`}>
                        <Icon name={sc.icon} style={{ fontSize: 15 }} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11.5px] font-black text-[var(--label)] line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {sc.label}
                        </span>
                        <span className="text-[9.5px] text-[var(--label-3)] line-clamp-1 mt-0.5 font-medium">
                          {sc.desc}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Idle State: 4 Primary Shortcuts + Specialist Prompt Bank Trigger */
              <>
                {/* 4 Primary Workout Shortcuts Grid (2x2 layout) */}
                <div className="w-full grid grid-cols-2 gap-2.5 sm:gap-3 mb-3">
                  {primaryShortcuts.map(sc => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleSend(sc.prompt)}
                      className="group relative flex flex-col items-start justify-between p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#141522] shadow-xs hover:border-purple-400/60 dark:hover:border-purple-500/50 hover:shadow-md hover:shadow-purple-500/5 active:scale-[0.98] transition-all text-start cursor-pointer overflow-hidden min-h-[106px]"
                    >
                      {/* Subtle Corner Glow matching the category */}
                      <div className={`absolute -top-6 -right-6 w-16 h-16 rounded-full bg-gradient-to-br ${sc.gradient} opacity-15 blur-lg group-hover:opacity-35 transition-opacity`} />

                      <div className="w-full flex items-center justify-between mb-2 z-10">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-xl ${sc.bg} ${sc.text} border ${sc.border} group-hover:scale-105 transition-transform`}>
                          <Icon name={sc.icon} style={{ fontSize: 15 }} />
                        </div>
                        <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-black/[0.03] dark:bg-white/[0.06] text-[var(--label-2)]">
                          {sc.badge}
                        </span>
                      </div>

                      <div className="w-full flex flex-col min-w-0 z-10">
                        <span className="text-[12.5px] font-black text-[var(--label)] line-clamp-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          {sc.label}
                        </span>
                        {sc.desc && (
                          <span className="text-[10.5px] text-[var(--label-3)] line-clamp-1 mt-0.5 font-medium">
                            {sc.desc}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Collapsible Specialist Prompt Bank Trigger ("همه‌ی پرسش‌ها") */}
                <button
                  type="button"
                  onClick={() => setShowLibrarySheet(true)}
                  dir={isFa ? 'rtl' : 'ltr'}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.04] backdrop-blur-md text-[var(--label)] shadow-2xs hover:border-purple-400/50 hover:bg-white dark:hover:bg-[#161726] transition-all active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                      <Icon name="sparkles" style={{ fontSize: 13 }} />
                    </div>
                    <span className="text-[13px] font-black text-purple-700 dark:text-purple-300">
                      {isFa ? 'همه‌ی پرسش‌ها' : 'All Prompts'}
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400">
                      {formatDigits(totalSpecialistPromptsCount)}
                    </span>
                  </div>
                  <div className="flex items-center text-[var(--label-3)]">
                    <Icon name="chevronDown" style={{ fontSize: 14 }} />
                  </div>
                </button>
              </>
            )}

            {/* Welcome Input Card (matches reference mockup 1.png) */}
            <div
              dir={isFa ? 'rtl' : 'ltr'}
              className="w-full mt-3 rounded-[26px] border border-black/[0.07] dark:border-white/[0.1] bg-white dark:bg-[#141522] p-3.5 sm:p-4 shadow-sm text-start transition-all focus-within:border-purple-400/60 dark:focus-within:border-purple-500/50 focus-within:shadow-md focus-within:shadow-purple-500/5"
            >
              <textarea
                ref={messages.length === 0 ? inputRef : null}
                rows={2}
                value={inputText}
                onChange={handleTextareaChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder={isFa ? 'پیام خود را اینجا بنویسید ...' : 'Type your message here...'}
                className="w-full bg-transparent text-[14px] leading-relaxed text-[var(--label)] placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:outline-none resize-none min-h-[56px] text-start"
                dir="auto"
              />

              <div dir="ltr" className="flex items-center justify-between pt-2">
                {/* Left (in LTR): Plus circle button to open prompt bank */}
                <button
                  type="button"
                  onClick={() => setShowLibrarySheet(true)}
                  className="w-9 h-9 rounded-full border border-black/15 dark:border-white/20 bg-transparent text-[var(--label-2)] hover:text-purple-600 hover:border-purple-400 dark:hover:text-purple-400 flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                  aria-label={isFa ? 'بانک سناریوها' : 'Prompt bank'}
                  title={isFa ? 'بانک سناریوها' : 'Prompt bank'}
                >
                  <Icon name="plus" style={{ fontSize: 16 }} />
                </button>

                {/* Right (in LTR): Send arrow circle button */}
                <button
                  type="button"
                  disabled={!inputText.trim() && !isLoading}
                  onClick={() => handleSend()}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    inputText.trim()
                      ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-xs hover:opacity-95 active:scale-90 cursor-pointer'
                      : 'bg-black/[0.08] dark:bg-white/[0.1] text-black/35 dark:text-white/35 cursor-not-allowed'
                  }`}
                  aria-label={isFa ? 'ارسال پیام' : 'Send'}
                >
                  {isLoading ? (
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Icon name="arrowUp" style={{ fontSize: 16 }} />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Active Chat Conversation List */
          <div className="flex flex-col gap-4">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user'

              return (
                <div
                  key={msg.id || index}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fade-in`}
                >
                  {/* Bubble Container */}
                  <div className="flex items-start gap-2.5 max-w-[88%] sm:max-w-[80%]">
                    {!isUser && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-blue-500/25 mt-0.5">
                        <Icon name="sparkles" style={{ fontSize: 15 }} />
                      </div>
                    )}

                    <div className="flex flex-col min-w-0">
                      <div
                        className={`rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${
                          isUser
                            ? 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 text-white rounded-tr-xs shadow-md shadow-blue-600/20 font-medium'
                            : 'bg-white/95 dark:bg-[#141522]/95 text-[var(--label)] rounded-tl-xs border border-blue-100/80 dark:border-blue-900/40 shadow-[0_4px_20px_rgba(37,99,235,0.06)]'
                        }`}
                      >
                        {/* Text Content with Structured Markdown & BiDi Support */}
                        {isUser ? (
                          <div className="whitespace-pre-line break-words select-text">
                            {msg.text}
                          </div>
                        ) : (
                          <FormattedAssistantMessage text={msg.text} exercises={msg.exercises} isFa={isFa} />
                        )}

                        {/* Interactive Exercise Cards Embedded in Bot Reply */}
                        {!isUser && msg.exercises && msg.exercises.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-blue-100/70 dark:border-white/[0.08] flex flex-col gap-2">
                            <span className="text-[11px] font-black text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                              <Icon name="dumbbell" style={{ fontSize: 13 }} />
                              {isFa ? 'حرکات پیشنهادی در کاتالوگ (لمس برای مشاهده جزئیات و ویدیو):' : 'Suggested catalogue exercises (tap for video & details):'}
                            </span>
                            <div className="flex flex-col gap-1.5">
                              {msg.exercises.map((item, exIdx) => (
                                <AssistantExerciseCard key={exIdx} item={item} isFa={isFa} />
                              ))}
                            </div>

                            {/* Biomechanical Safety Guardrail Shield Badge */}
                            {msg.guardrailAlerts && msg.guardrailAlerts.length > 0 && (
                              <div className="mt-2 p-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 flex items-start gap-2 text-amber-800 dark:text-amber-200 text-[11px] font-medium leading-snug">
                                <Icon name="shield" style={{ fontSize: 14, color: '#f59e0b', flexShrink: 0, marginTop: 2 }} />
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-bold text-[11px] text-amber-900 dark:text-amber-100">
                                    {isFa ? 'گاردریل ایمنی مفاصل (Auto Joint-Guard):' : 'Joint Safety Guardrail:'}
                                  </span>
                                  {msg.guardrailAlerts.map((alert, aIdx) => (
                                    <span key={aIdx}>{alert}</span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Save All Exercises as Routine in Plan */}
                            {msg.exercises.length >= 2 && (
                              <button
                                type="button"
                                onClick={() => handleSaveAsRoutine(msg.exercises, index)}
                                disabled={savedRoutineIndices[index]}
                                className={`w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-[12px] font-bold shadow-xs transition-all cursor-pointer ${
                                  savedRoutineIndices[index]
                                    ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                                    : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:opacity-95 text-white active:scale-[0.985] shadow-purple-600/20'
                                }`}
                              >
                                <Icon name={savedRoutineIndices[index] ? 'check' : 'bookmark'} style={{ fontSize: 13 }} />
                                <span>
                                  {savedRoutineIndices[index]
                                    ? (isFa ? 'برنامه در تب پلن ذخیره شد ✓' : 'Routine saved to Plan ✓')
                                    : (isFa ? 'ذخیره این حرکات به عنوان برنامه در تب پلن' : 'Save as new routine in Plan')}
                                </span>
                              </button>
                            )}
                          </div>
                        )}

                        {/* Metric Tiles Embedded in Bot Reply */}
                        {!isUser && msg.metrics && msg.metrics.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-blue-100 dark:border-white/[0.08] grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {msg.metrics.map((m, mIdx) => (
                              <div
                                key={mIdx}
                                className="p-2.5 rounded-xl bg-gradient-to-br from-blue-50/70 to-indigo-50/50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200/60 dark:border-indigo-800/50 flex flex-col"
                              >
                                <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300">
                                  {m.label}
                                </span>
                                <span className="text-[14px] font-black text-blue-950 dark:text-blue-100 mt-0.5">
                                  {formatDigits(m.value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Action Link Button if provided */}
                        {!isUser && msg.action && (
                          <div className="mt-3 pt-2">
                            <button
                              type="button"
                              onClick={() => nav(msg.action.route)}
                              className="w-full flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:opacity-95 active:scale-[0.98] text-white text-[12px] font-bold shadow-md shadow-blue-600/25 transition-all cursor-pointer"
                            >
                              <span>{msg.action.label}</span>
                              <Icon name={isFa ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 14 }} />
                            </button>
                          </div>
                        )}

                        {/* 1-Tap Circuit Breaker Reset if Tripped */}
                        {!isUser && msg.text && (msg.text.includes('Circuit Breaker') || msg.text.includes('مدار شکن')) && (
                          <div className="mt-3 pt-2">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await fetch('/api/assistant/circuit-breaker/reset', { method: 'POST' });
                                  toast(isFa ? 'مدار شکن ریست شد (CLOSED). سرور آماده دریافت مجدد است.' : 'Circuit breaker reset successfully');
                                } catch (e) {
                                  toast(isFa ? 'خطا در ارتباط با سرور' : 'Failed to reach server');
                                }
                              }}
                              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white text-[11.5px] font-bold shadow-md shadow-purple-600/25 transition-all cursor-pointer"
                            >
                              <Icon name="refresh" style={{ fontSize: 13 }} />
                              <span>{isFa ? 'وصل مجدد و ریست مدار شکن (Reset Circuit Breaker)' : 'Reset Circuit Breaker'}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Bot Feedback & Timestamp Row */}
                      {!isUser && (
                        <div className="flex items-center justify-between px-1 mt-1.5 text-[11px] text-[var(--label-3)]">
                          <div className="flex items-center gap-2">
                            <span>{msg.time}</span>
                            {msg.isCached && (
                              <span className="inline-flex items-center gap-1 text-[9.5px] text-cyan-700 dark:text-cyan-300 font-bold bg-cyan-50 dark:bg-cyan-950/60 px-1.5 py-0.5 rounded-md border border-cyan-200/50 dark:border-cyan-800/40">
                                ⚡ {isFa ? 'پاسخ آنی (کش)' : 'Cached'}
                              </span>
                            )}
                            {msg.isLiveLlm && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-md border border-emerald-200/50 dark:border-emerald-800/40">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {msg.provider || (isFa ? 'هوش مصنوعی TokenHarbor' : 'TokenHarbor AI')}
                              </span>
                            )}
                            {msg.latencyMs && (
                              <span className="text-[10px] text-[var(--label-3)] font-mono">
                                {formatDigits(msg.latencyMs)}ms
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* Pin Advice Button */}
                            <button
                              type="button"
                              onClick={() => handleTogglePinAdvice(msg)}
                              className={`flex items-center gap-1 transition-colors cursor-pointer ${
                                pinnedAdvice?.id === msg.id
                                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                                  : 'hover:text-blue-600'
                              }`}
                              title={isFa ? 'پین کردن نکته در بالای صفحه' : 'Pin cue'}
                            >
                              <Icon name="bookmark" style={{ fontSize: 12 }} />
                              <span>{pinnedAdvice?.id === msg.id ? (isFa ? 'پین‌شده' : 'Pinned') : (isFa ? 'پین' : 'Pin')}</span>
                            </button>
                            <span>•</span>

                            {/* Save to Day Note Button */}
                            <button
                              type="button"
                              onClick={() => handleSaveToDayNote(msg.text, index)}
                              className={`flex items-center gap-1 transition-colors cursor-pointer ${
                                isMessageSavedInNote(msg.text, index)
                                  ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                                  : 'hover:text-emerald-600'
                              }`}
                              title={isFa ? 'ثبت نکته در یادداشت امروز (Day Note)' : 'Save to Day Note'}
                            >
                              <Icon name={isMessageSavedInNote(msg.text, index) ? 'check' : 'pen'} style={{ fontSize: 11 }} />
                              <span>{isMessageSavedInNote(msg.text, index) ? (isFa ? 'ثبت شد' : 'Logged') : (isFa ? 'نوت روزانه' : 'Day Note')}</span>
                            </button>
                            <span>•</span>

                            <button
                              type="button"
                              onClick={() => copyToClipboard(msg.text, index)}
                              className="flex items-center gap-1 hover:text-blue-600 transition-colors cursor-pointer"
                              title={isFa ? 'کپی متن' : 'Copy'}
                            >
                              <Icon name="copy" style={{ fontSize: 12 }} />
                              <span>{copiedIndex === index ? (isFa ? 'کپی شد' : 'Copied') : (isFa ? 'کپی' : 'Copy')}</span>
                            </button>
                            <span>•</span>
                            <button
                              type="button"
                              onClick={() => toggleFeedback(msg.id, 'like')}
                              className={`p-1 rounded-md hover:text-emerald-600 transition-colors cursor-pointer ${
                                feedbackState[msg.id] === 'like' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''
                              }`}
                              aria-label={isFa ? 'مفید بود' : 'Helpful'}
                            >
                              <Icon name="thumbUp" style={{ fontSize: 13 }} />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFeedback(msg.id, 'dislike')}
                              className={`p-1 rounded-md hover:text-rose-600 transition-colors cursor-pointer ${
                                feedbackState[msg.id] === 'dislike' ? 'text-rose-600 dark:text-rose-400 font-bold' : ''
                              }`}
                              aria-label={isFa ? 'مفید نبود' : 'Not helpful'}
                            >
                              <Icon name="thumbDown" style={{ fontSize: 13 }} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Follow-up Quick Reply Chips directly under latest assistant response */}
                      {!isUser && index === messages.length - 1 && (() => {
                        const activeSuggestions = (msg.suggestions && msg.suggestions.length > 0)
                          ? msg.suggestions
                          : (isFa
                            ? ['توضیح بیشتر و نکات کلیدی', 'جایگزین بدون وزنه و دستگاه', 'کاهش فشار روی مفاصل', 'تکنیک دقیق و شیوه تنفس']
                            : ['More details & cues', 'Bodyweight alternative', 'Reduce joint stress', 'Breathing & execution technique'])

                        return (
                          <div className="mt-3 flex flex-wrap gap-1.5 animate-fade-in">
                            {activeSuggestions.map((sug, sugIdx) => (
                              <button
                                key={sugIdx}
                                type="button"
                                onClick={() => handleSend(sug)}
                                className="text-start px-3 py-1.5 rounded-full border border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-r from-blue-50/90 to-indigo-50/80 dark:from-blue-950/40 dark:to-indigo-950/40 text-blue-900 dark:text-blue-200 text-[11.5px] font-bold hover:border-blue-400 active:scale-95 transition-all shadow-xs cursor-pointer"
                              >
                                {sug}
                              </button>
                            ))}
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Sleek Native Chat Assistant Thinking Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2.5 max-w-[85%] animate-fade-in">
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-blue-500/25 mt-0.5">
                  <Icon name="sparkles" style={{ fontSize: 15 }} className="animate-pulse" />
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl rounded-tl-xs bg-white/95 dark:bg-[#141522]/95 border border-blue-100/80 dark:border-blue-900/40 shadow-xs">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-[12px] font-bold text-[var(--label-2)]">
                    {isFa ? 'در حال بررسی برنامه تمرینی و تحلیل...' : 'Analyzing workout plan & thinking...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} className="h-1" />
          </div>
        )}
      </main>

      {/* 4. Bottom Composer Dock (ONLY rendered during active chat conversation) */}
      {messages.length > 0 && (
        <footer
          className="fixed left-0 right-0 z-40 max-w-2xl mx-auto px-4 pb-2 pt-2 pointer-events-none bg-gradient-to-t from-[#f5f7fb] via-[#f5f7fb]/95 to-transparent dark:from-[#09090b] dark:via-[#09090b]/95 transition-[bottom] duration-150 ease-out"
          style={{
            bottom: keyboardOffset > 0 ? `${keyboardOffset}px` : 'calc(68px + var(--sab, 0px))'
          }}
        >
          <div className="pointer-events-auto">
            <div
              dir={isFa ? 'rtl' : 'ltr'}
              className="relative flex items-end gap-2 p-1.5 px-2 rounded-[22px] border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#181924]/95 backdrop-blur-xl shadow-lg shadow-black/[0.04] dark:shadow-black/40"
            >
              {/* Quick Prompt Library Trigger (+) */}
              <button
                type="button"
                onClick={() => setShowLibrarySheet(true)}
                className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full text-[var(--label-2)] hover:text-purple-600 hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-all active:scale-95 cursor-pointer mb-0.5"
                aria-label={isFa ? 'بانک سناریوها' : 'Prompt bank'}
                title={isFa ? 'بانک سناریوها' : 'Prompt bank'}
              >
                <Icon name="plus" style={{ fontSize: 16 }} />
              </button>

              {/* Auto-Resizing Multi-line Textarea */}
              <textarea
                ref={inputRef}
                rows={1}
                value={inputText}
                onChange={handleTextareaChange}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder={isFa ? 'پیام خود را اینجا بنویسید ...' : 'Type your message here...'}
                className="flex-1 bg-transparent px-2 py-1.5 text-[13.5px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none resize-none max-h-[120px] min-h-[36px] overflow-y-auto leading-relaxed text-start"
                dir="auto"
              />

              {/* Action Button: Send or Stop */}
              {isLoading ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-rose-600 text-white shadow-xs active:scale-90 transition-all cursor-pointer mb-0.5"
                  aria-label={isFa ? 'توقف پاسخ' : 'Stop generation'}
                  title={isFa ? 'توقف پاسخ' : 'Stop'}
                >
                  <span className="w-2.5 h-2.5 rounded-xs bg-white" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!inputText.trim()}
                  onClick={() => handleSend()}
                  className={`flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full transition-all mb-0.5 ${
                    inputText.trim()
                      ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-xs active:scale-90 cursor-pointer'
                      : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-3)] cursor-not-allowed'
                  }`}
                  aria-label={isFa ? 'ارسال پیام' : 'Send'}
                >
                  <Icon name="arrowUp" style={{ fontSize: 16 }} />
                </button>
              )}
            </div>
          </div>
        </footer>
      )}

      {/* 5. History & Archive Slide-Over Sheet (z-[100] overlays #tabbar completely) */}
      {showHistorySheet && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/65 backdrop-blur-md animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={() => setShowHistorySheet(false)}
          />
          <div className="relative z-10 w-full max-w-lg mx-auto bg-white dark:bg-[#141522] rounded-t-[32px] p-5 pb-[calc(24px+var(--sab,0px))] shadow-2xl max-h-[85vh] flex flex-col animate-slide-up border-t border-blue-200/50 dark:border-white/[0.08]">
            <div className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3.5" />

            {/* Sheet Header: Normal vs Selection Mode */}
            {isSelectionMode ? (
              <div className="flex items-center justify-between pb-3.5 border-b border-rose-100 dark:border-rose-950/60 bg-rose-50/50 dark:bg-rose-950/20 -mx-5 -mt-1 px-5 pt-2 rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1c1d2d] text-[12px] font-bold text-[var(--label)] hover:bg-black/[0.02] active:scale-95 transition-all cursor-pointer shadow-2xs"
                  >
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        selectedSessionIds.length === chatSessions.length && chatSessions.length > 0
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'border-black/30 dark:border-white/30 bg-transparent'
                      }`}
                    >
                      {selectedSessionIds.length === chatSessions.length && chatSessions.length > 0 && (
                        <Icon name="check" style={{ fontSize: 11 }} />
                      )}
                    </div>
                    <span>
                      {selectedSessionIds.length === chatSessions.length && chatSessions.length > 0
                        ? (isFa ? 'لغو انتخاب همه' : 'Deselect all')
                        : (isFa ? 'انتخاب همه' : 'Select all')}
                    </span>
                  </button>
                  <span className="text-[12px] font-extrabold text-rose-700 dark:text-rose-300">
                    {formatDigits(selectedSessionIds.length)} {isFa ? 'انتخاب شد' : 'selected'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsSelectionMode(false)
                    setSelectedSessionIds([])
                  }}
                  className="px-3 py-1.5 rounded-xl text-[12px] font-bold text-[var(--label-2)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer transition-colors"
                >
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.06] dark:border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xs">
                    <Icon name="history" style={{ fontSize: 16 }} />
                  </div>
                  <div>
                    <h3 className="text-[15.5px] font-black text-[var(--label)] m-0">
                      {isFa ? 'آرشیو گفتگوهای تمرینی' : 'Workout Conversation History'}
                    </h3>
                    <span className="text-[11px] text-[var(--label-2)] font-medium">
                      {formatDigits(chatSessions.length)} {isFa ? 'جلسه ذخیره‌شده' : 'saved sessions'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {chatSessions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsSelectionMode(true)
                        setSelectedSessionIds([])
                      }}
                      className="w-8 h-8 flex items-center justify-center rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer transition-all active:scale-95 shadow-2xs"
                      title={isFa ? 'مدیریت و حذف انتخابی گفتگوها' : 'Manage and delete sessions'}
                      aria-label={isFa ? 'حذف گفتگوها' : 'Delete sessions'}
                    >
                      <Icon name="trash" style={{ fontSize: 15 }} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowHistorySheet(false)
                      setIsSelectionMode(false)
                      setSelectedSessionIds([])
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer text-[var(--label)] transition-all active:scale-95"
                    aria-label={isFa ? 'بستن' : 'Close'}
                  >
                    <Icon name="xmark" style={{ fontSize: 16 }} />
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto py-2 divide-y divide-black/[0.04] dark:divide-white/[0.04]">
              {chatSessions.length === 0 ? (
                <div className="py-12 text-center text-[var(--label-3)] text-[13px]">
                  {isFa ? 'هیچ گفتگوی قبلی ذخیره نشده است.' : 'No saved conversations yet.'}
                </div>
              ) : (
                chatSessions.map(session => {
                  const isSelected = selectedSessionIds.includes(session.id)
                  const isCurrent = session.id === currentSessionId

                  return (
                    <div
                      key={session.id}
                      onClick={() => {
                        if (isSelectionMode) {
                          toggleSelectSession(session.id)
                        } else {
                          selectSession(session)
                        }
                      }}
                      className={`w-full py-3 px-3 rounded-2xl flex items-center gap-3 text-start transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50'
                          : isCurrent && !isSelectionMode
                          ? 'bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 font-bold border border-blue-200/60 dark:border-blue-900/40'
                          : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02] text-[var(--label)]'
                      }`}
                    >
                      {isSelectionMode && (
                        <div
                          className={`flex-shrink-0 w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                              : 'border-black/30 dark:border-white/30 bg-white dark:bg-[#181926]'
                          }`}
                        >
                          {isSelected && <Icon name="check" style={{ fontSize: 12 }} />}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h4 className="text-[13.5px] font-bold truncate m-0 mb-1">
                          {session.title}
                        </h4>
                        <p className="text-[11.5px] text-[var(--label-2)] truncate m-0 font-medium">
                          {session.preview || (isFa ? 'مشاهده گفتگو' : 'View session')}
                        </p>
                      </div>

                      <span className="flex-shrink-0 text-[10.5px] text-[var(--label-3)]">
                        {session.time}
                      </span>
                    </div>
                  )
                })
              )}
            </div>

            <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
              {isSelectionMode ? (
                <button
                  type="button"
                  disabled={selectedSessionIds.length === 0}
                  onClick={handleDeleteSelected}
                  className={`w-full py-3 rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 transition-all ${
                    selectedSessionIds.length > 0
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/25 cursor-pointer active:scale-[0.99]'
                      : 'bg-black/[0.05] dark:bg-white/[0.05] text-[var(--label-3)] cursor-not-allowed'
                  }`}
                >
                  <Icon name="trash" style={{ fontSize: 15 }} />
                  <span>
                    {selectedSessionIds.length > 0
                      ? (isFa ? `حذف ${formatDigits(selectedSessionIds.length)} گفتگوی انتخاب‌شده` : `Delete ${selectedSessionIds.length} Selected`)
                      : (isFa ? 'گفتگویی انتخاب نشده است' : 'Select sessions to delete')}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startNewChat}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white font-bold text-[13px] shadow-md shadow-blue-600/25 transition-all cursor-pointer"
                >
                  {isFa ? 'شروع گفتگوی جدید' : 'Start New Chat'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Prompt Bank & Specialist Library Sheet (z-[100] overlays #tabbar completely) */}
      {showLibrarySheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="prompt-bank-sheet-title"
          className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/65 backdrop-blur-md animate-fade-in select-none"
        >
          <div
            className="absolute inset-0"
            onClick={() => {
              setShowLibrarySheet(false)
              setLibrarySearch('')
            }}
          />
          <div className="relative z-10 w-full max-w-lg mx-auto bg-white/95 dark:bg-[#121320]/95 backdrop-blur-2xl rounded-t-[32px] sm:rounded-3xl p-4 sm:p-5 pb-[calc(20px+var(--sab,0px))] shadow-2xl max-h-[85vh] flex flex-col animate-slide-up border-t sm:border border-black/[0.08] dark:border-white/[0.12]">
            {/* Sheet Handle */}
            <div className="w-10 h-1 rounded-full bg-black/20 dark:bg-white/20 mx-auto mb-3" />

            {/* Header: Clean & uncrowded */}
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.05] dark:border-white/[0.08] mb-2 px-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Icon name="sparkles" style={{ fontSize: 13 }} />
                </div>
                <h3 id="prompt-bank-sheet-title" className="text-[15px] font-black tracking-tight text-[var(--label)] m-0">
                  {isFa ? 'بانک سناریوها و پرسش‌ها' : 'Prompt Bank'}
                </h3>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  {isFa ? `${formatDigits(totalSpecialistPromptsCount)} پرسش` : `${totalSpecialistPromptsCount}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowLibrarySheet(false)
                  setLibrarySearch('')
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[var(--label)] transition-all active:scale-90 cursor-pointer shrink-0"
                aria-label={isFa ? 'بستن' : 'Close'}
              >
                <Icon name="xmark" style={{ fontSize: 15 }} />
              </button>
            </div>

            {/* Clean, Compact Search Bar */}
            <div className="py-1">
              <div className="relative flex items-center rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.03] dark:bg-white/[0.04] focus-within:bg-white dark:focus-within:bg-[#171827] px-3 py-2 text-start focus-within:border-purple-500 transition-all">
                <span className="text-gray-400 dark:text-gray-500 me-2 flex-shrink-0">
                  <Icon name="search" style={{ fontSize: 14 }} />
                </span>
                <input
                  type="text"
                  value={librarySearch}
                  onChange={e => setLibrarySearch(e.target.value)}
                  placeholder={isFa ? 'جستجو در پرسش‌ها (اسکوات، پرس، دیسلود)...' : 'Search prompts...'}
                  className="w-full bg-transparent text-[12.5px] font-medium text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none"
                  dir="auto"
                />
                {librarySearch && (
                  <button
                    type="button"
                    onClick={() => setLibrarySearch('')}
                    className="w-5 h-5 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-[var(--label)] cursor-pointer"
                    aria-label={isFa ? 'پاک کردن جستجو' : 'Clear search'}
                  >
                    <Icon name="xmark" style={{ fontSize: 10 }} />
                  </button>
                )}
              </div>
            </div>

            {/* Prompts Content List - Sleek & Spaced, Uncluttered */}
            <div className="flex-1 overflow-y-auto py-1 space-y-3 no-scrollbar">
              {filteredSpecialists.length === 0 ? (
                <div className="py-10 text-center flex flex-col items-center justify-center text-[var(--label-3)] px-4">
                  <div className="w-10 h-10 rounded-2xl bg-black/[0.03] dark:bg-white/[0.05] flex items-center justify-center text-[var(--label-3)] mb-2">
                    <Icon name="search" style={{ fontSize: 18 }} />
                  </div>
                  <span className="text-[12.5px] font-bold text-[var(--label-2)]">
                    {isFa ? 'موردی متناسب با جستجو یافت نشد' : 'No matching prompts found'}
                  </span>
                  {librarySearch && (
                    <button
                      type="button"
                      onClick={() => setLibrarySearch('')}
                      className="mt-3 px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 text-[11px] font-bold cursor-pointer"
                    >
                      {isFa ? 'پاک کردن جستجو' : 'Clear search'}
                    </button>
                  )}
                </div>
              ) : (
                filteredSpecialists.map(group => (
                  <div key={group.id} className="flex flex-col space-y-1.5">
                    {/* Clean Section Header */}
                    <div className="flex items-center justify-between px-1.5 pt-2 pb-0.5">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-lg bg-purple-500/10 dark:bg-purple-400/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                          <Icon name={group.icon || 'dumbbell'} style={{ fontSize: 11 }} />
                        </div>
                        <span className="text-[12px] font-black text-[var(--label)]">
                          {group.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-[var(--label-3)]">
                        {formatDigits(group.prompts.length)} {isFa ? 'سناریو' : 'prompts'}
                      </span>
                    </div>

                    {/* Single-Sentence Punchy Prompt Rows */}
                    <div className="space-y-1.5">
                      {group.prompts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setShowLibrarySheet(false)
                            setLibrarySearch('')
                            handleSend(p.question)
                          }}
                          className="group w-full flex items-center justify-between text-start p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.025] hover:bg-purple-500/[0.08] dark:hover:bg-purple-500/[0.12] border border-black/[0.04] dark:border-white/[0.06] hover:border-purple-300 dark:hover:border-purple-700/60 transition-all cursor-pointer active:scale-[0.99]"
                        >
                          <div className="flex items-center gap-2.5 flex-1 pe-2 min-w-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500/40 dark:bg-purple-400/40 group-hover:bg-purple-600 shrink-0 transition-colors" />
                            <span className="text-[12.5px] font-semibold text-[var(--label)] group-hover:text-purple-950 dark:group-hover:text-purple-100 leading-normal transition-colors">
                              {p.title || p.question}
                            </span>
                          </div>
                          <div className="shrink-0 flex items-center text-[var(--label-3)] group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            <Icon
                              name={isFa ? 'chevronLeft' : 'chevronRight'}
                              style={{ fontSize: 13 }}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. Coming Soon Service Announcement Modal (z-[120] completely over everything on entry) */}
      {showComingSoonModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={() => setShowComingSoonModal(false)}
          />
          <div className="relative z-10 w-full max-w-sm mx-auto rounded-[28px] border border-blue-200/60 dark:border-white/[0.1] bg-white/95 dark:bg-[#151624]/95 backdrop-blur-2xl p-6 shadow-2xl shadow-blue-900/20 text-center animate-scale-in">
            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => setShowComingSoonModal(false)}
              className="absolute top-4 left-4 w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label)] transition-colors cursor-pointer"
              aria-label={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" style={{ fontSize: 15 }} />
            </button>

            {/* Glowing Icon Badge */}
            <div className="relative w-16 h-16 mx-auto mb-4 mt-1">
              <div className="w-full h-full rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 text-white flex items-center justify-center shadow-lg shadow-blue-500/35">
                <Icon name="sparkles" style={{ fontSize: 28 }} />
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 border-2 border-white dark:border-[#151624]" />
              </span>
            </div>

            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 text-[11px] font-black mb-2">
              <Icon name="bolt" style={{ fontSize: 13 }} />
              <span>{isFa ? 'دستیار هوشمند تمرین' : 'Smart Workout Assistant'}</span>
            </div>

            {/* Headline */}
            <h3 className="text-[18px] font-black tracking-tight text-[var(--label)] m-0 mb-2">
              {isFa ? 'به زودی این سرویس فعال می‌شود' : 'Service Coming Soon'}
            </h3>

            {/* Description */}
            <p className="text-[13px] leading-relaxed text-[var(--label-2)] m-0 mb-6 font-medium">
              {isFa
                ? 'زیرساخت هوش مصنوعی، مدل‌های بیومکانیک و اتصال سرور در حال راه‌اندازی است. در حال حاضر می‌توانید طراحی رابط کاربری و بانک سناریوها را مشاهده فرمایید.'
                : 'AI models, biomechanics reasoning, and live API connections are in active development. You can preview the interface and specialist prompt bank.'}
            </p>

            {/* Dismiss CTA Button */}
            <button
              type="button"
              onClick={() => setShowComingSoonModal(false)}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white font-extrabold text-[13px] shadow-md shadow-blue-600/30 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              {isFa ? 'متوجه شدم (مشاهده پیش‌نمایش)' : 'Got it (Preview)'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
