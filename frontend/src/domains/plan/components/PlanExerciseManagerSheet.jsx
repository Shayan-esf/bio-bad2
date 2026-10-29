import { useState, useMemo } from 'react'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import { EXIDX } from '../../../lib/exercise/exercises.js'
import { exerciseNameFor, t, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { Thumb } from '../../../components/media/Media.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { glyphOf } from '../../../lib/app/glyphs.js'
import { countItemSets } from '../features/routine-management/RoutineManagementSection.jsx'
import { confirmSheet } from '../../../sheets.jsx'

export default function PlanExerciseManagerSheet({ close, nav }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const routines = S?.routines || []
  const [selectedKeys, setSelectedKeys] = useState(() => new Set())
  const [search, setSearch] = useState('')

  // Build full indexed list of items
  const allItems = useMemo(() => {
    const list = []
    routines.forEach(r => {
      (r.ex || []).forEach((item, idx) => {
        const key = `${r.id}::${idx}`
        const def = EXIDX[item.id]
        const name = def ? exerciseNameFor(def) : (item.name || item.id)
        list.push({
          key,
          routineId: r.id,
          routineName: r.name,
          routineGlyph: r.emoji,
          idx,
          item,
          def,
          name,
        })
      })
    })
    return list
  }, [routines])

  // Filter items based on search query
  const filteredRoutines = useMemo(() => {
    const q = search.trim().toLowerCase()
    return routines.map(r => {
      const exercises = (r.ex || []).map((item, idx) => {
        const key = `${r.id}::${idx}`
        const def = EXIDX[item.id]
        const name = def ? exerciseNameFor(def) : (item.name || item.id)
        return { key, idx, item, def, name }
      }).filter(ex => {
        if (!q) return true
        return (
          ex.name?.toLowerCase().includes(q) ||
          r.name?.toLowerCase().includes(q) ||
          ex.item.id?.toLowerCase().includes(q)
        )
      })
      return { ...r, filteredExercises: exercises }
    }).filter(r => r.filteredExercises.length > 0)
  }, [routines, search])

  const toggleSelect = key => {
    setSelectedKeys(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const toggleSelectRoutine = (routineId, exercises) => {
    const routineKeys = exercises.map(e => e.key)
    const allSelected = routineKeys.every(k => selectedKeys.has(k))

    setSelectedKeys(prev => {
      const next = new Set(prev)
      if (allSelected) {
        routineKeys.forEach(k => next.delete(k))
      } else {
        routineKeys.forEach(k => next.add(k))
      }
      return next
    })
  }

  const selectAll = () => {
    if (selectedKeys.size === allItems.length) {
      setSelectedKeys(new Set())
    } else {
      setSelectedKeys(new Set(allItems.map(i => i.key)))
    }
  }

  // Delete selected exercises
  const deleteSelected = () => {
    if (!selectedKeys.size) return

    const count = selectedKeys.size
    confirmSheet({
      title: isFa
        ? `حذف ${toPersianDigits(count)} تمرین انتخاب‌شده؟`
        : t('Delete {0} selected exercises?', count),
      message: isFa
        ? 'این تمارین از روتین‌های مربوطه حذف خواهند شد و قابل بازگشت نیست.'
        : t('These exercises will be permanently removed from their routines.'),
      confirmText: isFa ? `حذف ${toPersianDigits(count)} تمرین` : t('Delete'),
      danger: true,
      onConfirm: () => {
        update(s => {
          (s.routines || []).forEach(r => {
            if (!r.ex) return
            r.ex = r.ex.filter((_, idx) => !selectedKeys.has(`${r.id}::${idx}`))
          })
        })
        setSelectedKeys(new Set())
        toast(
          isFa
            ? `${toPersianDigits(count)} تمرین با موفقیت حذف شد.`
            : t('{0} exercises deleted', count)
        )
      },
    })
  }

  // Delete a single exercise immediately
  const deleteSingle = (routineId, idx, name) => {
    const key = `${routineId}::${idx}`
    confirmSheet({
      title: isFa ? `حذف حرکت «${name}»؟` : t('Delete “{0}”?', name),
      message: isFa
        ? 'این حرکت از روتین حذف خواهد شد.'
        : t('This exercise will be removed from the routine.'),
      confirmText: isFa ? 'حذف حرکت' : t('Delete'),
      danger: true,
      onConfirm: () => {
        update(s => {
          const r = (s.routines || []).find(x => x.id === routineId)
          if (r?.ex) {
            r.ex.splice(idx, 1)
          }
        })
        setSelectedKeys(prev => {
          const next = new Set(prev)
          next.delete(key)
          return next
        })
        toast(isFa ? `حرکت «${name}» حذف شد.` : t('Exercise deleted'))
      },
    })
  }

  return (
    <div
      className="flex flex-col overflow-hidden text-[var(--label-1)] select-none"
      style={{ height: '70vh', maxHeight: '70vh' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-[var(--sep)] shrink-0 px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Icon name="dumbbell" style={{ fontSize: 18 }} />
          </div>
          <div>
            <h3 className="text-base font-extrabold m-0 leading-tight">
              {isFa ? 'مدیریت و حذف تمارین' : t('Manage & delete exercises')}
            </h3>
            <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
              {isFa
                ? 'تمارین مورد نظر را انتخاب و حذف کنید'
                : t('Select specific exercises to delete')}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="iconbtn"
          onClick={close}
          aria-label={isFa ? 'بستن' : t('Close')}
          title={isFa ? 'بستن' : t('Close')}
        >
          <Icon name="xmark" />
        </button>
      </div>

      {/* Search and Action Bar */}
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <div className="relative flex-1">
          <input
            type="text"
            className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl py-1.5 px-8 text-xs text-[var(--label-1)] placeholder-[var(--label-3)] outline-none focus:border-blue-500"
            placeholder={isFa ? 'جستجوی نام تمرین یا روتین...' : t('Search exercises or routines...')}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="absolute right-2.5 top-2.5 text-[var(--label-3)] pointer-events-none">
            <Icon name="magnifier" style={{ fontSize: 13 }} />
          </div>
          {search && (
            <button
              type="button"
              className="absolute left-2.5 top-2.5 text-[var(--label-3)] hover:text-[var(--label-1)] bg-transparent border-0 cursor-pointer p-0"
              onClick={() => setSearch('')}
            >
              <Icon name="xmark" style={{ fontSize: 13 }} />
            </button>
          )}
        </div>

        {allItems.length > 0 && (
          <button
            type="button"
            className="text-xs font-bold px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] transition-colors shrink-0"
            onClick={selectAll}
          >
            {selectedKeys.size === allItems.length
              ? (isFa ? 'لغو انتخاب' : t('Deselect all'))
              : (isFa ? 'انتخاب همه' : t('Select all'))}
          </button>
        )}
      </div>

      {/* Selected Items Counter Banner */}
      {selectedKeys.size > 0 && (
        <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold flex items-center justify-between shrink-0">
          <span>
            {isFa
              ? `${toPersianDigits(selectedKeys.size)} تمرین برای حذف انتخاب شده است`
              : t('{0} exercises selected for deletion', selectedKeys.size)}
          </span>
          <button
            type="button"
            className="text-[11px] underline bg-transparent border-0 cursor-pointer font-bold text-red-600 dark:text-red-400"
            onClick={() => setSelectedKeys(new Set())}
          >
            {isFa ? 'پاک کردن انتخاب‌ها' : t('Clear')}
          </button>
        </div>
      )}

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pl-0.5">
        {filteredRoutines.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--label-3)]">
            <Icon name="dumbbell" style={{ fontSize: 32, opacity: 0.4 }} className="mx-auto mb-2" />
            <p className="m-0 font-medium">
              {search
                ? (isFa ? 'هیچ تمرینی مطابق با جستجو پیدا نشد.' : t('No exercises match your search.'))
                : (isFa ? 'هیچ روتین یا تمرینی در برنامه وجود ندارد.' : t('Your plan is empty.'))}
            </p>
          </div>
        ) : (
          filteredRoutines.map(r => {
            const exercises = r.filteredExercises
            const routineKeys = exercises.map(e => e.key)
            const allRoutineSelected = routineKeys.every(k => selectedKeys.has(k))

            return (
              <div
                key={r.id}
                className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] p-3 shadow-xs"
              >
                {/* Routine Header */}
                <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--sep)]">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="w-6 h-6 rounded-lg bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center shrink-0">
                      <Icon name={glyphOf(r.emoji)} style={{ fontSize: 13 }} />
                    </span>
                    <span className="font-extrabold text-sm truncate">
                      {r.name || (isFa ? 'روتین بدون نام' : t('Unnamed routine'))}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)] shrink-0 whitespace-nowrap">
                      {isFa ? `${toPersianDigits(exercises.length)} حرکت` : `${exercises.length} ex`}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-[var(--surface-2)] border border-[var(--sep)] rounded-lg px-2 py-1 hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                    onClick={() => toggleSelectRoutine(r.id, exercises)}
                  >
                    {allRoutineSelected
                      ? (isFa ? 'لغو' : t('Deselect'))
                      : (isFa ? 'انتخاب' : t('Select'))}
                  </button>
                </div>

                {/* Exercises in Routine */}
                <div className="flex flex-col gap-1.5">
                  {exercises.map(ex => {
                    const isSelected = selectedKeys.has(ex.key)
                    const sets = countItemSets(ex.item)

                    return (
                      <div
                        key={ex.key}
                        onClick={() => toggleSelect(ex.key)}
                        className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-red-500/10 border-red-500/30 dark:bg-red-950/20'
                            : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border-transparent'
                        }`}
                      >
                        {/* Checkbox and Info */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* Selection Checkbox */}
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                              isSelected
                                ? 'bg-red-500 text-white'
                                : 'border border-[var(--sep)] bg-[var(--surface-1)]'
                            }`}
                          >
                            {isSelected && <Icon name="check" style={{ fontSize: 12, strokeWidth: 3 }} />}
                          </div>

                          {/* Exercise Thumbnail */}
                          {ex.def && (
                            <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-[var(--surface-1)]">
                              <Thumb ex={ex.def} />
                            </div>
                          )}

                          {/* Exercise Name & Sets */}
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate leading-tight">
                              {ex.name}
                            </div>
                            <div className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5">
                              {isFa
                                ? `${toPersianDigits(sets)} ست`
                                : `${sets} sets`}
                            </div>
                          </div>
                        </div>

                        {/* Quick Delete Single Button */}
                        <button
                          type="button"
                          className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center border-0 bg-transparent cursor-pointer transition-colors shrink-0"
                          onClick={e => {
                            e.stopPropagation()
                            deleteSingle(r.id, ex.idx, ex.name)
                          }}
                          title={isFa ? 'حذف این تمرین' : t('Delete exercise')}
                          aria-label={isFa ? `حذف ${ex.name}` : t('Delete {0}', ex.name)}
                        >
                          <Icon name="trash" style={{ fontSize: 14 }} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Sticky Bottom Footer */}
      <div className="pt-3 mt-2 border-t border-[var(--sep)] shrink-0 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={selectedKeys.size === 0}
          onClick={deleteSelected}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            selectedKeys.size > 0
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-sm active:scale-[0.98]'
              : 'bg-[var(--surface-3)] text-[var(--label-3)] cursor-not-allowed opacity-60'
          }`}
        >
          <Icon name="trash" style={{ fontSize: 14 }} />
          <span>
            {selectedKeys.size > 0
              ? (isFa
                  ? `حذف تمارین انتخاب‌شده (${toPersianDigits(selectedKeys.size)})`
                  : t('Delete selected ({0})', selectedKeys.size))
              : (isFa ? 'تمرینی انتخاب نشده' : t('No exercises selected'))}
          </span>
        </button>

        {nav && (
          <button
            type="button"
            onClick={() => {
              close()
              nav('/settings/plan')
            }}
            className="py-2.5 px-3 rounded-xl font-bold text-xs bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] border border-[var(--sep)] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title={isFa ? 'صفحه کامل تنظیمات برنامه' : t('All plan settings')}
          >
            <Icon name="gear" style={{ fontSize: 13 }} />
            <span className="hidden sm:inline">{isFa ? 'تنظیمات برنامه' : t('Settings')}</span>
          </button>
        )}
      </div>
    </div>
  )
}
