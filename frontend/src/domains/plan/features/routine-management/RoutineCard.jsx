import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { trRoutineName, exCount } from '@shared/lib/i18n/format.js'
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

  // Subtitle string for tests & clean scanability
  const countLabel = isFa ? `${toPersianDigits(exCountNum)} حرکت` : exCount(exCountNum)
  const subText = [countLabel, ...days].filter(Boolean).join(' · ')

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

          <div
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => nav('/plan/r/' + routine.id)}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="tt font-extrabold text-[var(--label-1)] text-base truncate">
                {trRoutineName(routine.name)}
              </span>

              {/* Distinct Category Tag */}
              {isCardio ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 flex-none shadow-2xs">
                  <Icon name="figureRun" style={{ fontSize: 10.5 }} />
                  <span>{isFa ? 'هوازی و چربی‌سوزی' : 'Cardio'}</span>
                </span>
              ) : isWarmup ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none shadow-2xs">
                  <Icon name="flame" style={{ fontSize: 10.5 }} />
                  <span>{isFa ? 'گرم کردن و موبیلیتی' : 'Warm-up'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex-none shadow-2xs">
                  <Icon name="dumbbell" style={{ fontSize: 10.5 }} />
                  <span>{isFa ? 'تمرین قدرتی' : 'Strength'}</span>
                </span>
              )}

              {days.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 flex-none">
                  <Icon name="calendar" style={{ fontSize: 10 }} />
                  <span>{days.join('، ')}</span>
                </span>
              )}
            </div>

            <div className="ss text-xs font-semibold text-[var(--label-2)] mt-0.5">
              {subText}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-none">
            {edit ? (
              <button
                type="button"
                className="p-1.5 text-[var(--label-3)] hover:text-[var(--label-1)] cursor-grab active:cursor-grabbing border-0 bg-transparent"
                aria-label={t('Move {0}', routine.name)}
                data-reorder-handle
              >
                <Icon name="chevronsUpDown" style={{ fontSize: 18 }} />
              </button>
            ) : (
              <button
                type="button"
                className={`card-circle-open-btn transition-transform ${drawerOpen ? (isFa ? '-rotate-90' : 'rotate-90') + ' bg-blue-500/15 text-blue-600 dark:text-blue-400' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  setDrawerOpen(v => !v)
                }}
                aria-label={isFa ? 'نمایش/بستن جزئیات حرکات' : t('Toggle preview')}
                title={isFa ? 'نمایش/بستن جزئیات حرکات' : t('Toggle preview')}
              >
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 15 }} />
              </button>
            )}
          </div>
        </div>

        {/* Hero Value & Denominator Anchor Row (DESIGN.md) */}
        <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
          {isCardio ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Icon name="bolt" style={{ fontSize: 14 }} />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                  {isFa ? toPersianDigits(exCountNum) : exCountNum}
                </span>
                <span className="text-xs font-bold text-[var(--label)]">
                  {isFa ? 'بخش تمرینی' : 'sections'}
                </span>
                <span className="text-[11px] font-medium text-[var(--label-2)] hidden sm:inline">
                  {isFa ? '· استقامت قلبی‌عروقی' : '· aerobic endurance'}
                </span>
              </div>
            </div>
          ) : isWarmup ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Icon name="flame" style={{ fontSize: 14 }} />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight">
                  {isFa ? toPersianDigits(exCountNum) : exCountNum}
                </span>
                <span className="text-xs font-bold text-[var(--label)]">
                  {isFa ? 'حرکت موبیلیتی' : 'mobility drills'}
                </span>
                <span className="text-[11px] font-medium text-[var(--label-2)] hidden sm:inline">
                  {isFa ? '· آماده‌سازی مفاصل' : '· joint & tendon prep'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Icon name="dumbbell" style={{ fontSize: 14 }} />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black text-[var(--label)] tracking-tight">
                    {isFa ? toPersianDigits(setsCount) : setsCount}
                  </span>
                  <span className="text-xs font-medium text-[var(--label-2)]">
                    {isFa ? 'ست' : 'sets'}
                  </span>
                </div>
              </div>

              <div className="w-px h-5 bg-black/[0.08] dark:bg-white/[0.08]" />

              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-black text-[var(--label)]">
                  {isFa ? toPersianDigits(exCountNum) : exCountNum}
                </span>
                <span className="text-xs font-medium text-[var(--label-2)]">
                  {isFa ? 'حرکت تمرینی' : 'exercises'}
                </span>
              </div>
            </div>
          )}

          {/* Quick Preview trigger button */}
          <button
            type="button"
            className="flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline border-0 bg-transparent cursor-pointer p-0"
            onClick={(e) => {
              e.stopPropagation()
              setDrawerOpen(v => !v)
            }}
          >
            <span>{drawerOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'مشاهده حرکات' : 'Preview')}</span>
            <Icon name="chevronDown" style={{ fontSize: 12, transform: drawerOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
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

        {isCardio && (
          <div className="hidden sm:flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <Icon name="bolt" style={{ fontSize: 10 }} />
              <span>{isFa ? 'ضربان قلب بالا' : 'High Heart Rate'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <Icon name="flame" style={{ fontSize: 10 }} />
              <span>{isFa ? 'کالری‌سوزی فعال' : 'Active Calorie Burn'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <Icon name="figureRun" style={{ fontSize: 10 }} />
              <span>{isFa ? 'استقامت تنفسی' : 'Cardiovascular Stamina'}</span>
            </span>
          </div>
        )}

        {isWarmup && (
          <div className="hidden sm:flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Icon name="sparkles" style={{ fontSize: 10 }} />
              <span>{isFa ? 'روان‌سازی مفاصل' : 'Joint Lubrication'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Icon name="shield" style={{ fontSize: 10 }} />
              <span>{isFa ? 'پیشگیری از آسیب' : 'Injury Prevention'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Icon name="stretch" style={{ fontSize: 10 }} />
              <span>{isFa ? 'موبیلیتی فعال' : 'Active Mobility'}</span>
            </span>
          </div>
        )}

        {/* Drawer Accordion for Exercises */}
        <AnimatePresence>
          {drawerOpen && (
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
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--sep)]">
          <button
            type="button"
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-[13px] font-black text-white active:scale-95 transition-all shadow-sm border-0 cursor-pointer ${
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
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all border-0 bg-transparent cursor-pointer"
              onClick={() => onDuplicate(routine)}
              title={isFa ? 'کپی روتین' : t('Copy')}
            >
              <Icon name="copy" style={{ fontSize: 13 }} />
              <span>{isFa ? 'کپی' : t('Copy')}</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all border-0 bg-transparent cursor-pointer"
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
