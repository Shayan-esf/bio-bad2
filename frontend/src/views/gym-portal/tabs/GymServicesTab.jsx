import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { toggleGymService } from '@domains/gym-portal/lib/gym-portal-api.js'
import { useUI } from '@store/ui/useUI.js'

export default function GymServicesTab({ gym, onServicesUpdated }) {
  const toast = useUI(s => s.toast)
  const [services, setServices] = useState(gym.services || {})
  const [updating, setUpdating] = useState(null)

  const handleToggle = async (key, currentVal) => {
    const nextVal = !currentVal
    try {
      setUpdating(key)
      const res = await toggleGymService(key, nextVal, {}, gym.id)
      if (res?.ok) {
        setServices(prev => ({
          ...prev,
          [key]: { ...(prev[key] || {}), enabled: nextVal }
        }))
        toast(nextVal ? 'سرویس فعال شد.' : 'سرویس غیرفعال شد.')
        if (onServicesUpdated) onServicesUpdated(res.services)
      }
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت سرویس')
    } finally {
      setUpdating(null)
    }
  }

  const SERVICE_ITEMS = [
    {
      key: 'smartGate',
      title: 'گیت تردد هوشمند با QR کد بیوپاد',
      desc: 'ورزشکاران با اسکن کارت عضویت دیجیتال یا QR اپ بیوپاد از گیت عبور می‌کنند و حضورشان در لحظه ثبت می‌شود.',
      icon: 'qr',
      tone: 'teal',
      badge: services.smartGate?.status === 'online' ? 'سخت‌افزار آنلاین' : 'متصل به سرور',
      statLabel: 'تردد ثبت شده امروز',
      statValue: `${toPersianDigits(services.smartGate?.todayScans || 42)} نفر`,
      extra: `ترمینال: ${services.smartGate?.terminalId || 'GT_101'} · پروتکل رله Wiegand/TCP`,
    },
    {
      key: 'digitalCard',
      title: 'کارت عضویت دیجیتال و تمدید خودکار',
      desc: 'صدور کارت دیجیتال داخل اپلیکیشن ورزشکار همراه با تاریخ انقضا، تعداد جلسات باقیمانده و پرداخت آنلاین شهریه.',
      icon: 'creditCard',
      tone: 'blue',
      badge: 'یکپارچه با شبکه',
      statLabel: 'کارت‌های دیجیتال صادر شده',
      statValue: `${toPersianDigits(services.digitalCard?.activeCards || 184)} کارت`,
      extra: 'ارسال خودکار پیامک یادآوری تمدید ۳ روز قبل از انقضا',
    },
    {
      key: 'smartLockers',
      title: 'کمدهای هوشمند رختکن (RFID & BioPad)',
      desc: 'اختصاص خودکار کمد به ورزشکار هنگام عبور از گیت و بازگشایی کمد با مچ‌بند یا اپلیکیشن بیوپاد.',
      icon: 'key',
      tone: 'indigo',
      badge: '۴۸ کمد نصب شده',
      statLabel: 'کمدهای اشغال فعلی',
      statValue: `${toPersianDigits(services.smartLockers?.occupied || 14)} از ${toPersianDigits(services.smartLockers?.total || 48)}`,
      extra: 'آزادسازی خودکار قفل پس از خروج ورزشکار از سالن',
    },
    {
      key: 'healthyBuffet',
      title: 'بوفه سلامت هوشمند و فروش مکمل بیوپاد',
      desc: 'امکان سفارش مکمل، نوشیدنی‌های ایزوتونیک و پروتئین بار مستقیماً از اپلیکیشن یا استند بوفه باشگاه با تسویه خودکار پورسانت.',
      icon: 'sparkles',
      tone: 'amber',
      badge: '۱۲٪ پورسانت نقدی باشگاه',
      statLabel: 'گردش مالی ماه جاری',
      statValue: '۱۴,۸۵۰,۰۰۰ تومان',
      extra: 'تامین و شارژ کالا توسط شبکه لجستیک مکمل بیوپاد',
    },
    {
      key: 'hallTelemetry',
      title: 'مانیتورینگ بیومتریک و ضربان قلب سالن (Live Screen)',
      desc: 'نمایش زنده زون‌های ضربان قلب و کالری‌سوزی ورزشکاران متصل به ساعت هوشمند روی تلویزیون و مانیتور سالن تمرین.',
      icon: 'chartLine',
      tone: 'rose',
      badge: 'نسخه PRO',
      statLabel: 'ورزشکاران متصل به مانیتور',
      statValue: `${toPersianDigits(services.hallTelemetry?.heartRateConnected || 8)} نفر همزمان`,
      extra: 'پشتیبانی از ساعت‌های گارمین، اپل‌واچ، پولار و مچ‌بندهای بلوتوثی BLE',
    },
  ]

  return (
    <div className="flex flex-col gap-3.5 font-sans text-start">
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-xs sm:text-sm font-black text-[var(--label)]">خدمات متصل بیوپاد در مجموعه ورزشی</h3>
          <p className="text-[11px] sm:text-xs text-[var(--label-3)] mt-0.5">
            سرویس‌های سخت‌افزاری و نرم‌افزاری بیوپاد فعال در سالن شما.
          </p>
        </div>
        <span className="text-[10px] sm:text-xs font-bold px-3 py-1 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20">
          ۵ سرویس تحت پشتیبانی
        </span>
      </div>

      <div className="flex flex-col gap-2.5 sm:gap-3">
        {SERVICE_ITEMS.map(item => {
          const isEnabled = services[item.key]?.enabled !== false
          const isBusy = updating === item.key

          return (
            <div
              key={item.key}
              className={`p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border transition-all shadow-xs ${
                isEnabled ? 'border-[var(--sep)]' : 'border-dashed border-[var(--sep)] opacity-70'
              }`}
            >
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-[200px]">
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isEnabled
                        ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400'
                        : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                    }`}
                  >
                    <Icon name={item.icon} size={20} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-black text-[var(--label)]">{item.title}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[var(--label-2)] mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                    <div className="text-[10px] text-[var(--label-3)] font-mono mt-1.5 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                      <span>{item.extra}</span>
                    </div>
                  </div>
                </div>

                {/* Switch Action & Status */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(item.key, isEnabled)}
                    disabled={isBusy}
                    aria-label={`تغییر وضعیت ${item.title}`}
                    className={`w-12 h-6 sm:h-7 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                      isEnabled ? 'bg-teal-600 justify-start' : 'bg-[var(--sep)] justify-end'
                    } disabled:opacity-50`}
                  >
                    <div
                      className={`w-5 sm:w-6 h-5 sm:h-6 rounded-full bg-white shadow-md transform transition-transform ${
                        isBusy ? 'animate-pulse' : ''
                      }`}
                    />
                  </button>

                  <div className="text-end">
                    <div className="text-[10px] text-[var(--label-3)]">{item.statLabel}</div>
                    <div className="text-xs font-black text-[var(--label)]">{item.statValue}</div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
