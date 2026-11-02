import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { PREGNANCY_TAGS } from '../../lib/womens/womens-model.js'

/**
 * PregnancyDetailsCard
 * Gestational details: trimester breakdown, editable due date/week,
 * and contextual pregnancy tags that explain daily vitals shift.
 */
export default function PregnancyDetailsCard({
  week = 14,
  dueDate = '۱۵ آبان ۱۴۰۵',
  selectedTags = [],
  onToggleTag = () => {},
  onUpdateDueDate = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isEditing, setIsEditing] = useState(false)
  const [tempWeek, setTempWeek] = useState(week)
  const [tempDueDate, setTempDueDate] = useState(dueDate)

  const trimester = week <= 13 ? 1 : week <= 27 ? 2 : 3
  const trimesterLabel = trimester === 1 ? 'اول' : trimester === 2 ? 'دوم' : 'سوم'

  const handleSave = () => {
    onUpdateDueDate({ week: tempWeek, dueDate: tempDueDate })
    setIsEditing(false)
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Title */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-300 flex items-center justify-center shrink-0">
            <Icon name="calendar" size={15} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'جزئیات بارداری' : 'Pregnancy Details'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {isFa ? 'زمان‌بندی رشد جنین و شرایط زمینه' : 'Gestational milestones & context'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Icon name="edit" size={12} />
          <span>{isFa ? 'ویرایش' : 'Edit'}</span>
        </button>
      </div>

      {/* Trimester & Due Date Tiles */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-white/5">
          <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
            {isFa ? 'سه‌ماهه بارداری' : 'Trimester'}
          </span>
          <span className="text-[14px] font-black text-rose-500 block">
            {isFa ? `سه‌ماهه ${trimesterLabel}` : `Trimester ${trimester}`}
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-white/5">
          <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
            {isFa ? 'تاریخ تقریبی زایمان' : 'Due Date'}
          </span>
          <span className="text-[13px] font-black text-[#0A090A] dark:text-white block truncate">
            {dueDate}
          </span>
        </div>
      </div>

      {/* Today's Context Tags Header */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[11.5px] font-extrabold text-[#0A090A] dark:text-white">
          {isFa ? 'برچسب‌های امروز' : "Today's Context Tags"}
        </span>
        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
          {isFa
            ? `${toPersianDigits(selectedTags.length)} انتخاب‌شده`
            : `${selectedTags.length} selected`}
        </span>
      </div>

      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3 m-0">
        {isFa
          ? 'چیزهایی که تغییرات علائم حیاتی امروز را توضیح می‌دهند — تا اپلیکیشن آن‌ها را به پای ناهنجاری بارداری ننویسد.'
          : 'Factors explaining vitals variation so the app accounts for daily context.'}
      </p>

      {/* Tags Grid */}
      <div className="flex flex-wrap gap-1.5">
        {PREGNANCY_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag.id)
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onToggleTag(tag.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                isSelected
                  ? 'bg-rose-500 border-rose-500 text-white shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/50 dark:border-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <Icon name={tag.icon} size={12} />
              <span>{isFa ? tag.label : tag.id}</span>
            </button>
          )
        })}
      </div>

      {/* Modal for editing week & due date */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-white/10 p-5 shadow-2xl text-start">
            <h4 className="text-[14px] font-extrabold text-[#0A090A] dark:text-white m-0 mb-3">
              {isFa ? 'اصلاح هفته و تاریخ بارداری' : 'Edit Pregnancy Parameters'}
            </h4>

            <div className="space-y-3 mb-4">
              <div>
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                  {isFa ? `هفته بارداری (${toPersianDigits(tempWeek)})` : `Week (${tempWeek})`}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="1"
                    max="40"
                    value={tempWeek}
                    onChange={(e) => setTempWeek(Number(e.target.value))}
                    className="flex-1 accent-rose-500"
                  />
                  <span className="text-[12px] font-extrabold text-rose-500 w-8 text-center">
                    {toPersianDigits(tempWeek)}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                  {isFa ? 'تاریخ تقریبی زایمان' : 'Due Date'}
                </label>
                <input
                  type="text"
                  value={tempDueDate}
                  onChange={(e) => setTempDueDate(e.target.value)}
                  placeholder="مثال: ۱۵ آبان ۱۴۰۵"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 text-[12px] font-bold text-[#0A090A] dark:text-white outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400"
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-extrabold shadow-sm active:scale-95 transition-all"
              >
                {isFa ? 'ثبت تغییرات' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
