import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DEFAULT_SCHEDULE_SETTINGS } from '../lib/coach-schedule-data.js'
import { ScheduleWorkingHoursTab } from './schedule-sheet/ScheduleWorkingHoursTab.jsx'
import { ScheduleAdhocSlotsTab } from './schedule-sheet/ScheduleAdhocSlotsTab.jsx'
import { SchedulePoliciesTab } from './schedule-sheet/SchedulePoliciesTab.jsx'

export default function CoachWeeklyScheduleSheet({
  coach = {},
  settings = DEFAULT_SCHEDULE_SETTINGS,
  customSlots = [],
  initialTab = 'schedule',
  onSaveSettings,
  onAddCustomSlot,
  onDeleteCustomSlot,
  onClose,
  toast,
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [form, setForm] = useState(settings || DEFAULT_SCHEDULE_SETTINGS)

  const hoursOptions = [
    '06:00',
    '07:00',
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
    '21:00',
    '22:00',
  ]

  const handlePresetSelect = preset => {
    if (preset === 'morning') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'morning',
        startHour: '06:00',
        endHour: '14:00',
      }))
    } else if (preset === 'evening') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'evening',
        startHour: '15:00',
        endHour: '22:00',
      }))
    } else if (preset === 'split') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'split',
        startHour: '07:00',
        endHour: '21:00',
      }))
    } else if (preset === 'all') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'all',
        startHour: '06:00',
        endHour: '21:00',
      }))
    } else {
      setForm(prev => ({ ...prev, shiftPreset: 'custom' }))
    }
  }

  const handleReset = () => {
    setForm(DEFAULT_SCHEDULE_SETTINGS)
    toast?.('تنظیمات به حالت پیش‌فرض بازگشت.')
  }

  const handleSave = e => {
    e.preventDefault()
    onSaveSettings(form)
    toast?.('تنظیمات برنامه هفتگی و ساعت کاری با موفقیت ذخیره شد.')
    onClose?.()
  }

  const TABS = [
    { id: 'schedule', label: 'ساعات کاری و شیفت‌ها', icon: 'clock' },
    {
      id: 'adhoc',
      label: `سانس‌های خارج از برنامه (${toPersianDigits(customSlots.length)})`,
      icon: 'sparkles',
    },
    { id: 'policies', label: 'قوانین و سالن‌ها', icon: 'sliders' },
  ]

  return (
    <SheetShell
      title={`برنامه هفتگی و ساعات کاری ${coach?.name || 'مربی'}`}
      subtitle="شخصی‌سازی شیفت‌ها، ساعات روزانه، سانس‌های فوق‌العاده و قوانین پذیرش"
      icon="calendar"
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl text-xs font-bold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
          >
            بازنشانی پیش‌فرض
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md transition-all cursor-pointer"
            >
              ذخیره و اعمال بر جدول
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 pt-1" dir="rtl">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] overflow-x-auto scrollbar-none">
          {TABS.map(tab => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 ${
                  isActive
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black border border-[var(--sep)]'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                <Icon name={tab.icon} size={14} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab 1: Working Hours & Daily Schedule */}
        {activeTab === 'schedule' && (
          <ScheduleWorkingHoursTab
            form={form}
            setForm={setForm}
            hoursOptions={hoursOptions}
            onPresetSelect={handlePresetSelect}
          />
        )}

        {/* Tab 2: Out of Schedule Slots */}
        {activeTab === 'adhoc' && (
          <ScheduleAdhocSlotsTab
            customSlots={customSlots}
            onAddCustomSlot={onAddCustomSlot}
            onDeleteCustomSlot={onDeleteCustomSlot}
          />
        )}

        {/* Tab 3: Venues & Booking Policies */}
        {activeTab === 'policies' && (
          <SchedulePoliciesTab
            form={form}
            setForm={setForm}
          />
        )}
      </div>
    </SheetShell>
  )
}
