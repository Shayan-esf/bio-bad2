import React, { useState } from 'react'
import { ProgressPhotoThumb } from './ProgressPhotoCard.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { Button } from '../../../../components/ui/controls.jsx'
import { fmtDate } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { getPhotoMeta, POSE_ANGLES } from '../../lib/progress-photos-meta.js'

export default function BatchCoachShareModal({
  isOpen,
  onClose,
  photos = [],
  S,
  onSaveBatch,
  isFa = true,
}) {
  const [selectedKeys, setSelectedKeys] = useState(() => {
    return new Set(photos.filter(p => getPhotoMeta(S, p.key).shareWithCoach).map(p => p.key))
  })

  if (!isOpen) return null

  const toggleKey = key => {
    setSelectedKeys(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const selectAll = () => {
    setSelectedKeys(new Set(photos.map(p => p.key)))
  }

  const deselectAll = () => {
    setSelectedKeys(new Set())
  }

  const handleSave = () => {
    onSaveBatch(selectedKeys)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in font-sans text-start">
      <div className="relative w-full max-w-2xl rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl p-5 sm:p-6 space-y-4 max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--sep)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center border border-orange-500/20 shadow-2xs">
              <Icon name="share" size={18} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0 tracking-tight">
                {isFa ? 'مدیریت گروهی اشتراک عکس‌ها با مربی' : 'Manage Coach Photo Access'}
              </h2>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                {isFa
                  ? `${toPersianDigits(selectedKeys.size)} از ${toPersianDigits(photos.length)} عکس در پرونده مربی فعال است`
                  : `${selectedKeys.size} of ${photos.length} photos shared with coach`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Quick bulk actions */}
        <div className="flex items-center justify-between text-xs py-1 px-1 shrink-0">
          <span className="text-[11.5px] font-bold text-[var(--label-2)]">
            {isFa ? 'عکس‌های مجاز برای مشاهده مربی را علامت بزنید:' : 'Check photos allowed for coach:'}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={selectAll}
              className="text-[11.5px] font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer active:scale-95"
            >
              {isFa ? 'انتخاب همه' : 'Select All'}
            </button>
            <span className="text-[var(--sep)]">•</span>
            <button
              type="button"
              onClick={deselectAll}
              className="text-[11.5px] font-bold text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer active:scale-95"
            >
              {isFa ? 'لغو همه' : 'Deselect All'}
            </button>
          </div>
        </div>

        {/* Photos Grid */}
        <div className="flex-1 overflow-y-auto min-h-0 p-1 space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {photos.map(p => {
              const meta = getPhotoMeta(S, p.key)
              const isSelected = selectedKeys.has(p.key)
              const poseObj = POSE_ANGLES.find(ang => ang.id === meta.pose) || POSE_ANGLES[1]

              return (
                <div
                  key={p.key}
                  onClick={() => toggleKey(p.key)}
                  className={`relative rounded-2xl overflow-hidden border p-2 transition-all cursor-pointer flex flex-col gap-2 select-none active:scale-95 ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500 ring-2 ring-orange-500/20 shadow-xs'
                      : 'bg-[var(--surface-2)] border-[var(--sep)] opacity-65 hover:opacity-100 hover:border-[var(--label-3)]'
                  }`}
                >
                  <div className="relative aspect-3/4 rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center">
                    <ProgressPhotoThumb m={p.m} />

                    <div className="absolute top-2 end-2 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black transition-transform shadow-xs">
                      {isSelected ? (
                        <div className="w-full h-full rounded-lg bg-orange-500 text-white flex items-center justify-center shadow-xs">
                          <Icon name="check" size={13} />
                        </div>
                      ) : (
                        <div className="w-full h-full rounded-lg bg-black/60 border border-white/30 text-white/80 flex items-center justify-center">
                          <Icon name="lock" size={11} />
                        </div>
                      )}
                    </div>

                    <div className="absolute bottom-1.5 start-1.5 px-2 py-0.5 rounded-md text-[9.5px] font-black bg-black/70 backdrop-blur-xs text-white">
                      {isFa ? poseObj.labelFa.split(' ')[0] : poseObj.labelEn.split(' ')[0]}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] px-1">
                    <span className="font-bold text-[var(--label)] truncate">{fmtDate(p.d, true)}</span>
                    <span className={isSelected ? 'text-orange-600 dark:text-orange-400 font-extrabold' : 'text-[var(--label-3)]'}>
                      {isSelected ? (isFa ? 'مربی' : 'Coach') : (isFa ? 'شخصی' : 'Private')}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-3.5 border-t border-[var(--sep)] shrink-0">
          <Button variant="ghost" onClick={onClose}>
            {isFa ? 'انصراف' : 'Cancel'}
          </Button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl text-xs font-black bg-orange-600 hover:bg-orange-500 text-white shadow-xs cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Icon name="check" size={15} />
            <span>{isFa ? 'ذخیره دسترسی' : 'Save'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
