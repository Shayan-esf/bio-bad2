import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { PREGNANCY_TAGS, dueDateFor } from '../../lib/womens/womens-model.js'

/**
 * PregnancyDetailsCard («جزئیات بارداری»)
 * 1:1 port of Flutter `PregnancyDetailsCard` from `pregnancy_cards.dart`.
 * Trimester and due date readout tiles, interactive due date calculation sheet
 * with weekly/daily steppers, and context tags explaining vitals variation.
 */
export default function PregnancyDetailsCard({
  week = 22,
  day = 4,
  dueDate = '۲۲ مرداد ۱۴۰۵',
  selectedTags = [],
  onToggleTag = () => {},
  onUpdateDueDate = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isEditing, setIsEditing] = useState(false)
  const [editWeek, setEditWeek] = useState(week)
  const [editDay, setEditDay] = useState(day)

  const trimester = week <= 13 ? 1 : week <= 27 ? 2 : 3
  const trimesterLabel =
    trimester === 1
      ? (isFa ? 'اول' : 'First')
      : trimester === 2
      ? (isFa ? 'دوم' : 'Second')
      : (isFa ? 'سوم' : 'Third')

  const previewDueDate = dueDateFor(editWeek, editDay)

  const handleSave = () => {
    onUpdateDueDate({ week: editWeek, day: editDay, dueDate: previewDueDate })
    setIsEditing(false)
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'جزئیات بارداری' : 'Pregnancy Details'}
        icon="calendar"
        tone="pink"
        showOpen={false}
        className="mb-3!"
      />

      {/* 2. Trimester & Due Date Detail Tiles */}
      <div className="grid grid-cols-2 gap-2.5 mb-3.5">
        {/* Trimester Tile */}
        <div className="p-3 rounded-[16px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800">
          <span className="text-[9px] font-bold text-[#777677] dark:text-slate-400 block mb-1">
            {isFa ? 'سه‌ماهه' : 'Trimester'}
          </span>
          <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block">
            {trimesterLabel}
          </span>
        </div>

        {/* Due Date Tile (Interactive Edit) */}
        <div
          onClick={() => {
            setEditWeek(week)
            setEditDay(day)
            setIsEditing(true)
          }}
          className="p-3 rounded-[16px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[9px] font-bold text-[#777677] dark:text-slate-400 truncate">
              {isFa ? 'تاریخ تقریبی زایمان' : 'Estimated Due Date'}
            </span>
            <div className="text-[#777677]">
              <Icon name="edit" size={12} />
            </div>
          </div>
          <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block truncate">
            {dueDate}
          </span>
        </div>
      </div>

      {/* 3. Context Tags Header */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[11px] font-bold text-[#0A090A] dark:text-white">
          {isFa ? 'برچسب‌های امروز' : "Today's Context Tags"}
        </span>
        <span className="text-[9px] text-[#777677] dark:text-slate-400">
          {isFa
            ? `${toPersianDigits(selectedTags.length)} انتخاب‌شده`
            : `${selectedTags.length} selected`}
        </span>
      </div>

      <p className="text-[9.5px] leading-[1.8] text-[#777677] dark:text-slate-400 m-0 mb-2.5">
        {isFa
          ? 'چیزهایی که خواندن امروز را توضیح می‌دهند — تا اپ آن‌ها را پای بارداری ننویسد.'
          : 'Things explaining today’s readings so the app doesn’t attribute them to pregnancy.'}
      </p>

      {/* 4. Tag Chips Wrap */}
      <div className="flex flex-wrap gap-2">
        {PREGNANCY_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag.label || tag.id)
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onToggleTag(tag.label || tag.id)}
              className={`px-3 py-2 rounded-[13px] text-[10px] transition-all cursor-pointer flex items-center gap-1.5 focus:outline-none border ${
                isSelected
                  ? 'bg-[#FF4D6D]/11 border-[#FF4D6D] text-[#FF4D6D] font-extrabold'
                  : 'bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 border-transparent text-[#0A090A] dark:text-slate-200 font-semibold'
              }`}
            >
              <div
                style={{
                  color: isSelected ? '#FF4D6D' : '#777677'
                }}
              >
                <Icon name={tag.icon || 'tag'} size={13} />
              </div>
              <span>{tag.label}</span>
            </button>
          )
        })}
      </div>

      {/* 5. Edit Due Date Bottom Sheet Modal */}
      {isEditing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setIsEditing(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-[28px] p-5 pb-6 text-start shadow-2xl space-y-4"
          >
            {/* Grab Handle */}
            <div className="flex justify-center">
              <div className="w-11 h-1 rounded-full bg-[#E4E4E8] dark:bg-slate-700" />
            </div>

            {/* Title & Desc */}
            <div>
              <h3 className="text-[15px] font-extrabold text-[#0A090A] dark:text-white m-0 mb-1">
                {isFa ? 'اصلاح هفته‌ی بارداری' : 'Adjust Gestational Week'}
              </h3>
              <p className="text-[10.5px] leading-[1.9] text-[#777677] dark:text-slate-400 m-0">
                {isFa
                  ? 'سونوگرافی معمولاً تاریخ را چند روز جابه‌جا می‌کند. هفته را درست کن؛ تاریخ زایمان خودش دوباره حساب می‌شود.'
                  : 'Ultrasounds often adjust dates. Correct the week, and the due date recalculates automatically.'}
              </p>
            </div>

            {/* Stepper: Week */}
            <div className="p-3 rounded-[15px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#0A090A] dark:text-white">
                {isFa ? 'هفته' : 'Week'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditWeek((w) => Math.max(1, w - 1))}
                  className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-[#0A090A] dark:text-white cursor-pointer focus:outline-none"
                >
                  <Icon name="minus" size={14} />
                </button>
                <span className="w-10 text-center text-[15px] font-black text-[#0A090A] dark:text-white">
                  {toPersianDigits(editWeek)}
                </span>
                <button
                  type="button"
                  onClick={() => setEditWeek((w) => Math.min(42, w + 1))}
                  className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-[#0A090A] dark:text-white cursor-pointer focus:outline-none"
                >
                  <Icon name="plus" size={14} />
                </button>
              </div>
            </div>

            {/* Stepper: Day */}
            <div className="p-3 rounded-[15px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#0A090A] dark:text-white">
                {isFa ? 'روز' : 'Day'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditDay((d) => Math.max(0, d - 1))}
                  className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-[#0A090A] dark:text-white cursor-pointer focus:outline-none"
                >
                  <Icon name="minus" size={14} />
                </button>
                <span className="w-10 text-center text-[15px] font-black text-[#0A090A] dark:text-white">
                  {toPersianDigits(editDay)}
                </span>
                <button
                  type="button"
                  onClick={() => setEditDay((d) => Math.min(6, d + 1))}
                  className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-[#0A090A] dark:text-white cursor-pointer focus:outline-none"
                >
                  <Icon name="plus" size={14} />
                </button>
              </div>
            </div>

            {/* Live Recalculated Due Date Banner */}
            <div className="p-3 rounded-[14px] bg-[#FF4D6D]/7 flex items-center gap-2">
              <div className="text-[#FF4D6D] shrink-0">
                <Icon name="calendar" size={14} />
              </div>
              <p className="text-[11px] font-bold leading-[1.8] text-[#0A090A] dark:text-slate-100 m-0">
                {isFa
                  ? `تاریخ تقریبی زایمان: ${previewDueDate}`
                  : `Estimated Due Date: ${previewDueDate}`}
              </p>
            </div>

            {/* Save Button */}
            <button
              type="button"
              onClick={handleSave}
              className="w-full h-[46px] rounded-[15px] bg-[#FF4D6D] hover:bg-[#FF4D6D]/90 text-white font-extrabold text-[13px] shadow-sm transition-all cursor-pointer focus:outline-none active:scale-[0.99]"
            >
              {isFa ? 'ذخیره' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
