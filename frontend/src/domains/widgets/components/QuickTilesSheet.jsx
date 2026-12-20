// Bottom sheet to add BioPad Quick Settings Tiles (Today's Workout & Gym Pass) on Android 13+.
import React, { useEffect, useState } from 'react'
import { Section, Row, Button } from '@shared/ui/controls.jsx'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { canAddQuickTile, addQuickTile } from '../platform/widgets-bridge.js'

export default function QuickTilesSheet({ toast, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [canAdd, setCanAdd] = useState(false)
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    canAddQuickTile().then(setCanAdd).catch(() => setCanAdd(false))
  }, [])

  const onAdd = async tile => {
    setBusy(tile)
    const status = await addQuickTile(tile)
    setBusy(null)
    if (status === 'added') {
      toast?.(t("Tile added to Quick Settings."))
    } else if (status === 'already') {
      toast?.(t("This tile is already in Quick Settings."))
    } else {
      toast?.(t("Pull down Quick Settings and tap Edit to add BioPad tiles."))
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-extrabold text-[#0a090a] dark:text-white">
          {t("Quick Settings Tiles")}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#6b7280] dark:text-slate-400">
          {isFa
            ? 'از هر جای گوشی با پایین کشیدن نوار اعلان، مستقیماً تمرین امروز یا QR کارت باشگاه را باز کنید.'
            : 'Jump straight into today’s workout or your gym pass from the Android notification shade.'}
        </p>
      </div>

      <Section>
        <Row
          icon="dumbbell"
          iconTint="#155dfc"
          title={t("Today's Workout")}
          subtitle={t("Shows today’s routine and opens workout")}
          accessory={canAdd ? 'chevron' : 'none'}
          onClick={() => !busy && onAdd('today')}
        />
        <Row
          icon="qr"
          iconTint="#7131f5"
          title={t("Gym Pass")}
          subtitle={t("Instant access to your gym check-in QR")}
          accessory={canAdd ? 'chevron' : 'none'}
          onClick={() => !busy && onAdd('pass')}
        />
      </Section>

      <Button variant="primary" onClick={close}>
        {t("Done")}
      </Button>
    </div>
  )
}
