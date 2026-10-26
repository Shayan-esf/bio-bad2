import React from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { POSE_ANGLES, COACH_SHARING_FILTERS, SOURCE_FILTERS } from '../../lib/progress-photos-meta.js'

export default function ProgressPhotosFilterBar({
  activePose = 'all',
  onChangePose,
  activeCoach = 'all',
  onChangeCoach,
  activeSource = 'all',
  onChangeSource,
  searchQuery = '',
  onChangeSearch,
  filteredCount = 0,
  totalCount = 0,
  onResetFilters,
  isFa = true,
}) {
  const hasActiveFilters = activePose !== 'all' || activeCoach !== 'all' || activeSource !== 'all' || Boolean(searchQuery.trim())

  return (
    <div className="space-y-3 mb-5 p-3.5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs">
      {/* Search & Active filter indicators */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={e => onChangeSearch(e.target.value)}
            placeholder={isFa ? 'جستجو در یادداشت‌ها، نام تمرین، عضلات...' : 'Search notes, workout, muscles...'}
            className="w-full h-10 ps-9 pe-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-emerald-500 focus:bg-[var(--surface)] focus:outline-hidden transition-all"
          />
          <div className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-[var(--label-3)]">
            <Icon name="magnifier" size={14} />
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              className="absolute inset-y-0 end-3 flex items-center text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              <Icon name="xmark" size={13} />
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="h-10 px-3 rounded-2xl text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
          >
            <Icon name="reset" size={12} />
            <span>{isFa ? 'پاک‌سازی' : 'Reset'}</span>
          </button>
        )}
      </div>

      {/* 1. Pose Angle Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-xs">
        <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0 me-1">
          {isFa ? 'فیگور:' : 'Pose:'}
        </span>
        {POSE_ANGLES.map(p => {
          const active = activePose === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangePose(p.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer border select-none active:scale-95 ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)] hover:border-[var(--label-3)]'
              }`}
            >
              <Icon name={p.icon} size={13} />
              <span className="text-[11px]">{isFa ? p.labelFa : p.labelEn}</span>
            </button>
          )
        })}
      </div>

      {/* 2. Coach and Source Secondary Row */}
      <div className="flex items-center justify-between flex-wrap gap-2.5 pt-1 border-t border-[var(--sep)] text-xs">
        {/* Coach filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0 me-1">
            {isFa ? 'مربی:' : 'Coach:'}
          </span>
          {COACH_SHARING_FILTERS.map(c => {
            const active = activeCoach === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onChangeCoach(c.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-orange-600 text-white shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {c.icon && <Icon name={c.icon} size={11} className="me-1 inline" />}
                <span>{isFa ? c.labelFa : c.labelEn}</span>
              </button>
            )
          })}
        </div>

        {/* Source filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0 me-1">
            {isFa ? 'منبع:' : 'Source:'}
          </span>
          {SOURCE_FILTERS.map(s => {
            const active = activeSource === s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChangeSource(s.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {s.icon && <Icon name={s.icon} size={11} className="me-1 inline" />}
                <span>{isFa ? s.labelFa : s.labelEn}</span>
              </button>
            )
          })}
        </div>

        {/* Filter count indicator */}
        {hasActiveFilters && (
          <div className="ms-auto text-[11px] font-bold text-[var(--label-3)]">
            {isFa
              ? `${toPersianDigits(filteredCount)} از ${toPersianDigits(totalCount)} نتیجه`
              : `${filteredCount} of ${totalCount}`}
          </div>
        )}
      </div>
    </div>
  )
}
