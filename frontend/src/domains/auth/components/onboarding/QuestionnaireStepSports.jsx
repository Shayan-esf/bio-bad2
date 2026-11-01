import React from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SPECIALTY_SPORTS } from '@shared/lib/profile/profile-model.js'

export default function QuestionnaireStepSports({
  sports,
  setSports,
  sportsSearch,
  setSportsSearch,
  filteredSports,
  toggleSport,
}) {
  return (
    <motion.div
      key="step-2"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div>
        <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
          ورزش‌های تخصصی شما
        </h1>
        <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
          ورزش‌هایی که در آن تخصص یا فعالیت دارید را انتخاب کنید.
        </p>
      </div>

      {/* Counter Badge & Fast Actions */}
      <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#0284C7] animate-pulse" />
          <span className="text-[12px] font-black text-[var(--label)]">
            {toPersianDigits(sports.length)} ورزش انتخاب شده
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold">
          {sports.length > 0 && (
            <button
              type="button"
              onClick={() => setSports([])}
              className="text-red-500 hover:underline cursor-pointer"
            >
              پاک کردن همه
            </button>
          )}
          {sports.length < SPECIALTY_SPORTS.length && (
            <button
              type="button"
              onClick={() => setSports([...SPECIALTY_SPORTS])}
              className="text-[#0284C7] hover:underline cursor-pointer"
            >
              انتخاب همه ({toPersianDigits(SPECIALTY_SPORTS.length)})
            </button>
          )}
        </div>
      </div>

      {/* Sports Search Filter Input */}
      <div className="relative">
        <div className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-[var(--label-3)]">
          <Icon name="search" style={{ fontSize: 14 }} />
        </div>
        <input
          type="text"
          value={sportsSearch}
          onChange={e => setSportsSearch(e.target.value)}
          placeholder="جستجوی رشته ورزشی (مثلاً بدنسازی، فیتنس، شنا...)"
          className="w-full ps-9 pe-8 py-2.5 rounded-xl bg-[var(--surface-card)] text-[12.5px] font-bold text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-[#0284C7] shadow-2xs"
        />
        {sportsSearch && (
          <button
            type="button"
            onClick={() => setSportsSearch('')}
            className="absolute inset-y-0 end-2.5 flex items-center text-[var(--label-3)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" style={{ fontSize: 13 }} />
          </button>
        )}
      </div>

      {/* Sports Chips Multi-Select Grid */}
      <div className="flex flex-wrap gap-2 pt-1 max-h-[46vh] overflow-y-auto pr-1">
        {filteredSports.map(sport => {
          const isSelected = sports.includes(sport)
          return (
            <button
              key={sport}
              type="button"
              onClick={() => toggleSport(sport)}
              className={`px-3.5 py-2 rounded-xl text-[12.5px] font-extrabold transition-all cursor-pointer flex items-center gap-1.5 select-none ${
                isSelected
                  ? 'bg-[#0284C7] text-white shadow-sm scale-[1.02]'
                  : 'bg-[var(--surface-card)] hover:bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
              }`}
            >
              {isSelected ? (
                <Icon name="check" style={{ fontSize: 12 }} />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-black/20 dark:bg-white/20" />
              )}
              <span>{sport}</span>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
