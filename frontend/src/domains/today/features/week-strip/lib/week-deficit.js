import { isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutineIds } from '@domains/workout/lib/history/history.js'

// Weekly target shortfall, in two shapes: a past week that simply ended short, and the current
// week where the remaining days may no longer be enough. Returns null when there is nothing to warn.
export function computeWeekDeficit({ plannedPerWeek, doneThisWeek, weekOffset, wkStart, S, doneDays, today, isFa, substitutedDayMap = {}, frozenDaySet = new Set() }) {
  if (!plannedPerWeek || plannedPerWeek <= 0) return null
  const deficit = Math.max(0, plannedPerWeek - doneThisWeek)
  if (deficit <= 0) return null

  // Case 1: Past week (weekOffset < 0) - week is completed and has deficit
  if (weekOffset < 0) {
    return {
      type: 'past_deficit',
      deficit,
      done: doneThisWeek,
      planned: plannedPerWeek,
      title: isFa
        ? `کسری جلسات هفتگی (${toPersianDigits(deficit)} جلسه)`
        : `Weekly Session Deficit (${deficit} session${deficit > 1 ? 's' : ''})`,
      message: isFa
        ? `در این هفته تنها ${toPersianDigits(doneThisWeek)} جلسه از ${toPersianDigits(plannedPerWeek)} جلسه برنامه‌ریزی‌شده انجام شد (${toPersianDigits(deficit)} جلسه کسری نسبت به هدف).`
        : `Only ${doneThisWeek} of ${plannedPerWeek} planned sessions were completed this week (${deficit} session deficit).`,
    }
  }

  // Case 2: Current week (weekOffset === 0)
  if (weekOffset === 0 && wkStart) {
    let remainingDaysCount = 0
    let pastMissedCount = 0
    let firstMissedIso = null

    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      const hasPlan = effectiveRoutineIds(S, iso).length > 0
      const hasDone = doneDays?.has?.(iso)
      const hasSubstituted = Boolean(substitutedDayMap?.[iso])
      const isFrozen = Boolean(frozenDaySet?.has?.(iso))
      if (iso >= today) {
        remainingDaysCount++
      } else if (hasPlan && !hasDone && !hasSubstituted && !isFrozen) {
        pastMissedCount++
        if (!firstMissedIso) firstMissedIso = iso
      }
    }

    const cannotReachGoal = (doneThisWeek + remainingDaysCount) < plannedPerWeek
    if (cannotReachGoal || pastMissedCount > 0) {
      const shortfall = cannotReachGoal ? plannedPerWeek - (doneThisWeek + remainingDaysCount) : pastMissedCount
      return {
        type: 'current_deficit',
        deficit: shortfall,
        done: doneThisWeek,
        planned: plannedPerWeek,
        firstMissedIso,
        title: isFa
          ? (cannotReachGoal
              ? `هشدار کسری قطعی برنامه (${toPersianDigits(shortfall)} جلسه)`
              : `هشدار کسری: ${toPersianDigits(pastMissedCount)} جلسه از برنامه رد شده است`)
          : (cannotReachGoal
              ? `Deficit Warning: ${shortfall} session shortfall`
              : `Warning: ${pastMissedCount} scheduled session(s) missed`),
        message: isFa
          ? (cannotReachGoal
              ? `با توجه به روزهای باقی‌مانده این هفته، رسیدن به سقف ${toPersianDigits(plannedPerWeek)} جلسه ممکن نیست مگر اینکه جلسه جبرانی فوق‌العاده ثبت نمایید.`
              : `تاکنون ${toPersianDigits(doneThisWeek)} از ${toPersianDigits(plannedPerWeek)} جلسه ثبت شده و ${toPersianDigits(pastMissedCount)} جلسه از برنامه‌ریزی روزهای گذشته انجام نشده است.`)
          : (cannotReachGoal
              ? `Remaining days are not enough to reach ${plannedPerWeek} sessions unless makeup workouts are added.`
              : `${doneThisWeek} of ${plannedPerWeek} sessions completed; ${pastMissedCount} scheduled session(s) missed earlier this week.`),
      }
    }
  }

  return null
}

// One banner per week+shape+size, so dismissing it does not hide the next week's warning.
export function deficitKeyOf(info, wkStart) {
  if (!info) return null
  const wkIso = wkStart ? isoOf(wkStart) : 'wk'
  return `${wkIso}_${info.type}_${info.deficit}`
}
