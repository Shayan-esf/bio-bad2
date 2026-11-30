import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { trRoutineName } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { glyphOf } from '@app/lib/glyphs.js'
import { startFlow } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import RoutinePreviewDrawer from '../../components/RoutinePreviewDrawer.jsx'
import { countItemSets } from './RoutineManagementSection.jsx'
import { EXIDX } from '../../../exercises/lib/exercises.js'

export default function RoutineCard({
  routine,
  days = [],
  muscles = [],
  color = 'purple',
  edit = false,
  isFlash = false,
  onEditToggle,
  onRemove,
  onDuplicate,
  reorderProps = {},
  nav,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const exCountNum = routine.ex?.length || 0
  const setsCount = (routine.ex || []).reduce((acc, x) => acc + countItemSets(x), 0)

  const longPressTimerRef = useRef(null)
  const isLongPressRef = useRef(false)
  const startPosRef = useRef({ x: 0, y: 0 })

  const handlePointerDown = e => {
    if (e.target.closest?.('button, a, input, select, textarea, [role=button]')) return
    isLongPressRef.current = false
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    startPosRef.current = { x: clientX, y: clientY }

    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current)
    longPressTimerRef.current = setTimeout(() => {
      isLongPressRef.current = true
      try {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(40)
        }
      } catch {}
      setDrawerOpen(prev => !prev)
    }, 450)
  }

  const handlePointerMove = e => {
    if (!longPressTimerRef.current) return
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const dx = Math.abs(clientX - startPosRef.current.x)
    const dy = Math.abs(clientY - startPosRef.current.y)
    if (dx > 10 || dy > 10) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const handlePointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  // Exercises categorization
  const exercises = routine.ex || []
  const cardioExCount = exercises.filter(x => EXIDX[x.id]?.cat === 'cardio' || EXIDX[x.id]?.bp === 'cardio').length
  const warmupExCount = exercises.filter(x => ['mobility', 'stretching', 'yoga', 'rehab', 'warmup'].includes(EXIDX[x.id]?.cat)).length
  const strengthExCount = exercises.length - cardioExCount - warmupExCount

  const rName = (routine.name || '').trim().toLowerCase()

  // Cardio & Warm-up material detection
  // A routine is pure cardio ONLY if explicitly configured, or all exercises are cardio without strength lifts
  const isCardio = routine.type === 'cardio' ||
    routine.category === 'cardio' ||
    (exercises.length > 0 && cardioExCount === exercises.length) ||
    (exercises.length > 0 && cardioExCount >= exercises.length * 0.75 && strengthExCount === 0) ||
    (exercises.length === 0 && /^(هوازی|cardio|hiit|دویدن|running)$/i.test(rName))

  // A routine is pure warm-up ONLY if explicitly configured, or all exercises are mobility/warmup
  const isWarmup = !isCardio && (
    routine.type === 'warmup' ||
    routine.category === 'warmup' ||
    (exercises.length > 0 && warmupExCount === exercises.length) ||
    (exercises.length === 0 && /^(گرم کردن|warmup|warm-up|موبیلیتی|mobility|کشش|stretching)$/i.test(rName))
  )

  // Has auxiliary cardio component in a strength session
  const hasCardioAddon = !isCardio && (cardioExCount > 0 || /هوازی|cardio/i.test(rName))

  // Card Material Styles based on type
  const glowStyle = isCardio
    ? 'var(--glow-activity, #dcfce7)'
    : isWarmup
    ? 'var(--glow-energy, #ffedd5)'
    : {
        blue: 'var(--glow-stress, #e0f2fe)',
        peach: 'var(--glow-energy, #ffedd5)',
        mint: 'var(--glow-activity, #dcfce7)',
        purple: 'var(--glow-sleep, #f3e8ff)',
      }[color] || 'var(--glow-sleep, #f3e8ff)'

  const cardBorderClass = isCardio
    ? 'border-emerald-500/30 dark:border-emerald-400/30 ring-1 ring-emerald-500/20 shadow-[0_4px_24px_-4px_rgba(16,185,129,0.12)]'
    : isWarmup
    ? 'border-amber-500/30 dark:border-amber-400/30 ring-1 ring-amber-500/15 shadow-[0_4px_24px_-4px_rgba(245,158,11,0.1)]'
    : 'border-black/[0.07] dark:border-white/[0.08] shadow-xs hover:shadow-md hover:border-blue-500/30 dark:hover:border-blue-400/30'

  const squircleTone = isCardio ? 'mint' : isWarmup ? 'peach' : color
  const displayIcon = isCardio
    ? (routine.emoji ? glyphOf(routine.emoji) : 'figureRun')
    : isWarmup
    ? (routine.emoji ? glyphOf(routine.emoji) : 'flame')
    : glyphOf(routine.emoji)

  const iconGradientClass = isCardio
    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20'
    : isWarmup
    ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20'
    : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20'

  const handleStartWorkout = (e) => {
    e.stopPropagation()
    startFlow([routine.id])
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
      className={`plan-routine relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border transition-all ${cardBorderClass} ${
        isFlash ? 'ring-2 ring-blue-500' : ''
      } ${!edit ? 'cursor-pointer active:scale-[0.99]' : ''}`}
      onTouchStart={!edit ? handlePointerDown : undefined}
      onTouchMove={!edit ? handlePointerMove : undefined}
      onTouchEnd={!edit ? handlePointerUp : undefined}
      onTouchCancel={!edit ? handlePointerUp : undefined}
      onMouseDown={!edit ? handlePointerDown : undefined}
      onMouseMove={!edit ? handlePointerMove : undefined}
      onMouseUp={!edit ? handlePointerUp : undefined}
      onMouseLeave={!edit ? handlePointerUp : undefined}
      onContextMenu={(e) => {
        if (isLongPressRef.current) e.preventDefault()
      }}
      onClick={(e) => {
        if (isLongPressRef.current) {
          isLongPressRef.current = false
          return
        }
      }}
      {...reorderProps}
    >
      {/* Corner Glow per DESIGN.md */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full blur-2xl opacity-40 dark:opacity-25 transition-opacity"
        style={{ background: glowStyle }}
      />

      {/* Atmospheric Texture for Cardio (Aerobic Speed / Mesh Accent) */}
      {isCardio && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] via-teal-500/[0.02] to-transparent" />
      )}

      {/* Atmospheric Texture for Warm-up (Warm Hearth Accent) */}
      {isWarmup && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.04] via-orange-500/[0.02] to-transparent" />
      )}

      <div className="relative p-3.5 sm:p-4 flex flex-col gap-3">
        {/* Top Header Row */}
        <div className="flex items-center gap-3">
          {edit && (
            <button
              type="button"
              className="w-7 h-7 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 flex items-center justify-center flex-none transition-colors border-0 cursor-pointer"
              aria-label={t('Delete {0}', routine.name)}
              onClick={(e) => {
                e.stopPropagation()
                onRemove(routine)
              }}
            >
              <Icon name="minus" style={{ fontSize: 14 }} />
            </button>
          )}

          <div className={`card-icon-squircle ${squircleTone} w-11 h-11 rounded-2xl flex items-center justify-center text-lg shrink-0 shadow-md ring-4 ring-black/[0.03] dark:ring-white/[0.05] ${iconGradientClass}`}>
            <Icon name={displayIcon} />
          </div>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              className="tt block w-full cursor-pointer rounded-sm text-start text-sm font-extrabold leading-snug text-[var(--label-1)] [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base"
              onClick={() => nav('/plan/r/' + routine.id)}
            >
              {trRoutineName(routine.name)}
            </button>
            <div className="ss mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--label-2)]">
              <span>
                {isCardio
                  ? (isFa ? 'هوازی' : 'Cardio')
                  : isWarmup
                    ? (isFa ? 'گرم کردن' : 'Warm-up')
                    : (isFa ? 'تمرین قدرتی' : 'Strength')}
              </span>
              {days.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="calendar" size={11} />
                  {days.join(isFa ? '، ' : ', ')}
                </span>
              )}
            </div>
          </div>

          {edit && (
            <button
              type="button"
              className="grid size-11 shrink-0 cursor-grab place-items-center rounded-lg text-[var(--label-2)] active:cursor-grabbing focus-visible:outline-2"
              aria-label={t('Move {0}', routine.name)}
              data-reorder-handle
            >
              <Icon name="chevronsUpDown" size={18} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-2 rounded-xl bg-[var(--surface-2)] px-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 py-2 text-xs text-[var(--label-2)]">
            <span>
              <strong className="text-sm tabular-nums text-[var(--label)]">{isFa ? toPersianDigits(exCountNum) : exCountNum}</strong>
              {' '}{isFa ? 'حرکت' : 'exercises'}
            </span>
            {!isCardio && !isWarmup && (
              <span>
                <span className="me-2" aria-hidden="true">·</span>
                <strong className="text-sm tabular-nums text-[var(--label)]">{isFa ? toPersianDigits(setsCount) : setsCount}</strong>
                {' '}{isFa ? 'ست' : 'sets'}
              </span>
            )}
          </div>
          {!edit && (
            <button
              type="button"
              aria-expanded={drawerOpen}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-1 text-xs font-bold text-blue-700 hover:underline focus-visible:outline-2 dark:text-blue-300"
              onClick={() => setDrawerOpen(value => !value)}
            >
              {drawerOpen ? (isFa ? 'بستن حرکات' : 'Hide exercises') : (isFa ? 'مشاهدهٔ حرکات' : 'View exercises')}
              <Icon name="chevronDown" size={12} className={drawerOpen ? 'rotate-180' : ''} />
            </button>
          )}
        </div>

        {/* Muscles Chips or Cardio / Warmup Attribute Badges */}
        {!isCardio && !isWarmup && (muscles.length > 0 || hasCardioAddon) && (
          <div className="hidden sm:flex flex-wrap gap-1.5">
            {muscles.map((m) => (
              <span
                key={m}
                className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-[var(--label)] border border-black/5 dark:border-white/10 shadow-2xs"
              >
                {t(m)}
              </span>
            ))}
            {hasCardioAddon && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Icon name="figureRun" style={{ fontSize: 11 }} />
                <span>{isFa ? '+ هوازی' : '+ Cardio'}</span>
              </span>
            )}
          </div>
        )}

        {/* Drawer Accordion for Exercises */}
        <AnimatePresence>
          {drawerOpen && !edit && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
            >
              <RoutinePreviewDrawer routine={routine} nav={nav} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-2 border-t border-[var(--sep)]">
          <button
            type="button"
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 px-3 rounded-xl text-xs sm:text-[13px] font-black text-white active:scale-95 transition-all shadow-sm border-0 cursor-pointer ${
              isCardio
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/25'
                : isWarmup
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-500/25'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25'
            }`}
            onClick={handleStartWorkout}
          >
            <Icon name="play" style={{ fontSize: 12 }} />
            <span>{isFa ? 'شروع تمرین' : t('Start')}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1 px-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all border-0 bg-transparent cursor-pointer"
              onClick={() => onDuplicate(routine)}
              title={isFa ? 'کپی روتین' : t('Copy')}
            >
              <Icon name="copy" style={{ fontSize: 13 }} />
              <span>{isFa ? 'کپی' : t('Copy')}</span>
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1 px-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all border-0 bg-transparent cursor-pointer"
              onClick={() => nav('/plan/r/' + routine.id)}
              title={isFa ? 'ویرایش روتین' : t('Edit')}
            >
              <Icon name="gear" style={{ fontSize: 13 }} />
              <span>{isFa ? 'ویرایش' : t('Edit')}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
