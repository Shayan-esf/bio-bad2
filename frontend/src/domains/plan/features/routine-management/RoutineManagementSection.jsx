import { useState, useMemo } from 'react'
import { uid, trRoutineName, exCount } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { workoutControls } from '../../../workout/lib/workout-controls.js'
import { useListReorder } from '@shared/hooks/use-list-reorder.js'
import { copyRoutine, deleteRoutine, routineSnapshot, restoreRoutine } from '../../../workout/lib/routines.js'
import { undoMarks, markUndone } from '../../../sync/lib/sync-merge.js'
import { useStore } from '@store/core/useStore.js'
import { glyphOf, DEFAULT_GLYPH } from '@app/lib/glyphs.js'
import { MUSCLE_NAME, muscleGroupsOf, inMuscleOrder } from '../../../exercises/lib/muscles.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { weekOrder, weekStartOf, SATURDAY, DAYS } from '@shared/lib/i18n/format.js'
import { starterPlanSheet, menuSheet } from '@app/sheets.jsx'
import { RoutineBankSheet } from '../../../today/index.js'
import TextToRoutineSheet from '../../components/text-parser/TextToRoutineSheet.jsx'
import Icon from '@shared/ui/Icon.jsx'
import SwipeRow from '@shared/ui/SwipeRow.jsx'
import RoutineCard from './RoutineCard.jsx'

let flashSeq = 0

export const countItemSets = item => {
  if (!item) return 0
  if (Array.isArray(item.sets)) return item.sets.length
  if (typeof item.sets === 'number') return item.sets
  if (typeof item.s === 'number') return item.s
  const parsed = parseInt(item.sets, 10)
  return isNaN(parsed) ? 1 : parsed
}

export function deleteRoutineWithUndo(id) {
  const st = useStore.getState()
  const snap = routineSnapshot(st.S, id)
  if (!snap) return false
  const before = st.S
  st.update(s => { deleteRoutine(s, id) })
  snap.marks = undoMarks(before, useStore.getState().S)
  useUI.getState().toast(t('“{0}” gone.', snap.routine.name), { action: t('Undo'), onAction: () => undoDeleteRoutine(snap) })
  return true
}

export function undoDeleteRoutine(snap) {
  let ok = false
  useStore.getState().update(s => { ok = restoreRoutine(s, snap); if (ok && snap.marks) markUndone(s, snap.marks) })
  if (!ok) useUI.getState().toast(t('It’s already back.'))
  return ok
}

export default function RoutineManagementSection({ S, update, nav }) {
  const [edit, setEdit] = useState(false)
  const [flash, setFlash] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const swipe = workoutControls(S).swipeSets
  const routines = S.routines || []
  const isFa = baseLang(getLang()) === 'fa'

  const reorder = useListReorder(routines.length, (from, to) => update(s => {
    if (to < 0 || to >= s.routines.length) return
    const [m] = s.routines.splice(from, 1)
    s.routines.splice(to, 0, m)
  }))

  const addRoutine = () => {
    const r = { id: uid(), name: isFa ? 'روتین جدید' : t('New routine'), emoji: DEFAULT_GLYPH, ex: [] }
    update(s => { s.routines.push(r) })
    nav('/plan/r/' + r.id)
  }

  const addWarmupRoutine = () => {
    const r = {
      id: uid(),
      name: isFa ? 'گرم کردن و موبیلیتی کامل' : 'Full Warm-up & Mobility',
      emoji: 'flame',
      type: 'warmup',
      category: 'warmup',
      ex: [
        { id: 'wm01', sets: 2, reps: 15 },
        { id: 'wm04', sets: 2, reps: 10 },
        { id: 'wm05', sets: 2, reps: 6 },
        { id: 'wm07', sets: 2, reps: 10 },
        { id: 'wm17', sets: 2, reps: 12 },
      ]
    }
    update(s => { s.routines.push(r) })
    useUI.getState().toast(isFa ? 'روتین گرم کردن ایجاد شد' : 'Warm-up routine created')
    nav('/plan/r/' + r.id)
  }

  const addCardioRoutine = () => {
    const r = {
      id: uid(),
      name: isFa ? 'هوازی و چربی‌سوزی HIIT' : 'HIIT & Cardio Blast',
      emoji: 'figureRun',
      type: 'cardio',
      category: 'cardio',
      ex: [
        { id: 'wm15', sets: 3, reps: 30 },
        { id: 'wm16', sets: 3, reps: 30 },
        { id: 'wm18', sets: 3, reps: 20 },
      ]
    }
    update(s => { s.routines.push(r) })
    useUI.getState().toast(isFa ? 'روتین هوازی ایجاد شد' : 'Cardio routine created')
    nav('/plan/r/' + r.id)
  }

  const remove = r => deleteRoutineWithUndo(r.id)

  const duplicate = r => {
    const copy = copyRoutine(r, isFa ? 'کپی' : t('Copy'))
    update(s => {
      const at = s.routines.findIndex(x => x.id === r.id)
      s.routines.splice(at < 0 ? s.routines.length : at + 1, 0, copy)
    })
    setFlash({ id: copy.id, n: ++flashSeq })
    useUI.getState().toast(t('Copied as “{0}”.', copy.name), {
      action: t('Undo'),
      onAction: () => {
        update(s => { if (s.routines.some(x => x.id === copy.id)) deleteRoutine(s, copy.id) })
      }
    })
  }

  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const order = weekOrder(ws)
  const daysOf = id => order.filter(d => [].concat(S.week?.[d] || []).includes(id)).map(d => t(DAYS[d]))

  const squircleColor = r => {
    const n = (r.name || '').toLowerCase()
    if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه')) return 'blue'
    if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت')) return 'peach'
    if (n.includes('پا') || n.includes('leg') || n.includes('squat')) return 'mint'
    return 'purple'
  }

  const routineMuscles = r => {
    const set = new Set()
    for (const item of r.ex || []) {
      const def = EXIDX[item.id]
      if (def) {
        for (const m of muscleGroupsOf(def)) {
          set.add(m)
        }
      }
    }
    return inMuscleOrder([...set]).slice(0, 4)
  }

  const isFiltering = Boolean(searchQuery.trim()) || activeFilter !== 'all'

  // Filtered routines based on search & category chip
  const filteredRoutines = useMemo(() => {
    return routines.filter(r => {
      const name = (r.name || '').toLowerCase()
      // Search matching
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchesName = name.includes(q)
        const matchesEx = (r.ex || []).some(item => {
          const def = EXIDX[item.id]
          return def?.name?.toLowerCase().includes(q) || item.name?.toLowerCase().includes(q)
        })
        if (!matchesName && !matchesEx) return false
      }

      // Category chip matching
      if (activeFilter === 'push') {
        return name.includes('push') || name.includes('فشاری') || name.includes('chest') || name.includes('سینه')
      }
      if (activeFilter === 'pull') {
        return name.includes('pull') || name.includes('کششی') || name.includes('back') || name.includes('پشت')
      }
      if (activeFilter === 'legs') {
        return name.includes('leg') || name.includes('پا') || name.includes('squat') || name.includes('اسکوات')
      }
      if (activeFilter === 'cardio') {
        return r.type === 'cardio' || r.category === 'cardio' || /هوازی|cardio|دویدن|running|تردمیل|treadmill|دوچرخه|cycling|hiit/i.test(name) || (r.ex || []).some(x => EXIDX[x.id]?.cat === 'cardio' || EXIDX[x.id]?.bp === 'cardio')
      }
      if (activeFilter === 'warmup') {
        return r.type === 'warmup' || r.category === 'warmup' || /گرم کردن|warmup|warm-up|موبیلیتی|mobility|کشش|stretching/i.test(name) || ((r.ex || []).length > 0 && (r.ex || []).every(x => ['mobility', 'stretching', 'yoga', 'rehab'].includes(EXIDX[x.id]?.cat)))
      }
      if (activeFilter === 'core') {
        return name.includes('abs') || name.includes('شکم') || name.includes('core')
      }

      return true
    })
  }, [routines, searchQuery, activeFilter])

  const handleCreateRoutine = () => {
    menuSheet({
      title: isFa ? 'افزودن روتین تمرینی' : t('Add Routine'),
      items: [
        {
          icon: 'sparkles',
          label: isFa ? 'ساخت هوشمند با متن (هوش مصنوعی)' : 'Smart Text-to-Routine (AI)',
          sub: isFa ? 'تایپ یا کپی متن تمرین و استخراج خودکار حرکات' : 'Write workout in plain text and parse automatically',
          onClick: () => useUI.getState().openSheet(close => <TextToRoutineSheet close={close} />),
        },
        {
          icon: 'plus',
          label: isFa ? 'روتین جدید (خالی)' : t('New blank routine'),
          sub: isFa ? 'تعریف حرکات، ست‌ها و هدف‌ها از صفر' : 'Create an empty routine from scratch',
          onClick: addRoutine,
        },
        {
          icon: 'dumbbell',
          label: isFa ? 'بانک برنامه‌های تمرینی (۱۰ برنامه آماده)' : 'Curated Routine Bank',
          sub: isFa ? 'فول‌بادی، بالاتنه/پایین‌تنه، آرنولد، خانگی، ۵×۵ و محافظ مفاصل' : 'Splits, home, strength 5x5 & joint-safe programs',
          onClick: () => useUI.getState().openSheet(close => <RoutineBankSheet close={close} />),
        },
        {
          icon: 'flame',
          label: isFa ? 'روتین گرم کردن و موبیلیتی' : 'Warm-up & Mobility',
          sub: isFa ? 'شامل ۵ حرکت آماده‌سازی مفاصل و پویایی' : 'Standard pre-workout mobility routine',
          onClick: addWarmupRoutine,
        },
        {
          icon: 'figureRun',
          label: isFa ? 'روتین هوازی و چربی‌سوزی HIIT' : 'HIIT & Cardio',
          sub: isFa ? 'تمرینات اینتروال هوازی و استقامتی' : 'Conditioning & fat-loss interval template',
          onClick: addCardioRoutine,
        },
        {
          icon: 'clipboard',
          label: isFa ? 'بارگذاری برنامه پیشنهادی استاندارد' : t('Load starter plan'),
          sub: isFa ? 'الگوهای آماده ۳، ۴ یا ۵ روزه' : 'Proven 3, 4, or 5-day training splits',
          onClick: starterPlanSheet,
        },
      ],
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h3 className="m-0 text-sm font-extrabold text-[var(--label)]">
            {isFa ? `${toPersianDigits(routines.length)} روتین` : `${routines.length} ${t('routines')}`}
          </h3>

          <div className="flex items-center gap-1">
            {(routines.length > 1 || edit) && (
              <button
                type="button"
                aria-pressed={edit}
                onClick={() => setEdit(value => !value)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-xl px-2 text-xs font-semibold text-[var(--label-2)] hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Icon name={edit ? 'check' : 'chevronsUpDown'} size={14} />
                {edit ? (isFa ? 'اتمام ویرایش' : t('Done')) : (isFa ? 'ویرایش ترتیب' : t('Edit'))}
              </button>
            )}
            {!edit && routines.length > 0 && (
              <button
                type="button"
                onClick={handleCreateRoutine}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-xl bg-[var(--primary-action)] px-3 text-xs font-bold text-[var(--on-primary)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Icon name="plus" size={14} />
                {isFa ? 'روتین جدید' : t('New routine')}
              </button>
            )}
          </div>
        </div>

        {edit && (
          <p className="m-0 text-xs leading-relaxed text-[var(--label-2)]">
            {isFa ? 'دستگیرهٔ کنار هر روتین را بکشید تا ترتیب عوض شود.' : 'Drag a routine by its handle to change its order.'}
          </p>
        )}

        {!edit && (routines.length > 2 || (routines.length > 0 && isFiltering)) && (
          <div className="flex flex-col gap-2">
            <div className="relative flex items-center w-full">
              <span className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)] pointer-events-none flex items-center">
                <Icon name="magnifier" style={{ fontSize: 14 }} />
              </span>
              <input
                type="search"
                aria-label={isFa ? 'جستجوی روتین‌ها' : t('Search routines')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={isFa ? 'جستجو در نام روتین یا حرکات…' : t('Search routines or exercises...')}
                className="w-full min-h-11 ps-9 pe-12 [&::-webkit-search-cancel-button]:hidden rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-medium text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="absolute end-0 top-1/2 size-11 -translate-y-1/2 text-[var(--label-3)] hover:text-[var(--label)] bg-transparent border-0 cursor-pointer flex items-center justify-center rounded-full"
                  onClick={() => setSearchQuery('')}
                  aria-label={t('Clear')}
                >
                  <Icon name="xmark" style={{ fontSize: 12 }} />
                </button>
              )}
            </div>

            {/* Clean Category Chips (Zero Emojis) */}
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              {[
                { id: 'all', label: isFa ? 'همه' : t('All') },
                { id: 'push', label: isFa ? 'فشاری' : 'Push' },
                { id: 'pull', label: isFa ? 'کششی' : 'Pull' },
                { id: 'legs', label: isFa ? 'پا' : 'Legs' },
                { id: 'cardio', label: isFa ? 'هوازی' : 'Cardio' },
                { id: 'warmup', label: isFa ? 'گرم کردن' : 'Warm-up' },
                { id: 'core', label: isFa ? 'شکم' : 'Core' },
              ].map(chip => {
                const active = activeFilter === chip.id
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(chip.id)}
                    className={`min-h-9 rounded-full px-3 text-xs font-semibold whitespace-nowrap border cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      active
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-2xs'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] border-black/8 dark:border-white/8'
                    }`}
                  >
                    {chip.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {routines.length === 0 && (
        <div className="flex flex-col items-center justify-center p-8 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-2xl">
            <Icon name="clipboard" />
          </div>
          <div className="text-base font-extrabold text-[var(--label-1)]">
            {isFa ? 'هنوز روتینی ایجاد نشده است' : t('No routines yet.')}
          </div>
          <div className="text-xs text-[var(--label-2)] max-w-xs leading-relaxed">
            {isFa
              ? 'یک روتین جدید بسازید یا برنامه پیشنهادی استاندارد را برای شروع بارگذاری کنید.'
              : t('Make one, or grab the starter plan to get going.')}
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center mt-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black text-white bg-purple-600 hover:bg-purple-700 active:scale-95 transition-all cursor-pointer border-0 shadow-sm"
              onClick={() => useUI.getState().openSheet(close => <TextToRoutineSheet close={close} />)}
            >
              <Icon name="sparkles" />
              <span>{isFa ? 'ساخت هوشمند با متن (AI)' : 'Build with Text (AI)'}</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all cursor-pointer border-0 shadow-sm"
              onClick={() => useUI.getState().openSheet(close => <RoutineBankSheet close={close} />)}
            >
              <Icon name="dumbbell" />
              <span>{isFa ? 'کاوش در بانک برنامه‌ها (۱۰ برنامه)' : 'Explore Routine Bank'}</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[var(--label)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] active:scale-95 transition-all cursor-pointer border border-black/8 dark:border-white/8"
              onClick={starterPlanSheet}
            >
              <Icon name="clipboard" />
              <span>{isFa ? 'برنامه ۳ روزه سریع' : t('Load starter plan')}</span>
            </button>
          </div>
        </div>
      )}

      {!edit && routines.length > 0 && isFiltering && filteredRoutines.length === 0 && (
        <div className="rounded-xl bg-[var(--surface-2)] px-3 py-2 text-center">
          <p className="m-0 text-xs text-[var(--label-2)]">
            {isFa ? 'روتینی با این جستجو یا فیلتر پیدا نشد.' : 'No routines match this search or filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setActiveFilter('all')
            }}
            className="min-h-11 cursor-pointer rounded-lg px-2 text-xs font-bold text-[var(--label)] underline underline-offset-4 focus-visible:outline-2"
          >
            {isFa ? 'نمایش همهٔ روتین‌ها' : 'Show all routines'}
          </button>
        </div>
      )}

      {/* Routine Cards List - has .plan-routines container for test compatibility */}
      <div className="plan-routines flex flex-col gap-3" ref={reorder.listRef}>
        {(edit || !isFiltering ? routines : filteredRoutines).map((r, i) => {
          const days = daysOf(r.id)
          const muscles = routineMuscles(r)
          const color = squircleColor(r)
          const isFlash = flash?.id === r.id
          const reorderProps = { 'data-reorder-row': '', style: reorder.rowStyle(i) }

          const card = (
            <RoutineCard
              key={r.id}
              routine={r}
              days={days}
              muscles={muscles}
              color={color}
              edit={edit}
              isFlash={isFlash}
              onRemove={remove}
              onDuplicate={duplicate}
              reorderProps={reorderProps}
              nav={nav}
            />
          )

          return swipe ? (
            <SwipeRow
              key={r.id}
              deleteLabel={isFa ? 'حذف' : t('Delete')}
              onDelete={() => remove(r)}
              actions={[{ label: isFa ? 'کپی' : t('Copy'), onClick: () => duplicate(r), color: 'var(--blue)' }]}
            >
              {card}
            </SwipeRow>
          ) : card
        })}
      </div>
    </div>
  )
}
