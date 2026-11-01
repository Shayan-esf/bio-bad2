import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import Icon from '@shared/ui/Icon.jsx'
import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function renderLetterhead({ coachPhone, customLogoUrl, cycleDuration, densityStyles, docCoachName, docCode, docGymName, docSubtitle, includeQrCode, theme, todayJalali }) {
  return (
    <div
                  className={`border-b-2 pb-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 print-break-inside-avoid`}
                  style={{ borderColor: theme.primaryColor }}
                >
                  <div className="flex items-center gap-3 sm:gap-3.5">
                    {customLogoUrl ? (
                      <img
                        src={customLogoUrl}
                        alt="Brand Logo"
                        className="w-13 h-13 sm:w-16 sm:h-16 object-contain rounded-2xl border border-neutral-200 shadow-xs"
                      />
                    ) : (
                      <BioPodLogo size={52} interactive={false} />
                    )}
                    <div className="space-y-0.5">
                      <div
                        className={`${densityStyles.titleSize} font-black tracking-tight`}
                        style={{ color: theme.primaryColor }}
                      >
                        {docGymName}
                      </div>
                      <div className="text-[11px] sm:text-[11.5px] font-bold text-neutral-700">
                        {docSubtitle}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-neutral-500">
                        صادرکننده و ناظر فنی: <b className="font-extrabold text-neutral-900">{docCoachName}</b>
                        {coachPhone && <span className="mr-2">| تماس و مشاوره: {coachPhone}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Right Side: QR Code + Certificate Details */}
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-100">
                    <div className="text-left text-[10.5px] sm:text-[11px] space-y-0.5 sm:space-y-1 font-mono text-neutral-600">
                      <div>تاریخ صدور: <b className="font-bold text-neutral-900">{todayJalali}</b></div>
                      <div>کد شناسه پرونده: <b className="font-bold text-neutral-900">{docCode}</b></div>
                      <div className="text-[9.5px] sm:text-[10px] font-bold text-emerald-600">
                        اعتبار دوره: {cycleDuration}
                      </div>
                    </div>

                    {includeQrCode && (
                      <div className="p-1 rounded-xl border border-neutral-200 bg-neutral-50 text-center shrink-0 shadow-2xs">
                        <QrCanvas
                          value={`https://biopod.app/verify/plan/${docCode}?t=${Date.now()}`}
                          size={46}
                          className="rounded-lg"
                        />
                        <div className="text-[7.5px] font-mono text-neutral-400 mt-0.5 font-bold">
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
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-neutral-50 border border-neutral-200 print-break-inside-avoid text-[11px] shadow-2xs">
                  <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                    <span className="text-neutral-500 block text-[10px] font-medium">نام ورزشکار:</span>
                    <span className="font-extrabold text-xs text-neutral-900">{targetPerson?.name || 'شاگرد اختصاصی'}</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                    <span className="text-neutral-500 block text-[10px] font-medium">سن و جنسیت:</span>
                    <span className="font-bold text-neutral-800">
                      {toPersianDigits(targetPerson?.age || 26)} سال ({targetPerson?.gender === 'female' ? 'بانو' : 'آقا'})
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                    <span className="text-neutral-500 block text-[10px] font-medium">وزن و درصد چربی:</span>
                    <span className="font-mono font-bold text-neutral-800">
                      {toPersianDigits(targetPerson?.weightKg || 75)} kg
                      {targetPerson?.bodyFatPct ? ` (٪${toPersianDigits(targetPerson.bodyFatPct)})` : ''}
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                    <span className="text-neutral-500 block text-[10px] font-medium">هدف پروتکل:</span>
                    <span className="font-bold" style={{ color: theme.primaryColor }}>
                      {targetPerson?.goal || 'هایپرتروفی و توان بیشینه'}
                    </span>
                  </div>
                  {targetPerson?.medicalNotes && (
                    <div className="col-span-2 sm:col-span-4 p-2 rounded-lg bg-rose-50 border border-rose-200/80 text-[10.5px] text-rose-800 flex items-center gap-1.5">
                      <Icon name="shield-exclamation" size={14} className="shrink-0 text-rose-600" />
                      <span className="font-bold">ملاحظات مفصلی و آسیب‌دیدگی:</span>
                      <span>{targetPerson.medicalNotes}</span>
                    </div>
                  )}
                </div>
  )
}
