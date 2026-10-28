import React, { useState } from 'react'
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
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showSearch, setShowSearch] = useState(Boolean(searchQuery.trim()))

  const secondaryFiltersActive = activeCoach !== 'all' || activeSource !== 'all'
  const hasActiveFilters = activePose !== 'all' || secondaryFiltersActive || Boolean(searchQuery.trim())

  return (
    <div className="mb-4 space-y-2">
      {/* 1. Main Filter Bar: Poses + Action Toggles */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs">
        {/* Horizontal scrollable Pose Pills */}
        <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 px-0.5">
          {POSE_ANGLES.map(p => {
            const active = activePose === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangePose(p.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer select-none active:scale-95 whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs font-black'
                    : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
                }`}
              >
                {p.icon && <Icon name={p.icon} size={12} />}
                <span>{isFa ? p.labelFa : p.labelEn}</span>
              </button>
            )
          })}
        </div>

        {/* Action Toggles: Search & Advanced Dropdown */}
        <div className="flex items-center gap-1 shrink-0 ps-1 border-s border-[var(--sep)]">
          {/* Search Toggle Button */}
          <button
            type="button"
            onClick={() => setShowSearch(prev => !prev)}
            title={isFa ? 'جستجو' : 'Search'}
            className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              showSearch || searchQuery
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <Icon name="magnifier" size={13} />
          </button>

          {/* More / Filter Dropdown Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(prev => !prev)}
            title={isFa ? 'فیلترهای بیشتر' : 'More filters'}
            className={`relative w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              showAdvanced || secondaryFiltersActive
                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold'
                : 'text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <Icon name="tune" size={13} />
            {secondaryFiltersActive && (
              <span className="absolute top-1 end-1 w-1.5 h-1.5 rounded-full bg-blue-500 ring-2 ring-[var(--surface)]" />
            )}
          </button>

          {/* Reset Filters (Only when active) */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              title={isFa ? 'پاک‌سازی همه' : 'Reset all'}
              className="w-7 h-7 rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer active:scale-95"
            >
              <Icon name="reset" size={12} />
            </button>
          )}
        </div>
      </div>

      {/* 2. Collapsible Search Input */}
      {showSearch && (
        <div className="relative animate-fade-in">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={e => onChangeSearch(e.target.value)}
            placeholder={isFa ? 'جستجو در یادداشت، عضلات، تاریخ...' : 'Search notes, muscles, date...'}
            className="w-full h-8.5 ps-8 pe-7 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-emerald-500 focus:bg-[var(--surface)] focus:outline-hidden transition-all"
          />
          <div className="absolute inset-y-0 start-2.5 flex items-center pointer-events-none text-[var(--label-3)]">
            <Icon name="magnifier" size={12} />
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              className="absolute inset-y-0 end-2.5 flex items-center text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              <Icon name="xmark" size={12} />
            </button>
          )}
        </div>
      )}

      {/* 3. Collapsible Advanced Filters (Coach & Source) */}
      {showAdvanced && (
        <div className="p-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs space-y-2 text-xs animate-fade-in">
          {/* Coach filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold text-[var(--label-3)] shrink-0 w-10">
              {isFa ? 'مربی:' : 'Coach:'}
            </span>
            {COACH_SHARING_FILTERS.map(c => {
              const active = activeCoach === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChangeCoach(c.id)}
                  className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold transition-all shrink-0 cursor-pointer ${
                    active
                      ? 'bg-orange-600 text-white shadow-2xs'
                      : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                >
                  {isFa ? c.labelFa : c.labelEn}
                </button>
              )
            })}
          </div>

          {/* Source filter */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1.5 border-t border-[var(--sep)]">
            <span className="text-[10px] font-bold text-[var(--label-3)] shrink-0 w-10">
              {isFa ? 'منبع:' : 'Source:'}
            </span>
            {SOURCE_FILTERS.map(s => {
              const active = activeSource === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onChangeSource(s.id)}
                  className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold transition-all shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                >
                  {isFa ? s.labelFa : s.labelEn}
                </button>
              )
            })}

            {/* Result count */}
            {hasActiveFilters && (
              <span className="ms-auto text-[10px] font-bold text-[var(--label-3)]">
                {isFa
                  ? `${toPersianDigits(filteredCount)} از ${toPersianDigits(totalCount)}`
                  : `${filteredCount} / ${totalCount}`}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
