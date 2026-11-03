import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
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

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          background: 'var(--surface, #ffffff)',
          border: '1px solid var(--sep)',
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.45)',
          overflowY: 'auto',
          padding: '16px 20px 24px',
          direction: isFa ? 'rtl' : 'ltr',
        }}
      >
        {/* Handle Bar */}
        <div
          style={{
            width: 36,
            height: 4,
            background: 'var(--sep)',
            borderRadius: 99,
            margin: '0 auto 12px',
          }}
        />

        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CardIcon name="coffee" tone="coffee" size="md" />
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                {initialEntry
                  ? (isFa ? 'ویرایش مصرف کافئین' : 'Edit Caffeine Log')
                  : (isFa ? 'چه نوشیدنی مصرف کردی؟' : 'Log Caffeine Intake')}
              </h3>
              <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                {isFa ? 'انتخاب نوشیدنی یا مکمل ورزشی' : 'Select drink or athletic booster'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="iconbtn"
            style={{ width: 32, height: 32 }}
          >
            <Icon name="xmark" />
          </button>
        </div>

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
  )
}