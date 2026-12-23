import { createPortal } from 'react-dom'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  DEFAULT_CAFFEINE_SETTINGS,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useCaffeineLogForm } from './useCaffeineLogForm.js'
import CaffeineLogForm from './CaffeineLogForm.jsx'

export default function CaffeineLogSheet({
  isOpen,
  onClose,
  onSave,
  initialEntry = null,
  dayDate = new Date(),
  settings = DEFAULT_CAFFEINE_SETTINGS,
  existingEntries = [],
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const {
    selectedDrinkId,
    customName,
    setCustomName,
    mgPerServing,
    setMgPerServing,
    servings,
    setServings,
    note,
    setNote,
    timeStr,
    setTimeStr,
    totalDose,
    impact,
    handleSelectDrink,
    handleFormSubmit,
  } = useCaffeineLogForm({
    onClose,
    onSave,
    initialEntry,
    dayDate,
    settings,
    existingEntries,
  })

  if (!isOpen) return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={initialEntry ? t("Edit Caffeine Log") : t("Log Caffeine Intake")}
      className="fixed inset-0 z-[10050] flex items-end justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        dir={isFa ? 'rtl' : 'ltr'}
        className="flex max-h-[92dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[28px] border border-[var(--sep)] bg-[var(--surface,#ffffff)] shadow-2xl"
      >
        {/* Sticky Sheet Header */}
        <div className="shrink-0 border-b border-[var(--sep)] px-5 pb-3 pt-3">
          <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--sep)]" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <CardIcon name="coffee" tone="coffee" size="sm" />
              <h3 className="m-0 truncate text-[18px] font-extrabold leading-tight text-[var(--label)]">
                {initialEntry
                  ? t("Edit Caffeine Log")
                  : t("Log Caffeine Intake")}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close")}
              className="iconbtn size-9 shrink-0"
            >
              <Icon name="xmark" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">
          <CaffeineLogForm
            isFa={isFa}
            initialEntry={initialEntry}
            selectedDrinkId={selectedDrinkId}
            handleSelectDrink={handleSelectDrink}
            customName={customName}
            setCustomName={setCustomName}
            mgPerServing={mgPerServing}
            setMgPerServing={setMgPerServing}
            servings={servings}
            setServings={setServings}
            timeStr={timeStr}
            setTimeStr={setTimeStr}
            note={note}
            setNote={setNote}
            totalDose={totalDose}
            impact={impact}
            handleFormSubmit={handleFormSubmit}
          />
        </div>
      </div>
    </div>,
    document.body,
  )
}