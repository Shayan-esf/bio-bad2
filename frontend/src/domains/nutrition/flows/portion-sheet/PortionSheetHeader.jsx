import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetHeader({ categoryTheme, foodItem, onClose }) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = Boolean(foodItem?.image) && !imageFailed

  return (
    <header className="relative shrink-0 overflow-hidden bg-blue-50/70 px-4 py-4 dark:bg-blue-950/20">
      <div className="relative flex items-start gap-3">
        <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-blue-100/80 dark:bg-white/10 dark:ring-white/10">
          {showImage ? (
            <img
              src={foodItem.image}
              alt=""
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-3xl select-none" aria-hidden>
              {foodItem?.icon || categoryTheme.badgeIcon}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <h2 className="m-0 text-[15px] font-black leading-6 text-[var(--label)] break-words">
            {foodItem?.nameFa || 'خوراکی انتخاب‌شده'}
          </h2>
          {foodItem?.nameEn && (
            <p className="mb-0 mt-0.5 text-[11px] font-medium text-[var(--label-2)]" dir="ltr" style={{ textAlign: 'right' }}>
              {foodItem.nameEn}
            </p>
          )}
          {foodItem?.isHighProtein && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-100/80 px-2.5 py-1 text-[10px] font-bold text-blue-800 dark:bg-blue-400/15 dark:text-blue-200">
              <span aria-hidden>⚡</span>
              پروتئین بالا
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-white/90 text-[var(--label-2)] shadow-sm ring-1 ring-black/5 transition hover:bg-white dark:bg-white/10 dark:text-white dark:ring-white/10 dark:hover:bg-white/15"
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>
    </header>
  )
}
