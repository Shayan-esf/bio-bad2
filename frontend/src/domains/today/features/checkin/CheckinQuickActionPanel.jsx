import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { JOINT_AREAS, QUICK_TAGS, PHOTO_ANGLE_LABELS as photoAngleLabels } from './checkin-constants.js'

export default function CheckinQuickActionPanel({
  successMessage,
  weight,
  setWeight,
  photos,
  handlePhotoUpload,
  removePhoto,
  energyLevel,
  setEnergyLevel,
  hasJointPain,
  setHasJointPain,
  selectedJoints,
  toggleJoint,
  jointNote,
  setJointNote,
  traineeNote,
  setTraineeNote,
  addQuickTag,
  handleSubmit,
  isSubmitting,
  coachName,
}) {
  return (
    <div className="py-2 space-y-3.5 text-xs">
      {successMessage ? (
        <div className="py-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-xl mx-auto border border-emerald-500/30">
            ✓
          </div>
          <h3 className="text-sm font-black text-[var(--label)] m-0">{successMessage}</h3>
          <p className="text-[11px] text-[var(--label-3)]">در حال بازگشت به نمای وضعیت...</p>
        </div>
      ) : (
        <>
          {/* Action 1: وزن ناشتا */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-3">
            <div>
              <span className="font-bold text-xs text-[var(--label)] block">
                ۱. ثبت وزن ناشتا
              </span>
              <span className="text-[10.5px] text-[var(--label-3)] block">
                اول صبح پس از تخلیه و پیش از صبحانه
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-[var(--surface)] p-1 rounded-xl border border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setWeight(w => Number((w - 0.2).toFixed(1)))}
                className="w-7 h-7 rounded-lg bg-[var(--surface-2)] font-black text-sm flex items-center justify-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-95"
              >
                -
              </button>

              <div className="flex items-center px-1 font-mono font-black text-sm text-[var(--label)]">
                <span>{toPersianDigits(weight)}</span>
                <span className="text-[10px] text-[var(--label-3)] mr-1 font-sans">kg</span>
              </div>

              <button
                type="button"
                onClick={() => setWeight(w => Number((w + 0.2).toFixed(1)))}
                className="w-7 h-7 rounded-lg bg-[var(--surface-2)] font-black text-sm flex items-center justify-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-95"
              >
                +
              </button>
            </div>
          </div>

          {/* Action 2: عکس‌های وضعیت (۴ کاشی مینیمال) */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-[var(--label)]">
                ۲. عکس‌های فیگور ۴ جهت (اختیاری)
              </span>
              <span className="text-[10px] text-[var(--label-3)]">نور یکنواخت</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {photoAngleLabels.map(angle => {
                const img = photos[angle.key]
                return (
                  <label
                    key={angle.key}
                    className={`aspect-[3/4] rounded-xl border flex flex-col items-center justify-center relative overflow-hidden cursor-pointer transition-all ${
                      img
                        ? 'border-emerald-500/40 bg-black/5'
                        : 'border-dashed border-[var(--sep)] bg-[var(--surface)] hover:border-emerald-500/40'
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => handlePhotoUpload(angle.key, e)}
                      className="hidden"
                    />
                    {img ? (
                      <>
                        <img src={img} alt={angle.label} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={e => removePhoto(angle.key, e)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-[10px] flex items-center justify-center cursor-pointer"
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <div className="text-center p-1">
                        <span className="text-base opacity-40 block mb-0.5">📷</span>
                        <span className="text-[9.5px] font-bold text-[var(--label-3)] block truncate">
                          {angle.label}
                        </span>
                      </div>
                    )}
                  </label>
                )
              })}
            </div>
          </div>

          {/* Action 3: حس عمومی و ریکاوری */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
            <span className="font-bold text-xs text-[var(--label)] block">
              ۳. سطح انرژی و ریکاوری این هفته
            </span>

            <div className="grid grid-cols-3 gap-2">
              {[
                { level: 5, label: 'عالی و پرانرژی', icon: '⚡' },
                { level: 4, label: 'خوب و نرمال', icon: '🙂' },
                { level: 2, label: 'خسته یا بی‌خواب', icon: '🥱' },
              ].map(it => (
                <button
                  key={it.level}
                  type="button"
                  onClick={() => setEnergyLevel(it.level)}
                  className={`py-2 px-2 rounded-xl text-center cursor-pointer transition-all border flex flex-col items-center gap-1 ${
                    energyLevel === it.level
                      ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
                      : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)]'
                  }`}
                >
                  <span className="text-sm">{it.icon}</span>
                  <span className="text-[10px]">{it.label}</span>
                </button>
              ))}
            </div>

            {/* Optional Joint Pain Toggle */}
            <div className="pt-2 border-t border-[var(--sep)]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasJointPain}
                  onChange={e => setHasJointPain(e.target.checked)}
                  className="rounded accent-emerald-600 cursor-pointer"
                />
                <span className="text-[11px] font-bold text-[var(--label)]">
                  آسیب یا درد مفصلی حین تمرین داشتم
                </span>
              </label>

              {hasJointPain && (
                <div className="mt-2 space-y-2 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)]">
                  <div className="flex flex-wrap gap-1.5">
                    {JOINT_AREAS.map(j => {
                      const isSel = selectedJoints.includes(j.id)
                      return (
                        <button
                          key={j.id}
                          type="button"
                          onClick={() => toggleJoint(j.id)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-rose-500 text-white'
                              : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                          }`}
                        >
                          {j.name}
                        </button>
                      )
                    })}
                  </div>
                  <input
                    type="text"
                    value={jointNote}
                    onChange={e => setJointNote(e.target.value)}
                    placeholder="توضیح کوتاه درد (مثلاً تیر کشیدن زانو در اسکوات)..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Action 4: یادداشت کوتاه برای مربی */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
            <span className="font-bold text-xs text-[var(--label)] block">
              ۴. یادداشت کوتاه یا سوال از مربی
            </span>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.slice(0, 4).map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addQuickTag(tag)}
                  className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[var(--label-2)] cursor-pointer"
                >
                  + {tag}
                </button>
              ))}
            </div>

            <textarea
              value={traineeNote}
              onChange={e => setTraineeNote(e.target.value)}
              placeholder="نکات خاص این هفته برای مربی..."
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] resize-none outline-none focus:border-emerald-500"
            />
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Icon name="refreshCw" size={14} className="animate-spin" />
                <span>در حال ارسال برای مربی...</span>
              </>
            ) : (
              <>
                <span>📤</span>
                <span>ارسال نهایی ارزیابی به مربی ({coachName})</span>
              </>
            )}
          </button>
        </>
      )}
    </div>
  )
}