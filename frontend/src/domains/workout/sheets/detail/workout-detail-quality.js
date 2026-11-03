import { workoutVolume } from '@domains/workout/lib/history/history.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'

export function evaluateWorkoutQuality({ w, st, routineObj, isFa }) {
    const debrief = (st.coach?.log || []).find(e =>
      e.kind === 'debrief' && (e.workout?.id === w.id || e.proposalId === w.id || (e.workout && e.workout.d === w.d && e.workout.name === w.name))
    )

    const entries = (w.entries || []).map(en => ({ ...en, sets: en.sets || [] }))
    const done = entries.reduce((n, en) => n + en.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)

    let planned = 0
    if (routineObj && Array.isArray(routineObj.ex)) {
      planned = routineObj.ex.reduce((n, e) => n + (e.sets?.length || 3), 0)
    } else {
      planned = entries.reduce((n, en) => n + en.sets.filter(s => !isWarmupRow(s)).length, 0)
    }

    const prCount = (w.prs || []).length
    const vol = Math.round(Number.isFinite(w.vol) ? w.vol : workoutVolume(w))
    const minutes = w.end && w.start && w.end > w.start ? Math.round((w.end - w.start) / 60000) : null
    const complete = planned > 0 ? done >= planned : done >= 6

    let scoreNum = debrief && Number.isFinite(debrief.score) ? debrief.score : null

    if (scoreNum == null) {
      let base = 7.0
      if (complete) base += 1.6
      else if (planned > 0 && done / planned >= 0.8) base += 1.0
      else if (done >= 6) base += 0.8
      else base -= 0.5

      if (prCount > 0) base += Math.min(1.2, prCount * 0.4)
      if (vol > 0 && done >= 4) base += 0.4
      if (minutes) {
        if (minutes >= 30 && minutes <= 75) base += 0.3
        else if (minutes > 90) base -= 0.3
      }
      scoreNum = Math.min(10, Math.max(5.0, Math.round(base * 10) / 10))
    }

    let qualityLabel = ''
    let qualityTone = 'good'
    let summaryText = ''

    if (scoreNum >= 9.0) {
      qualityLabel = isFa ? 'کیفیت فوق‌العاده' : t('Excellent session')
      qualityTone = 'excellent'
      summaryText = prCount > 0
        ? (isFa ? `تمرین بسیار پربازده همراه با ${toPersianDigits(prCount)} رکورد شخصی جدید و تکمیل ${toPersianDigits(done)} ست مؤثر.` : `High performance session with ${prCount} new PRs and ${done} effective sets.`)
        : (isFa ? `اجرای ۱۰۰٪ ست‌های برنامه‌ریزی‌شده (${toPersianDigits(done)} ست) با تمرکز و ریتم ایده‌آل.` : `100% completion of planned routine (${done} sets) with optimal focus.`)
    } else if (scoreNum >= 7.8) {
      qualityLabel = isFa ? 'کیفیت بسیار خوب' : t('Good session')
      qualityTone = 'good'
      summaryText = isFa
        ? `تمرین منسجم و استاندارد؛ حجم و شدت مناسب برای تحریک هایپرتروفی و قدرت تثبیت شد.`
        : `Consistent and well-executed session; stimulus target achieved.`
    } else if (scoreNum >= 6.5) {
      qualityLabel = isFa ? 'کیفیت استاندارد' : t('Solid session')
      qualityTone = 'solid'
      summaryText = isFa
        ? `جلسه باثبات با انجام ${toPersianDigits(done)} ست؛ پیوستگی تمرینی حفظ شد.`
        : `Solid session with ${done} sets completed; good training consistency.`
    } else {
      qualityLabel = isFa ? 'جلسه پرچالش' : t('Tough session')
      qualityTone = 'tough'
      summaryText = isFa
        ? `جلسه پرفشار و سنگین؛ استراحت و تغذیه کافی برای جبران ذخایر انرژی توصیه می‌شود.`
        : `Demanding session; prioritize rest and nutrition for complete recovery.`
    }

    const formattedScore = scoreNum.toFixed(1).replace('.0', '')

    return {
      score: scoreNum,
      scoreFormatted: isFa ? toPersianDigits(formattedScore) : formattedScore,
      qualityLabel,
      qualityTone,
      summaryText,
      done,
      planned,
      prCount
    }
}
