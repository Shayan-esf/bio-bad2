import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SPECIALTY_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { POPULAR_SPORTS } from './account-helpers.js'

export default function AccountSportsSection({
  specialty,
  setSpecialty,
  specialtyOther,
  setSpecialtyOther,
  experienceYears,
  setExperienceYears,
  sports,
  setSports,
  onOpenOnboarding,
  isFa = true,
  onFieldChange,
}) {
  const [customSport, setCustomSport] = useState('')

  const handleToggleSport = sportName => {
    const next = sports.includes(sportName)
      ? sports.filter(s => s !== sportName)
      : [...sports, sportName]
    setSports(next)
    onFieldChange('sports', next)
  }

  const handleAddCustomSport = () => {
    const trimmed = customSport.trim()
    if (!trimmed || sports.includes(trimmed)) return
    const next = [...sports, trimmed]
    setSports(next)
    onFieldChange('sports', next)
    setCustomSport('')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="text-[11.5px] font-extrabold text-[var(--label-3)]">
          {isFa ? 'تخصص و رشته‌های ورزشی' : 'Specialty & Sports'}
        </div>
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="text-[11px] font-extrabold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <Icon name="sparkles" style={{ fontSize: 11 }} />
          <span>{isFa ? 'پرسش‌نامه ثبت‌نام' : 'Intake Questionnaire'}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
        {/* Specialty Field */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="dumbbell" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'تخصص اصلی' : 'Main Specialty'}</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={specialty}
              onChange={e => {
                setSpecialty(e.target.value)
                onFieldChange('specialty', e.target.value)
              }}
              className="text-[12px] font-bold text-[#0284C7] bg-[var(--surface-2)] px-2.5 py-1 rounded-xl border border-black/5 dark:border-white/5 focus:outline-none cursor-pointer max-w-[170px]"
            >
              <option value="">{isFa ? 'انتخاب نشده' : 'Not set'}</option>
              {SPECIALTY_OPTIONS.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.labelFa}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Other specialty text */}
        {specialty === 'other' && (
          <div className="p-3.5 flex items-center justify-between gap-3 bg-[var(--surface-2)]/30">
            <span className="text-[11.5px] font-bold text-[var(--label-2)]">{isFa ? 'عنوان تخصص' : 'Custom Specialty'}</span>
            <input
              type="text"
              value={specialtyOther}
              onChange={e => {
                setSpecialtyOther(e.target.value)
                onFieldChange('specialtyOther', e.target.value)
              }}
              placeholder={isFa ? 'تخصص ورزشی شما' : 'Your sport specialty'}
              className="text-end text-[12px] font-bold text-[var(--label)] bg-[var(--surface-card)] px-2.5 py-1 rounded-lg border border-black/5 dark:border-white/5 focus:outline-none max-w-[160px]"
            />
          </div>
        )}

        {/* Experience Years */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="trophy" style={{ fontSize: 16, color: '#0284C7' }} />
            <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'سابقه فعالیت (سال)' : 'Experience (Years)'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="0"
              max="60"
              value={experienceYears}
              onChange={e => {
                setExperienceYears(e.target.value)
                onFieldChange('experienceYears', Number(e.target.value) || 0)
              }}
              placeholder="3"
              className="w-16 text-center text-[13px] font-mono font-black text-[var(--label)] bg-[var(--surface-2)] py-1 rounded-lg border-0 focus:outline-none"
            />
            <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'سال' : 'years'}</span>
          </div>
        </div>

        {/* Sports Chips */}
        <div className="p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[11.5px] font-extrabold text-[var(--label-2)]">
            <span>{isFa ? 'رشته‌های ورزشی تخصصی' : 'Specialty Sports'}</span>
            <span className="text-[#0284C7]">{toPersianDigits(sports.length)} {isFa ? 'ورزش' : 'sports'}</span>
          </div>

          {/* Active Sports Chips */}
          <div className="flex flex-wrap gap-1.5 min-h-[30px]">
            {sports.map(s => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#0284C7]/10 dark:bg-[#0284C7]/20 text-[#0284C7] border border-[#0284C7]/20"
              >
                <span>{s}</span>
                <button
                  type="button"
                  onClick={() => handleToggleSport(s)}
                  className="hover:text-red-500 transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </span>
            ))}
            {sports.length === 0 && (
              <span className="text-[11px] text-[var(--label-3)]">
                {isFa ? 'هیچ ورزشی انتخاب نشده است.' : 'No sports selected.'}
              </span>
            )}
          </div>

          {/* Quick Suggestions */}
          <div className="pt-2 border-t border-black/5 dark:border-white/5 space-y-1.5">
            <div className="text-[10px] text-[var(--label-3)] font-bold">
              {isFa ? 'انتخاب سریع از ورزش‌های پرطرفدار:' : 'Quick add sports:'}
            </div>
            <div className="flex flex-wrap gap-1">
              {POPULAR_SPORTS.map(pSport => {
                const isSelected = sports.includes(pSport)
                return (
                  <button
                    key={pSport}
                    type="button"
                    onClick={() => handleToggleSport(pSport)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {pSport}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Add custom sport */}
          <div className="pt-1 flex items-center gap-1.5">
            <input
              type="text"
              value={customSport}
              onChange={e => setCustomSport(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddCustomSport()
                }
              }}
              placeholder={isFa ? 'نام ورزش دلخواه دیگر...' : 'Add another sport...'}
              className="flex-1 text-[11.5px] font-bold bg-[var(--surface-2)] px-2.5 py-1 rounded-lg border-0 focus:outline-none text-[var(--label)]"
            />
            <button
              type="button"
              onClick={handleAddCustomSport}
              className="px-3 py-1 rounded-lg bg-[#0284C7] text-white text-[11px] font-bold hover:bg-[#0369A1] transition-colors cursor-pointer"
            >
              {isFa ? 'افزودن' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
