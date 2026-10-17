import { useState } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import BioPodLogo from '../../../../components/ui/BioPodLogo.jsx'

export default function PlanExportModal({
  isOpen,
  onClose,
  selectedTrainee,
  routines = [],
  dietPlan,
  nutrition,
  coachName = 'مربی ارشد شایان اصفهانی‌زاده',
  gymName = 'باشگاه ورزشی بیوپاد (BioPod High-Performance)',
}) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const todayJalali = '۱۴۰۵/۰۱/۲۵'

  const handlePrint = () => {
    window.print()
  }

  const handleCopyText = () => {
    let text = `📋 برنامه تمرین و تغذیه اختصاصی\n`
    text += `🏛 ${gymName}\n`
    text += `👤 مربی: ${coachName}\n`
    text += `🏋️‍♂️ شاگرد: ${selectedTrainee?.name || 'ورزشکار'}\n`
    text += `📅 تاریخ صدور: ${todayJalali}\n\n`

    text += `──────── تمرینات ورزشی ────────\n`
    routines.forEach((r, idx) => {
      text += `\n🔹 ${r.name || `جلسه ${idx + 1}`}:\n`
      ;(r.exercises || r.ex || []).forEach((e, eIdx) => {
        const supersetLabel = e.supersetGroup ? ` [سوپرست ${e.supersetGroup}]` : ''
        text += `  ${eIdx + 1}. ${e.name}${supersetLabel} | ${toPersianDigits(e.sets)} ست × ${toPersianDigits(e.reps)} تکرار | استراحت: ${toPersianDigits(e.restSec || 60)}s | RPE: ${toPersianDigits(e.rpe || 8)}\n`
      })
    })

    if (nutrition) {
      text += `\n──────── تارگت‌های تغذیه ────────\n`
      text += `🔥 کالری کل: ${toPersianDigits(nutrition.targetCalories || 2600)} kcal\n`
      text += `🥩 پروتئین: ${toPersianDigits(nutrition.proteinGrams || 165)}g\n`
      text += `🍚 کربوهیدرات: ${toPersianDigits(nutrition.carbsGrams || 275)}g\n`
      text += `🥑 چربی سالم: ${toPersianDigits(nutrition.fatsGrams || 65)}g\n`
      text += `💧 آب روزانه: ${toPersianDigits(nutrition.waterTargetLiters || 3)} لیتر\n`
    }

    if (nutrition?.supplements && nutrition.supplements.length > 0) {
      text += `\n──────── مکمل‌های تجویزی ────────\n`
      nutrition.supplements.forEach((s, sIdx) => {
        text += `  ${sIdx + 1}. ${s.name} (${s.dosage}) - ${s.timing}\n`
      })
    }

    text += `\n⚠️ یادداشت ایمنی: لطفاً پیش از تمرین ۱۰ دقیقه گرم‌کردن و پس از تمرین سرد کردن را فراموش نکنید.`

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    })
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `برنامه ورزشی ${selectedTrainee?.name}`,
          text: `برنامه اختصاصی ${selectedTrainee?.name} صادره از ${gymName}`,
        })
      } catch {
        // Ignored if cancelled
      }
    } else {
      handleCopyText()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col font-sans text-start overflow-hidden">
        {/* Modal Top Bar (Non-printable) */}
        <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between flex-wrap gap-2 print:hidden bg-[var(--surface)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500/15 text-orange-600 flex items-center justify-center">
              <Icon name="file" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                خروجی رسمی برنامه تمرین و رژیم (PDF & Share)
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0">
                سربرگ رسمی مربیگری، جدول استاندارد حرکات و ماکروها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
            >
              <Icon name={copied ? 'check' : 'copy'} size={13} className={copied ? 'text-emerald-500' : ''} />
              <span>{copied ? 'متن کپی شد!' : 'کپی برای تلگرام / واتساپ'}</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 hover:bg-blue-500/20 cursor-pointer"
            >
              <Icon name="share" size={13} />
              <span>اشتراک</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-orange-600 hover:bg-orange-500 text-white shadow-xs cursor-pointer transition-colors"
            >
              <Icon name="printer" size={13} />
              <span>چاپ / دانلود PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer ml-1"
            >
              <Icon name="x" size={17} />
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs bg-white text-neutral-900 dark:bg-[var(--surface)] dark:text-[var(--label)] select-text print:p-0 print:m-0">
          {/* 1. Official Club & Coach Letterhead */}
          <div className="border-b-2 border-orange-500 pb-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <BioPodLogo size={42} interactive={false} />
              <div className="space-y-0.5">
                <div className="text-base sm:text-lg font-black text-orange-600 dark:text-orange-500 tracking-tight">
                  {gymName}
                </div>
                <div className="text-xs font-bold opacity-80">
                  مرکز سنجش عملکرد ورزشی، هایپرتروفی و ارتقای توان عضلانی
                </div>
                <div className="text-[11px] opacity-70">
                  صادرکننده: <b className="font-extrabold">{coachName}</b>
                </div>
              </div>
            </div>

            <div className="text-left text-[11px] space-y-1 font-mono">
              <div>تاریخ صدور: <b className="font-bold">{todayJalali}</b></div>
              <div>کد پرونده: <b>BP-{selectedTrainee?.id?.slice(0, 6) || '7891'}</b></div>
              <div className="text-[10px] text-emerald-600 font-bold">وضعیت: معتبر برای ۴ هفته</div>
            </div>
          </div>

          {/* 2. Trainee Demographics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-neutral-100 dark:bg-[var(--surface-2)] border border-neutral-200 dark:border-[var(--sep)]">
            <div>
              <span className="opacity-70 block text-[10px]">نام ورزشکار:</span>
              <span className="font-extrabold text-sm">{selectedTrainee?.name || 'شاگرد اختصاصی'}</span>
            </div>
            <div>
              <span className="opacity-70 block text-[10px]">سن و جنسیت:</span>
              <span className="font-bold">{toPersianDigits(selectedTrainee?.age || 30)} سال ({selectedTrainee?.gender === 'female' ? 'بانو' : 'آقا'})</span>
            </div>
            <div>
              <span className="opacity-70 block text-[10px]">وزن و درصد چربی:</span>
              <span className="font-mono font-bold">{toPersianDigits(selectedTrainee?.weightKg || 80)} kg (٪{toPersianDigits(selectedTrainee?.bodyFatPct || 15)})</span>
            </div>
            <div>
              <span className="opacity-70 block text-[10px]">هدف دوره:</span>
              <span className="font-bold text-orange-600 dark:text-orange-400">هایپرتروفی و توان بیشینه</span>
            </div>
          </div>

          {/* 3. Workout Routines Table */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-[var(--sep)] pb-2 font-black text-sm text-orange-600">
              <Icon name="dumbbell" size={16} />
              <span>جدول زمان‌بندی و پروتکل حرکات تمرینی</span>
            </div>

            <div className="space-y-4">
              {(routines.length > 0 ? routines : [
                {
                  id: 'r_1',
                  name: 'جلسه اول: بالاتنه قدرتی و هایپرتروفی (Push/Pull)',
                  exercises: [
                    { name: 'پرس سینه با هالتر روی نیمکت', sets: 4, reps: '8', rpe: 8.5, restSec: 90, supersetGroup: 'A1' },
                    { name: 'زیربغل دمبل تک‌خم روی نیمکت', sets: 4, reps: '10', rpe: 8.0, restSec: 90, supersetGroup: 'A2' },
                    { name: 'پرس سرشانه دمبل نشسته', sets: 3, reps: '10', rpe: 8.5, restSec: 60 },
                    { name: 'پارالل با وزنه کمکی', sets: 3, reps: '12', rpe: 8.0, restSec: 60 },
                  ],
                },
                {
                  id: 'r_2',
                  name: 'جلسه دوم: پایین‌تنه و زنجیره خلفی (Legs & Posterior Chain)',
                  exercises: [
                    { name: 'اسکوات از پشت با هالتر المپیکی', sets: 4, reps: '6', rpe: 9.0, restSec: 120 },
                    { name: 'ددلیفت رومانیایی با دمبل', sets: 3, reps: '10', rpe: 8.0, restSec: 90 },
                    { name: 'جلو ران دستگاه تمرکزی', sets: 3, reps: '12', rpe: 8.5, restSec: 45, supersetGroup: 'B1' },
                    { name: 'پشت ران دستگاه خوابیده', sets: 3, reps: '12', rpe: 8.5, restSec: 45, supersetGroup: 'B2' },
                  ],
                },
              ]).map((routine, rIdx) => (
                <div key={routine.id || rIdx} className="rounded-xl border border-neutral-200 dark:border-[var(--sep)] overflow-hidden">
                  <div className="bg-neutral-100 dark:bg-[var(--surface-2)] px-3.5 py-2 font-bold flex items-center justify-between text-xs">
                    <span>{routine.name || `جلسه ${toPersianDigits(rIdx + 1)}`}</span>
                    <span className="text-[11px] opacity-75 font-mono">{toPersianDigits((routine.exercises || routine.ex || []).length)} حرکت</span>
                  </div>

                  <table className="w-full text-[11px] text-right border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-[var(--sep)] opacity-70">
                        <th className="py-2 px-3 font-bold">#</th>
                        <th className="py-2 px-3 font-bold">نام حرکت</th>
                        <th className="py-2 px-3 font-bold text-center">ست</th>
                        <th className="py-2 px-3 font-bold text-center">تکرار</th>
                        <th className="py-2 px-3 font-bold text-center">RPE</th>
                        <th className="py-2 px-3 font-bold text-center">استراحت</th>
                        <th className="py-2 px-3 font-bold">سوپرست</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-[var(--sep)]">
                      {(routine.exercises || routine.ex || []).map((ex, eIdx) => (
                        <tr key={eIdx} className="hover:bg-neutral-50 dark:hover:bg-white/5">
                          <td className="py-2 px-3 font-mono opacity-60">{toPersianDigits(eIdx + 1)}</td>
                          <td className="py-2 px-3 font-bold">{ex.name}</td>
                          <td className="py-2 px-3 font-mono text-center">{toPersianDigits(ex.sets || 3)}</td>
                          <td className="py-2 px-3 font-mono text-center">{toPersianDigits(ex.reps || 10)}</td>
                          <td className="py-2 px-3 font-mono text-center">{toPersianDigits(ex.rpe || 8)}</td>
                          <td className="py-2 px-3 font-mono text-center">{toPersianDigits(ex.restSec || 60)}s</td>
                          <td className="py-2 px-3">
                            {ex.supersetGroup ? (
                              <span className="px-1.5 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-bold text-[10px]">
                                {ex.supersetGroup}
                              </span>
                            ) : (
                              <span className="opacity-40">–</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Nutrition & Supplement Summary */}
          {nutrition && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-[var(--sep)] pb-2 font-black text-sm text-emerald-600">
                <Icon name="apple" size={16} />
                <span>اهداف تغذیه‌ای و درشت‌مغذی‌های روزانه</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-[var(--sep)]">
                  <span className="text-[10px] opacity-70 block">کالری کل</span>
                  <span className="font-mono font-black text-sm text-emerald-600">{toPersianDigits(nutrition.targetCalories || 2600)} kcal</span>
                </div>
                <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-[var(--sep)]">
                  <span className="text-[10px] opacity-70 block">پروتئین خالص</span>
                  <span className="font-mono font-black text-sm text-rose-500">{toPersianDigits(nutrition.proteinGrams || 165)}g</span>
                </div>
                <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-[var(--sep)]">
                  <span className="text-[10px] opacity-70 block">کربوهیدرات</span>
                  <span className="font-mono font-black text-sm text-amber-500">{toPersianDigits(nutrition.carbsGrams || 275)}g</span>
                </div>
                <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-[var(--sep)]">
                  <span className="text-[10px] opacity-70 block">چربی مفید</span>
                  <span className="font-mono font-black text-sm text-blue-500">{toPersianDigits(nutrition.fatsGrams || 65)}g</span>
                </div>
                <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-[var(--sep)]">
                  <span className="text-[10px] opacity-70 block">آب هیدراتاسیون</span>
                  <span className="font-mono font-black text-sm text-blue-600">{toPersianDigits(nutrition.waterTargetLiters || 3)} لیتر</span>
                </div>
              </div>

              {nutrition.supplements && nutrition.supplements.length > 0 && (
                <div className="p-3 rounded-lg border border-neutral-200 dark:border-[var(--sep)] bg-neutral-50 dark:bg-[var(--surface-2)] space-y-1.5">
                  <span className="font-bold text-xs text-amber-700 dark:text-amber-400 block">مکمل‌های تجویزی:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {nutrition.supplements.map((sup, idx) => (
                      <div key={idx} className="flex items-center justify-between border-b border-neutral-200/60 dark:border-[var(--sep)] pb-1">
                        <span className="font-bold">{sup.name}</span>
                        <span className="opacity-75 font-mono">{sup.dosage} ({sup.timing})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. Medical Safety & Coach Signature */}
          <div className="border-t-2 border-neutral-200 dark:border-[var(--sep)] pt-3 flex items-center justify-between flex-wrap gap-2 text-[10.5px] opacity-80">
            <div>
              توصیه مربی: اجرای صحیح دامنه حرکتی و کنترل فاز منفی (Eccentric) اولویت اصلی برنامه است.
            </div>
            <div className="font-bold text-left font-mono">
              امضا و تأیید مربیگری: {coachName}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
