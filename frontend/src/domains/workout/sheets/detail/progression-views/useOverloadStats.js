import { useMemo } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'

/* Every strength movement of the session scored against its previous appearance: what was lifted,
   what it moved by, and the one badge that says whether this was progress, a record, or a first. */
export function useOverloadStats({ w, st, isFa }) {
  const rows = useMemo(() => finishCompare(st, w), [st, w])

  const overloadStats = useMemo(() => {
    let weightUp = 0
    let repsUp = 0
    let prs = 0
    let maintained = 0
    let lighter = 0
    let firstTime = 0

    const items = rows.map(row => {
      const todayTopW = row.today.reduce((m, s) => Math.max(m, s.w || 0), 0)
      const todayTotalReps = row.today.reduce((sum, s) => sum + (s.r || 0), 0)
      const todayVol = row.today.reduce((sum, s) => sum + ((s.w || 0) * (s.r || 0)), 0)
      const isPr = (w.prs || []).includes(row.id)

      if (!row.last || !row.last.length) {
        firstTime++
        return {
          row,
          type: 'first',
          badge: isFa ? 'اولین اجرا' : t('First time'),
          tone: 'indigo',
          icon: 'sparkles',
          diffW: 0,
          diffR: 0,
          diffV: 0,
          todayTopW,
          todayTotalReps,
          todayVol,
          lastTopW: 0,
          lastTotalReps: 0,
          lastVol: 0,
          isPr,
        }
      }

      const lastTopW = row.last.reduce((m, s) => Math.max(m, s.w || 0), 0)
      const lastTotalReps = row.last.reduce((sum, s) => sum + (s.r || 0), 0)
      const lastVol = row.last.reduce((sum, s) => sum + ((s.w || 0) * (s.r || 0)), 0)

      const diffW = todayTopW - lastTopW
      const diffR = todayTotalReps - lastTotalReps
      const diffV = todayVol - lastVol

      let type = 'same'
      let badge = isFa ? 'تثبیت عملکرد' : t('Maintained')
      let tone = 'neutral'
      let icon = 'minus'

      if (isPr) {
        prs++
        type = 'pr'
        badge = isFa ? 'رکورد جدید' : t('New PR')
        tone = 'gold'
        icon = 'trophy'
      } else if (diffW > 0.01) {
        weightUp++
        type = 'weight-up'
        badge = isFa ? `+${toPersianDigits(fmtNum(diffW))} ${st.unit} وزنه بیشتر` : `+${fmtNum(diffW)} ${st.unit}`
        tone = 'green'
        icon = 'arrowUp'
      } else if (diffR > 0) {
        repsUp++
        type = 'reps-up'
        badge = isFa ? `+${toPersianDigits(diffR)} تکرار بیشتر` : `+${diffR} reps`
        tone = 'blue'
        icon = 'arrowUp'
      } else if (diffV > 0.01) {
        repsUp++
        type = 'vol-up'
        badge = isFa ? 'افزایش حجم' : t('Volume increase')
        tone = 'blue'
        icon = 'arrowUp'
      } else if (diffW < -0.01 || diffR < 0) {
        lighter++
        type = 'down'
        badge = isFa ? 'سبک‌تر / ریکاوری' : t('Lighter')
        tone = 'orange'
        icon = 'arrowDown'
      } else {
        maintained++
      }

      return {
        row,
        type,
        badge,
        tone,
        icon,
        diffW,
        diffR,
        diffV,
        todayTopW,
        todayTotalReps,
        todayVol,
        lastTopW,
        lastTotalReps,
        lastVol,
        isPr,
      }
    })

    return { items, weightUp, repsUp, prs, maintained, lighter, firstTime }
  }, [rows, w, st.unit, isFa])

  return { rows, overloadStats }
}
