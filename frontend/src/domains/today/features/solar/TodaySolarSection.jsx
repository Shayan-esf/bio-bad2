import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import {
  SolarLogSheet,
  SolarTodayCard,
  logSolarVisit,
  setSolarReminder,
  solarOf,
} from '@domains/solar/index.js'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'

// Dashboard door for the solar add-on: the glance card with a one-tap session log, the reminder
// switch, and the way into /solar for history and package management.
export default function TodaySolarSection() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'
  const today = todayISO()
  const [logOpen, setLogOpen] = useState(false)

  if (!isAddonActive(S, 'solar_lotion')) return null

  const reminder = solarOf(S).reminder

  const toggleReminder = async () => {
    const next = !reminder.on
    if (next && MOBILE) {
      const allowed = await ensureNotifyPermission()
      if (!allowed) {
        toast?.(isFa ? 'اجازه اعلان داده نشد' : 'Notification permission was not granted')
        return
      }
    }
    setSolarReminder(update, { on: next }, { toast, isFa })
  }

  const handleLog = payload => {
    logSolarVisit(update, { ...payload, d: today }, { toast, isFa })
    setLogOpen(false)
  }

  return (
    <div className="mb-4">
      <SolarTodayCard
        S={S}
        isFa={isFa}
        today={today}
        onOpen={() => nav('/solar')}
        onLog={() => setLogOpen(true)}
        onToggleReminder={toggleReminder}
      />
      {logOpen && (
        <SolarLogSheet
          isFa={isFa}
          dateLabel={fmtDate(today, true)}
          onClose={() => setLogOpen(false)}
          onConfirm={handleLog}
        />
      )}
    </div>
  )
}
