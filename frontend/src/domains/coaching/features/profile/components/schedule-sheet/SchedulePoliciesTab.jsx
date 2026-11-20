import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DEFAULT_COACH_VENUES } from '../../lib/coach-schedule-data.js'

export function SchedulePoliciesTab({
  form,
  setForm,
  venues = DEFAULT_COACH_VENUES,
}) {
  const rules = form.bookingRules || {}
  const activeVenues = form.activeVenueIds || ['main_hall', 'functional_box', 'vip_studio']

  const toggleVenue = venueId => {
    setForm(prev => {
      const cur = prev.activeVenueIds || ['main_hall', 'functional_box', 'vip_studio']
      if (cur.includes(venueId)) {
        if (cur.length === 1) return prev
        return { ...prev, activeVenueIds: cur.filter(v => v !== venueId) }
      } else {
        return { ...prev, activeVenueIds: [...cur, venueId] }
      }
    })
  }

  const handleRuleChange = (key, value) => {
    setForm(prev => ({
      ...prev,
      bookingRules: {
        ...(prev.bookingRules || {}),
        [key]: value,
      },
    }))
  }

  return (
    <div className="space-y-4 text-xs">
      {/* Active Venues */}
      <div>
        <label className="block text-xs font-bold text-[var(--label)] mb-2">
          سالن‌ها و بخش‌های فعال مربی در باشگاه:
        </label>
        <div className="space-y-2">
          {venues.map(v => {
            const isChecked = activeVenues.includes(v.id)
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => toggleVenue(v.id)}
                className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between transition-colors cursor-pointer ${
                  isChecked
                    ? 'bg-[var(--surface)] border-amber-500/40 shadow-2xs'
                    : 'bg-[var(--surface-2)]/50 border-[var(--sep)] opacity-70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                    <Icon name={v.icon || 'dumbbell'} size={16} />
                  </span>
                  <div>
                    <div className="font-black text-xs text-[var(--label)]">{v.name}</div>
                    <div className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">
                      {v.subtitle}
                    </div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-lg flex items-center justify-center text-xs font-black ${
                    isChecked
                      ? 'bg-amber-500 text-stone-950'
                      : 'border border-[var(--sep)] text-transparent'
                  }`}
                >
                  ✓
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Booking Rules */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
        <span className="font-bold text-xs text-[var(--label)] flex items-center gap-1.5">
          <Icon name="sliders" size={14} className="text-amber-500" />
          <span>قوانین رزرو و ثبت‌نام شاگردان:</span>
        </span>

        {/* Cancellation Notice */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            حداقل زمان اطلاع قبلی جهت لغو یا جابجایی سانس:
          </span>
          <select
            value={rules.minNoticeHours || 12}
            onChange={e => handleRuleChange('minNoticeHours', Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-bold text-xs"
          >
            <option value={6}>{toPersianDigits(6)} ساعت قبل</option>
            <option value={12}>{toPersianDigits(12)} ساعت قبل</option>
            <option value={24}>{toPersianDigits(24)} ساعت قبل</option>
            <option value={48}>{toPersianDigits(48)} ساعت قبل</option>
          </select>
        </div>

        {/* Auto Confirm Toggle */}
        <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold text-[var(--label)]">
              تایید خودکار درخواست‌های رزرو سانس
            </div>
            <div className="text-[10px] text-[var(--label-3)]">
              در صورت غیرفعال بودن، پذیرش شاگرد نیاز به تایید دستی مربی دارد.
            </div>
          </div>
          <input
            type="checkbox"
            checked={rules.autoConfirm !== false}
            onChange={e => handleRuleChange('autoConfirm', e.target.checked)}
            className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
          />
        </div>
      </div>

      {/* Public Announcement Note */}
      <div>
        <label className="block text-xs font-bold text-[var(--label)] mb-1">
          اطلاعیه و یادداشت عمومی مربی (نمایش به شاگردان در بالای جدول برنامه):
        </label>
        <textarea
          rows={3}
          value={rules.publicNote || ''}
          onChange={e => handleRuleChange('publicNote', e.target.value)}
          placeholder="مثال: لطفا جهت حضور در سانس‌های صبح ۱۰ دقیقه قبل از شروع در سالن حاضر باشید..."
          className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-medium text-xs placeholder:text-[var(--label-3)] focus:outline-none focus:border-amber-500"
        />
      </div>
    </div>
  )
}
