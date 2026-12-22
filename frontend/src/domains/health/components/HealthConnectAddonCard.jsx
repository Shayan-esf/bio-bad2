import CardIcon from '@shared/ui/CardIcon.jsx'
import { Switch } from '@shared/ui/controls.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export function HealthConnectAddonList({
  cards,
  S,
  isFa,
  isAdmin,
  currentSub,
  isAddonActive,
  addonById,
  canAccessAddon,
  setBlockedAddon,
  setPendingDeviceCard,
  toggleAddon,
  update,
  toast,
}) {
  return cards.map(card => {
    const active = card.deviceRequirement ? S?.addons?.[card.id] === 'active' : isAddonActive(S, card.id)
    return (
      <div
        key={card.id}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          borderRadius: 16,
          backgroundColor: 'var(--surface-card, var(--surface))',
          border: '1px solid var(--border)',
          gap: 10,
          opacity: active ? 1 : 0.65,
          transition: 'opacity 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name={card.icon} tone={card.tone} size="sm" />
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: '13.5px',
              fontWeight: 800,
              color: 'var(--label)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {isFa ? card.nameFa : card.nameEn}
            </div>
            <div style={{
              fontSize: '11px',
              color: 'var(--label-2)',
              marginTop: 2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {isFa ? card.descFa : card.descEn}
            </div>
          </div>
        </div>

        <Switch
          checked={active}
          onChange={nextChecked => {
            if (nextChecked && !isAdmin) {
              const addonMeta = addonById(card.id)
              if (addonMeta && !canAccessAddon(currentSub.tier, addonMeta)) {
                setBlockedAddon(addonMeta)
                return
              }
            }
            if (nextChecked && card.deviceRequirement) {
              setPendingDeviceCard(card)
              return
            }
            toggleAddon(update, card.id, nextChecked, toast, isFa)
          }}
          isFa={isFa}
          tone={card.tone}
        />
      </div>
    )
  })
}

export function HealthDeviceConfirmDialog({
  deviceDialog,
  pendingDeviceCard,
  setPendingDeviceCard,
  isFa,
  toggleAddon,
  update,
  toast,
}) {
  if (!pendingDeviceCard) return null
  return (
    <dialog
      ref={deviceDialog}
      className="card m-auto w-[calc(100%_-_2rem)] max-w-sm space-y-4 p-5 text-start text-[var(--label)] backdrop:bg-black/60"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-labelledby="health-device-title"
      aria-describedby="health-device-description"
      onClick={event => event.stopPropagation()}
      onCancel={event => {
        event.preventDefault()
        setPendingDeviceCard(null)
      }}
    >
      <h2 id="health-device-title" className="font-bold">
        {isFa ? pendingDeviceCard.nameFa : pendingDeviceCard.nameEn}
      </h2>
      <p id="health-device-description" className="muted text-sm">
        {pendingDeviceCard.deviceRequirement[isFa ? 'fa' : 'en']}
      </p>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn" onClick={() => setPendingDeviceCard(null)}>
          {t("Cancel")}
        </button>
        <button type="button" className="btn primary" onClick={() => {
          toggleAddon(update, pendingDeviceCard.id, true, toast, isFa)
          setPendingDeviceCard(null)
        }}>
          {t("Confirm and add card")}
        </button>
      </div>
    </dialog>
  )
}
