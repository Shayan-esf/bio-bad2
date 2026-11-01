import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fetchGymCoachesAndTrainees } from '@domains/gym-portal/lib/gym-portal-api.js'

export default function GymCoachesTab({ gym }) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [selectedCoachId, setSelectedCoachId] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchGymCoachesAndTrainees(gym.id)
      .then(res => {
        if (active && res) setData(res)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [gym.id])

  const coaches = data?.coaches || []
  const trainees = data?.trainees || []

  const filteredTrainees = useMemo(() => {
    return trainees.filter(t => {
      const matchCoach = selectedCoachId === 'all' || (() => {
        const targetCoach = coaches.find(c => c.id === selectedCoachId)
        return targetCoach && t.coachName?.includes(targetCoach.name)
      })()

      const matchQuery = !searchQuery.trim() ||
        t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.coachName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.currentPlanName?.toLowerCase().includes(searchQuery.toLowerCase())

      return matchCoach && matchQuery
    })
  }, [trainees, coaches, selectedCoachId, searchQuery])

  return (
    <div className="flex flex-col gap-3.5 font-sans text-start">
      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="text-xs text-[var(--label-3)] font-medium">مربیان همکار مجموعه</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(coaches.length)} مربی رسمی
          </div>
          <div className="text-[10px] text-teal-600 dark:text-teal-400 font-bold mt-0.5">
            دارای تاییدیه مربیگری بیوپاد
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="text-xs text-[var(--label-3)] font-medium">ورزشکاران تحت پوشش مربیان</div>
          <div className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {toPersianDigits(coaches.reduce((acc, c) => acc + (c.activeTrainees || 0), 0))} شاگرد فعال
          </div>
          <div className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">
            از ظرفیت کل {toPersianDigits(coaches.reduce((acc, c) => acc + (c.maxCapacity || 0), 0))} نفر
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="text-xs text-[var(--label-3)] font-medium">کلاس‌های گروهی فعال</div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {toPersianDigits(coaches.reduce((acc, c) => acc + (c.classesCount || 0), 0))} کلاس هفتگی
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
            کراس‌فیت، پیلاتس، هایپرتروفی
          </div>
        </div>
      </div>

      {/* Coaches Cards */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Icon name="person" size={16} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)]">مربیان مستقر و ظرفیت شاگردان</h3>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCoachId('all')}
            className={`text-xs font-bold cursor-pointer ${
              selectedCoachId === 'all' ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'text-[var(--label-3)] hover:text-[var(--label-2)]'
            }`}
          >
            نمایش همه مربیان
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {coaches.map(c => {
            const isSelected = selectedCoachId === c.id
            const pct = Math.min(100, Math.round(((c.activeTrainees || 0) / (c.maxCapacity || 20)) * 100))

            return (
              <div
                key={c.id}
                onClick={() => setSelectedCoachId(prev => prev === c.id ? 'all' : c.id)}
                className={`p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border transition-all cursor-pointer shadow-xs ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'border-[var(--sep)] hover:border-indigo-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-base overflow-hidden shrink-0">
                    <Icon name="person" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 justify-between">
                      <span className="text-xs font-black text-[var(--label)] truncate">{c.name}</span>
                      <span className="text-[10px] text-amber-500 font-black shrink-0">★ {toPersianDigits(c.rating || 5.0)}</span>
                    </div>
                    <div className="text-[11px] text-[var(--label-3)] mt-0.5 truncate">{c.specialty}</div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[var(--sep)] flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--label-3)]">شاگردان فعال:</span>
                    <span className="font-black text-[var(--label)]">
                      {toPersianDigits(c.activeTrainees)} از {toPersianDigits(c.maxCapacity)} نفر
                    </span>
                  </div>
                  <div className="w-full bg-[var(--surface-2)] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct > 90 ? 'bg-rose-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[var(--label-3)]">
                    <span>{toPersianDigits(c.classesCount || 2)} کلاس گروهی</span>
                    <span className={isSelected ? 'text-indigo-600 font-bold' : ''}>
                      {isSelected ? 'فیلتر فعال ✓' : 'کلیک جهت فیلتر'}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Trainees List with Search */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="users" size={16} className="text-teal-600 dark:text-teal-400" />
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)]">
              لیست شاگردان فعال بیوپاد در سالن ({toPersianDigits(filteredTrainees.length)} نفر)
            </h3>
          </div>

          <div className="w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجوی نام شاگرد، مربی یا برنامه..."
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-[var(--label-3)]">در حال بارگذاری لیست شاگردان...</div>
        ) : filteredTrainees.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--label-3)]">موردی با این فیلتر یافت نشد.</div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredTrainees.map(t => (
              <div
                key={t.id}
                className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between flex-wrap gap-2 hover:border-teal-500/30 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {t.name ? t.name.slice(0, 1) : 'ش'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[var(--label)]">{t.name}</span>
                      <span className="text-[10px] text-[var(--label-3)]">({t.coachName})</span>
                    </div>
                    <div className="text-[11px] text-teal-600 dark:text-teal-400 mt-0.5">
                      {t.currentPlanName} · <span className="text-[var(--label-3)] font-normal">{t.split}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-end ms-auto sm:ms-0">
                  <div className="text-[11px]">
                    <div className="text-[var(--label-3)] text-[10px]">آخرین حضور:</div>
                    <div className="text-[var(--label)] font-mono font-medium">{t.lastAttendance}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    {toPersianDigits(t.attendanceCount)} جلسه حضور
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
