import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { hasPendingCheckin, sessionsRemaining } from '@domains/coaching/lib/trainer/coach-overview.js'

const fa = value => toPersianDigits(value)

export function getDossierSignals(trainee) {
  if (!trainee) return []

  const signals = []
  const gapDays = Number(trainee.daysSinceLastSession) || 0
  const remaining = sessionsRemaining(trainee)
  const expiryDays = typeof trainee.planExpiryDays === 'number' ? trainee.planExpiryDays : null

  if (trainee.churnRiskLevel === 'critical' || trainee.churnRiskLevel === 'high') {
    signals.push({
      key: 'risk',
      label: `ریزش: ${trainee.churnRiskLevel === 'critical' ? 'بحرانی' : 'بالا'}`,
      attention: true,
      summary: 'این شاگرد نشانه‌های ریزش دارد: ریسک بحرانی یا بالا، یا فاصله زیاد از آخرین تمرین.',
      basis: 'همان معیاری که داشبورد و مرکز اقدام پنل مربی استفاده می‌کند.',
    })
  }

  if (hasPendingCheckin(trainee)) {
    signals.push({
      key: 'checkin',
      label: '۱ ارزیابی معلق',
      attention: true,
      summary: 'ارزیابی هفتگی ارسال شده و هنوز فیدبک شما روی آن ثبت نشده است.',
      basis: 'از صف ارزیابی‌های هفتگی همین شاگرد.',
      sub: 'weekly_checkins',
    })
  }

  if (gapDays >= 5) {
    signals.push({
      key: 'gap',
      label: `${fa(gapDays)} روز بدون تمرین`,
      attention: true,
      summary: `آخرین ثبت تمرین این شاگرد ${fa(gapDays)} روز پیش بوده است.`,
      basis: 'شمارش از آخرین جلسه ثبت‌شده در پرونده.',
    })
  }

  if (expiryDays !== null && expiryDays <= 4) {
    signals.push({
      key: 'expiry',
      label: expiryDays <= 0 ? 'دوره به پایان رسیده' : `${fa(expiryDays)} روز تا پایان دوره`,
      attention: true,
      summary: 'زمان باقی‌مانده دوره این شاگرد کم است و نیاز به تمدید دارد.',
      basis: 'از تاریخ پایان دوره ثبت‌شده در پرونده.',
      sub: 'billing_hub',
    })
  }

  if (remaining <= 2) {
    signals.push({
      key: 'quota',
      label: remaining <= 0 ? 'جلسه‌ای باقی نمانده' : `${fa(remaining)} جلسه باقی`,
      attention: true,
      summary: 'سهمیه جلسات این شاگرد رو به اتمام است.',
      basis: 'اختلاف کل پکیج و جلسات انجام‌شده.',
      sub: 'billing_hub',
    })
  }

  if (trainee.planStatus === 'needs_renewal') {
    signals.push({
      key: 'renewal',
      label: 'نیازمند تمدید',
      attention: true,
      summary: 'وضعیت دوره این شاگرد روی «نیازمند تمدید» ثبت شده است.',
      basis: 'از وضعیت دوره در پرونده شاگرد.',
      sub: 'billing_hub',
    })
  }

  return signals
}

export function dossierSignalLine(trainee) {
  const parts = []
  const remaining = sessionsRemaining(trainee)
  const gapDays = Number(trainee?.daysSinceLastSession) || 0
  const expiryDays = typeof trainee?.planExpiryDays === 'number' ? trainee.planExpiryDays : null

  parts.push(remaining <= 0 ? 'جلسه‌ای باقی نمانده' : `${fa(remaining)} جلسه باقی`)
  if (expiryDays !== null && expiryDays <= 7) {
    parts.push(expiryDays <= 0 ? 'دوره پایان یافته' : `${fa(expiryDays)} روز تا پایان دوره`)
  }
  if (gapDays >= 3) parts.push(`${fa(gapDays)} روز بدون تمرین`)

  return parts.join(' · ')
}
