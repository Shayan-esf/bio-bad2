import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import Icon from '@shared/ui/Icon.jsx'
import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function renderLetterhead({
  coachPhone,
  customLogoUrl,
  cycleDuration,
  docCoachName,
  docCode,
  docGymName,
  docSubtitle,
  includeQrCode,
  qrVerifyUrl,
  theme,
  todayJalali,
}) {
  return (
    <div className="plan-export-letterhead flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {customLogoUrl ? (
          <img
            src={customLogoUrl}
            alt="لوگوی باشگاه"
            className="size-10 shrink-0 sm:size-11 object-contain rounded-xl border border-slate-200 bg-white p-0.5"
          />
        ) : (
          <div className="shrink-0">
            <BioPodLogo size={38} interactive={false} />
          </div>
        )}
        <div className="min-w-0 space-y-0.5">
          <div
            className="text-sm font-black leading-snug"
            style={{ color: theme.primaryColor }}
          >
            {docGymName}
          </div>
          <div className="text-[11px] font-semibold text-slate-700 leading-snug">
            {docSubtitle}
          </div>
          <div className="text-[10.5px] text-slate-600">
            صادرکننده و ناظر فنی: <strong className="font-extrabold text-slate-900">{docCoachName}</strong>
            {coachPhone && <span className="mr-2">· تماس: {coachPhone}</span>}
          </div>
        </div>
      </div>

      {/* Metadata + QR */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2.5 sm:pt-0 border-slate-200/80">
        <dl className="m-0 text-start sm:text-end text-[10.5px] space-y-0.5 text-slate-600 tabular-nums">
          <div>
            <dt className="inline">تاریخ صدور: </dt>
            <dd className="inline m-0 font-bold text-slate-900">{todayJalali}</dd>
          </div>
          <div>
            <dt className="inline">شناسه پرونده: </dt>
            <dd className="inline m-0 font-bold text-slate-900" dir="ltr">{docCode}</dd>
          </div>
          <div className="text-[10px] font-semibold text-slate-700">
            <dt className="inline">اعتبار دوره: </dt>
            <dd className="inline m-0">{cycleDuration}</dd>
          </div>
        </dl>

        {includeQrCode && (
          <div className="p-1.5 rounded-xl border border-slate-200 bg-white text-center shrink-0">
            <QrCanvas
              value={qrVerifyUrl || `https://biopod.app/verify/plan/${docCode}`}
              size={48}
              className="rounded-md"
            />
            <div className="text-[8.5px] text-slate-600 mt-0.5 font-bold leading-none">
              استعلام اصالت
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function renderDemographics({ targetPerson, theme }) {
  return (
    <section aria-label="مشخصات ورزشکار" className="plan-export-biometrics print-break-inside-avoid">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        <div className="plan-export-bio-cell">
          <span className="plan-export-bio-label">نام ورزشکار</span>
          <span className="font-extrabold text-xs text-slate-900">{targetPerson?.name || 'شاگرد اختصاصی'}</span>
        </div>
        <div className="plan-export-bio-cell">
          <span className="plan-export-bio-label">سن و جنسیت</span>
          <span className="font-bold text-slate-800 tabular-nums">
            {toPersianDigits(targetPerson?.age || 26)} سال ({targetPerson?.gender === 'female' ? 'بانو' : 'آقا'})
          </span>
        </div>
        <div className="plan-export-bio-cell">
          <span className="plan-export-bio-label">وزن و چربی بدن</span>
          <span className="font-bold text-slate-800 tabular-nums">
            {toPersianDigits(targetPerson?.weightKg || 75)} کیلوگرم
            {targetPerson?.bodyFatPct ? ` (${toPersianDigits(targetPerson.bodyFatPct)}٪)` : ''}
          </span>
        </div>
        <div className="plan-export-bio-cell">
          <span className="plan-export-bio-label">هدف پروتکل</span>
          <span className="font-extrabold" style={{ color: theme.primaryColor }}>
            {targetPerson?.goal || 'هایپرتروفی و توان بیشینه'}
          </span>
        </div>
      </div>

      {targetPerson?.medicalNotes && (
        <div className="mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-900 flex items-start gap-2">
          <Icon name="shield-exclamation" size={15} className="shrink-0 text-rose-600 mt-0.5" />
          <div>
            <strong className="font-extrabold">ملاحظات مفصلی و آسیب‌دیدگی: </strong>
            <span>{targetPerson.medicalNotes}</span>
          </div>
        </div>
      )}
    </section>
  )
}
