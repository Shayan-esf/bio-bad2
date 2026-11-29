import Icon from '@shared/ui/Icon.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { Thumb } from '@domains/media/index.js'
import { exerciseDetailSheet, swapActiveWorkoutExercise } from '@app/sheets.jsx'
import { exerciseNameFor, exerciseNameClass, t } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText, getSmartExerciseSwaps, getPersonalizedExerciseStats } from '../lib/assistant-exercise-matcher.js'
import { resolveExerciseFromCatalogue } from '../lib/assistant-engine.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { uid, todayISO } from '@shared/lib/i18n/format.js'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { defaultConfig } from '@domains/workout/lib/history/history.js'

export function AssistantExerciseCard({ item, isFa }) {
  const ex = item?.ex || resolveExerciseFromCatalogue(item?.id || item?.name) || findExerciseInText(item?.name || item?.id)
  if (!ex) return null

  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [showSwaps, setShowSwaps] = useState(false)
  const [swaps, setSwaps] = useState([])
  const [added, setAdded] = useState(false)
  const [swapReceipt, setSwapReceipt] = useState(null)

  const name = exerciseNameFor(ex) || ex.n || item.name
  const muscleKey = ex.tg || ex.bp
  const muscleName = t(MUSCLE_NAME[muscleKey] || muscleKey)

  // Smart Personal Stats & Historical PRs for this exercise
  const personalStats = getPersonalizedExerciseStats(S, ex.id)

  const handleToggleSwaps = () => {
    if (!showSwaps && swaps.length === 0) {
      const generatedSwaps = getSmartExerciseSwaps(ex)
      setSwaps(generatedSwaps)
    }
    setShowSwaps(v => !v)
  }

  const handleAddToRoutine = () => {
    if (item.swap) {
      if (!swapActiveWorkoutExercise(item.swap.index, { ...item.swap, exerciseId: ex.id, onApplied: setSwapReceipt })) {
        toast(isFa ? 'حرکت فعال تغییر کرده است. دوباره جایگزین بگیر.' : 'The active exercise changed. Request a new swap.')
      }
      return
    }
    const config = { ...defaultConfig(ex.id), id: ex.id }
    update(s => {
      if (!Array.isArray(s.routines) || s.routines.length === 0) {
        s.routines = [{
          id: uid(),
          name: isFa ? 'برنامه پیشنهادی دستیار هوش مصنوعی' : 'AI Suggested Routine',
          created: todayISO(),
          ex: [config]
        }]
      } else {
        const target = s.routines[0]
        if (!Array.isArray(target.ex)) target.ex = []
        target.ex.push(config)
      }
    })
    setAdded(true)
    toast(isFa ? `حرکت ${name} به اولین روتین تمرینی اضافه شد` : `Added ${name} to your workout routine`)
  }

  return (
    <div className="my-2.5 p-3 rounded-2xl bg-white/95 dark:bg-[#181924]/95 border border-black/[0.08] dark:border-white/[0.12] shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center gap-3">
        {/* Exercise Thumbnail or Muscle Icon */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => exerciseDetailSheet(ex)}
          className="relative w-12 h-12 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center shrink-0 cursor-pointer overflow-hidden border border-black/5 dark:border-white/5"
        >
          <Thumb ex={ex} size={48} className="w-full h-full object-cover" />
        </div>

        {/* Exercise Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              role="button"
              tabIndex={0}
              onClick={() => exerciseDetailSheet(ex)}
              className={`text-[13.5px] font-black text-[var(--label)] hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors truncate ${exerciseNameClass(name)}`}
            >
              {name}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--label-3)]">
            <span className="font-semibold">{muscleName}</span>
            {ex.eq && (
              <>
                <span>•</span>
                <span className="truncate">{t(ex.eq)}</span>
              </>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleSwaps}
            className={`px-2.5 py-1.5 rounded-xl text-[11.5px] font-black flex items-center gap-1 transition-all cursor-pointer ${
              showSwaps
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-black/[0.04] dark:bg-white/[0.06] hover:bg-blue-500/15 text-[var(--label-2)] hover:text-blue-600 dark:hover:text-blue-400'
            }`}
            title={isFa ? 'حرکات جایگزین هم‌گروه عضلانی' : 'Smart alternatives'}
          >
            <Icon name="shuffle" style={{ fontSize: 11 }} />
            <span>{isFa ? 'جایگزین' : 'Swaps'}</span>
          </button>

          {!item.swap && <button
            type="button"
            onClick={handleAddToRoutine}
            disabled={added}
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              added
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 cursor-default'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs active:scale-90'
            }`}
            title={item.swap ? (isFa ? 'استفاده در جلسهٔ فعلی' : 'Use in current workout') : (isFa ? 'افزودن به برنامه تمرینی' : 'Add to routine')}
          >
            <Icon name={added ? 'check' : 'plus'} style={{ fontSize: 13 }} />
          </button>}
        </div>
      </div>

      {item.swap && (
        <div className="mt-3 space-y-2 border-t border-[var(--sep)] pt-2.5">
          <p className="text-xs text-[var(--label-2)]">
            {isFa ? `«${item.swap.sourceName || item.swap.sourceId}» ← «${name}» · فقط همین جلسه`
              : `${item.swap.sourceName || item.swap.sourceId} → ${name} · This workout only`}
          </p>
          {swapReceipt && (
            <p role="status" className="text-xs text-[var(--label)]">
              {swapReceipt.inserted
                ? (isFa ? 'حرکت جایگزین اضافه شد و ست‌های قبلی حفظ شدند.' : 'Replacement added. Your logged sets were kept.')
                : (isFa ? 'حرکت جایگزین شد.' : 'Exercise replaced.')}
            </p>
          )}
          <button type="button" className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white"
            onClick={swapReceipt ? () => {
              if (!swapReceipt.undo()) {
                toast(isFa ? 'جلسه یا حرکت تغییر کرده و امکان برگرداندن تعویض وجود ندارد.' : 'The workout or exercise changed. This swap can no longer be undone.')
                return
              }
              setSwapReceipt(null)
              toast(isFa ? 'تعویض برگردانده شد.' : 'Swap undone.')
            } : handleAddToRoutine}
          >
            {swapReceipt ? (isFa ? 'برگرداندن تعویض' : 'Undo swap') : (isFa ? 'بررسی و اعمال' : 'Review and apply')}
          </button>
        </div>
      )}

      {/* Personal Past Performance / PR Banner */}
      {personalStats?.hasHistory && (
        <div className="mt-2.5 pt-2 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between text-[11px]">
          <span className="text-[var(--label-3)] font-medium flex items-center gap-1">
            <Icon name="trophy" style={{ fontSize: 11 }} className="text-amber-500" />
            <span>{isFa ? 'بهترین رکورد شما:' : 'Personal Record:'}</span>
          </span>
          <span className="font-bold text-[var(--label)] font-mono">
            {toPersianDigits(personalStats.bestWeight)} {S.unit || 'kg'}
          </span>
        </div>
      )}

      {/* Collapsible Smart Swaps Drawer */}
      {showSwaps && (
        <div className="mt-2.5 pt-2 border-t border-blue-500/20 dark:border-blue-500/30 space-y-1.5 animate-slide-up">
          <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
            <Icon name="sparkles" style={{ fontSize: 11 }} />
            <span>{isFa ? 'پیشنهادات جایگزین با الگوی حرکتی و فشار مشابه:' : 'Targeting same muscle with similar biomechanics:'}</span>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {swaps.map((sw, sIdx) => {
              const swName = exerciseNameFor(sw) || sw.n
              return (
                <div
                  key={sw.id || sIdx}
                  role="button"
                  tabIndex={0}
                  onClick={() => exerciseDetailSheet(sw)}
                  className="p-2 rounded-xl bg-blue-500/[0.04] hover:bg-blue-500/[0.1] border border-blue-500/10 flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Thumb ex={sw} size={28} className="w-7 h-7 rounded-lg object-cover shrink-0" />
                    <span className="text-[12px] font-bold text-[var(--label)] truncate">
                      {swName}
                    </span>
                  </div>
                  <span className="text-[10px] text-blue-600 dark:text-blue-300 font-extrabold shrink-0">
                    {isFa ? 'مشاهده' : 'Inspect'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
