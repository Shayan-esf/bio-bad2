import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block, ToggleRow } from './GymDetailsPrimitives.jsx'
import {
  CONTRACT_SERVICES_CATALOG,
  PREDEFINED_AMENITIES_CATALOG,
  TONES,
} from '@data/admin/admin-labels.js'
import PlansSection from './gym-detail/PlansSection.jsx'
import { DEFAULT_PEAK_HOURS } from '@domains/membership/lib/gym-detail.js'

export { detailFromGym, detailPayload } from '@domains/membership/lib/gym-detail.js'

const WEEK = [
  { id: 6, short: 'ش', name: 'شنبه' },
  { id: 0, short: 'ی', name: 'یکشنبه' },
  { id: 1, short: 'د', name: 'دوشنبه' },
  { id: 2, short: 'س', name: 'سه‌شنبه' },
  { id: 3, short: 'چ', name: 'چهارشنبه' },
  { id: 4, short: 'پ', name: 'پنجشنبه' },
  { id: 5, short: 'ج', name: 'جمعه' },
]

const GENDER_OPTIONS = [
  { key: 'women', label: 'بانوان', icon: 'flower', active: 'bg-fuchsia-500 text-white border-fuchsia-500' },
  { key: 'men', label: 'آقایان', icon: 'person', active: 'bg-blue-500 text-white border-blue-500' },
  { key: 'general', label: 'عمومی', icon: 'users', active: 'bg-emerald-500 text-white border-emerald-500' },
]

const NUMERIC_FIELDS = [
  { key: 'membershipFeeMonthly', label: 'شهریه ماهانه (تومان)', placeholder: '۰ = توافقی', min: 0, step: 1000, icon: 'creditCard', tone: 'blue' },
  { key: 'vipPackagePrice', label: 'پکیج VIP / اختصاصی (تومان)', placeholder: 'اختیاری', min: 0, step: 1000, icon: 'award', tone: 'amber' },
  { key: 'currentAttendance', label: 'حاضر در سالن (نفر)', placeholder: 'مثال: ۱۲', min: 0, step: 1, icon: 'users', tone: 'emerald' },
  { key: 'coachCount', label: 'تعداد مربیان مستقر', placeholder: 'مثال: ۳', min: 0, step: 1, icon: 'personCircle', tone: 'sky' },
  { key: 'activeClassesCount', label: 'کلاس‌های فعال', placeholder: 'مثال: ۵', min: 0, step: 1, icon: 'calendar', tone: 'fuchsia' },
  { key: 'rating', label: 'امتیاز در کاتالوگ (۰ تا ۵)', placeholder: 'مثال: ۴.۵', min: 0, max: 5, step: 0.1, icon: 'trophy', tone: 'amber' },
]

export default function GymDetailsFields({ values, onChange }) {
  const patch = next => onChange({ ...values, ...next })
  const sessions = Array.isArray(values.sessions) ? values.sessions : []
  const plans = Array.isArray(values.plans) ? values.plans : []

  const patchPlan = (index, next) => {
    patch({ plans: plans.map((p, i) => (i === index ? { ...p, ...next } : p)) })
  }
  const addPlan = () => {
    if (plans.length >= 10) return
    patch({
      plans: [
        ...plans,
        {
          id: `plan_${Date.now()}`,
          title: 'طرح شهریه جدید',
          durationDays: 30,
          sessionsCount: '۲۴',
          price: 2000000,
          discountPct: '',
          badge: 'طرح عادی',
          isVip: false,
          features: 'ورود با گیت هوشمند بیوپاد، کمد الکترونیکی',
        },
      ],
    })
  }
  const removePlan = index => {
    patch({ plans: plans.filter((_, i) => i !== index) })
  }

  const patchSession = (index, next) => {
    patch({ sessions: sessions.map((s, i) => (i === index ? { ...s, ...next } : s)) })
  }
  const toggleDay = (index, dayId) => {
    const session = sessions[index]
    const days = session.days.includes(dayId)
      ? session.days.filter(d => d !== dayId)
      : [...session.days, dayId].sort((a, b) => a - b)
    patchSession(index, { days })
  }

  const addSession = () => patch({ sessions: [...sessions, { title: '', time: '', gender: 'general', days: [], note: '', private: false }] })
  const removeSession = index => patch({ sessions: sessions.filter((_, i) => i !== index) })

  const currentFeatures = Array.isArray(values.features) ? values.features : []
  const toggleAmenity = (name) => {
    const exists = currentFeatures.includes(name)
    const next = exists
      ? currentFeatures.filter(f => f !== name)
      : [...currentFeatures, name]
    patch({ features: next })
  }

  const [customAmenity, setCustomAmenity] = React.useState('')
  const handleAddCustomAmenity = (e) => {
    e.preventDefault()
    const trimmed = customAmenity.trim()
    if (!trimmed || currentFeatures.includes(trimmed)) return
    patch({ features: [...currentFeatures, trimmed] })
    setCustomAmenity('')
  }
  const removeCustomAmenity = (name) => {
    patch({ features: currentFeatures.filter(f => f !== name) })
  }

  const currentContractServices = Array.isArray(values.contractServices) ? values.contractServices : []
  const toggleContractService = (id) => {
    const exists = currentContractServices.includes(id)
    const next = exists
      ? currentContractServices.filter(s => s !== id)
      : [...currentContractServices, id]
    patch({ contractServices: next })
  }

  const promotions = Array.isArray(values.promotions) ? values.promotions : []
  const patchPromotion = (index, next) => {
    patch({ promotions: promotions.map((pr, i) => (i === index ? { ...pr, ...next } : pr)) })
  }
  const addPromotion = () => {
    if (promotions.length >= 6) return
    patch({
      promotions: [
        ...promotions,
        {
          icon: 'tag',
          label: 'تخفیف ویژه اعضای بیوپاد',
          sub: 'اعتبار برای ثبت‌نام این دوره',
          tone: 'text-amber-500',
          code: 'OFFER20',
        },
      ],
    })
  }
  const removePromotion = (index) => {
    patch({ promotions: promotions.filter((_, i) => i !== index) })
  }

  return (
    <div className="space-y-3">
      <Block
        icon="chartBar"
        title="جزئیات و آمار باشگاه"
        hint="همین مقادیر در کارت و پروفایل عمومی باشگاه نمایش داده می‌شود."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {NUMERIC_FIELDS.map(field => (
            <div key={field.key}>
              <label className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                <span className={`w-5 h-5 rounded-md flex items-center justify-center ${TONES[field.tone]}`}>
                  <Icon name={field.icon} size={10} />
                </span>
                {field.label}
              </label>
              <input
                type="number"
                inputMode="decimal"
                min={field.min}
                max={field.max}
                step={field.step}
                value={values[field.key] ?? ''}
                onChange={e => patch({ [field.key]: e.target.value })}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] outline-none ltr-text focus:border-blue-500/50 transition-colors"
              />
            </div>
          ))}
        </div>
      </Block>

      <Block
        icon="clock"
        title="سانس‌ها، روزها و تعطیلی‌ها"
        hint="جنسیت، روزهای هفته و سانس اختصاصی هر برنامه را اینجا مشخص کنید."
        tone="sky"
      >
        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface)] p-3 text-center text-[10.5px] font-medium text-[var(--label-3)]">
            سانسی ثبت نشده است؛ در پروفایل پیام «برنامه ثبت نشده» نمایش داده می‌شود.
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session, index) => (
              <div
                key={session.id || index}
                className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1 flex-wrap">
                    {GENDER_OPTIONS.map(option => {
                      const active = (session.gender || 'general') === option.key
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => patchSession(index, { gender: option.key })}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                            active ? option.active : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                          }`}
                        >
                          <Icon name={option.icon} size={9} />
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => patchSession(index, { private: !session.private })}
                      aria-pressed={Boolean(session.private)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                        session.private
                          ? 'bg-amber-500 text-stone-950 border-amber-500'
                          : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name="award" size={9} />
                      اختصاصی
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSession(index)}
                      aria-label="حذف سانس"
                      className="p-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)] hover:border-rose-500/40 cursor-pointer"
                    >
                      <Icon name="trash" size={12} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                  <input
                    type="text"
                    value={session.title || ''}
                    onChange={e => patchSession(index, { title: e.target.value })}
                    placeholder="عنوان سانس (مثال: صبح)"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                  />
                  <input
                    type="text"
                    value={session.time || ''}
                    onChange={e => patchSession(index, { time: e.target.value })}
                    placeholder="۰۸:۰۰ الی ۱۳:۳۰"
                    className="w-full sm:w-40 px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[9.5px] font-bold text-[var(--label-3)]">روزها:</span>
                  {WEEK.map(day => {
                    const active = session.days.includes(day.id)
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => toggleDay(index, day.id)}
                        aria-pressed={active}
                        aria-label={day.name}
                        title={day.name}
                        className={`w-6 h-6 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-500 text-white border-blue-500'
                            : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                        }`}
                      >
                        {day.short}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => patchSession(index, { days: WEEK.map(d => d.id) })}
                    className="ms-0.5 px-2 py-1 rounded-lg text-[9px] font-black text-blue-600 dark:text-blue-300 bg-blue-500/10 hover:bg-blue-500/15 cursor-pointer"
                  >
                    هر روز
                  </button>
                </div>

                <input
                  type="text"
                  value={session.note || ''}
                  onChange={e => patchSession(index, { note: e.target.value })}
                  placeholder="یادداشت سانس (مثال: کلاس ایروبیک ساعت ۱۰:۳۰)"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addSession}
          disabled={sessions.length >= 12}
          className="w-full py-2 rounded-xl text-[11px] font-black border border-dashed border-blue-500/35 bg-blue-500/[0.06] text-blue-600 dark:text-blue-300 hover:bg-blue-500/10 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
        >
          <Icon name="plus" size={12} />
          افزودن سانس
        </button>

        <div className="pt-1 space-y-1.5">
          <ToggleRow
            checked={Boolean(values.closedOnWeekends)}
            onChange={v => patch({ closedOnWeekends: v })}
            icon="calendar"
            title="جمعه‌ها تعطیل است"
            hint="در نمای هفته، جمعه با برچسب تعطیل نمایش داده می‌شود."
          />
          <ToggleRow
            checked={Boolean(values.closedOnHolidays)}
            onChange={v => patch({ closedOnHolidays: v })}
            icon="info"
            title="در تعطیلات رسمی تعطیل است"
            hint="در پروفایل به‌عنوان هشدار تعطیلات نشان داده می‌شود."
          />
          <ToggleRow
            checked={Boolean(values.privateBooking)}
            onChange={v => patch({ privateBooking: v })}
            icon="award"
            title="باشگاه اختصاصی / رزرو خصوصی"
            hint="برچسب «باشگاه اختصاصی» روی پروفایل فعال می‌شود."
            tone="amber"
          />
        </div>

        <div>
          <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">یادداشت ساعات کاری</label>
          <textarea
            value={values.hoursNote || ''}
            onChange={e => patch({ hoursNote: e.target.value })}
            rows={2}
            placeholder="مثال: در تعطیلات رسمی سالن بسته است؛ برای سانس فوق‌برنامه تماس بگیرید."
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
          />
        </div>
      </Block>

      <Block icon="personCircle" title="مربیان مستقر" hint="هر نام در یک خط؛ در پروفایل به‌عنوان مربی تأییدشده نمایش داده می‌شود.">
        <textarea
          value={values.coaches || ''}
          onChange={e => patch({ coaches: e.target.value })}
          rows={3}
          placeholder={'مربی علی امینی\nمربی مریم رضایی'}
          className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
        />
      </Block>

      {/* Peak Hours Heatmap Settings */}
      <Block
        icon="chartLine"
        title="تنظیم ساعات شلوغی و خلوتی سالن (Peak Hours Heatmap)"
        hint="مدیر سالن می‌تواند وضعیت تراکم جمعیت سالن در بازه‌های زمانی مختلف را برای راهنمایی ورزشکاران تنظیم کند."
        tone="amber"
      >
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {(values.peakHours || DEFAULT_PEAK_HOURS).map((item, idx) => {
              const currentLevel = item.level || (item.pct > 70 ? 'peak' : item.pct > 45 ? 'medium' : 'low')
              return (
                <div
                  key={idx}
                  className="p-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] flex flex-col justify-between gap-2 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[var(--label)]">{item.slot}</span>
                      <span
                        className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-md ${
                          currentLevel === 'peak'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                            : currentLevel === 'medium'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        }`}
                      >
                        {currentLevel === 'peak' ? 'اوج شلوغی' : currentLevel === 'medium' ? 'متوسط' : 'خلوت'}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--label-3)] font-mono mt-1 ltr-text text-start">
                      {item.hours}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-[var(--sep)]/60">
                    {[
                      { key: 'low', label: 'خلوت', color: 'hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400', active: 'bg-emerald-500 text-white' },
                      { key: 'medium', label: 'متوسط', color: 'hover:bg-amber-500/20 text-amber-600 dark:text-amber-400', active: 'bg-amber-500 text-stone-950 font-black' },
                      { key: 'peak', label: 'شلوغ', color: 'hover:bg-rose-500/20 text-rose-600 dark:text-rose-400', active: 'bg-rose-500 text-white' },
                    ].map(lvl => (
                      <button
                        key={lvl.key}
                        type="button"
                        aria-pressed={currentLevel === lvl.key}
                        onClick={() => {
                          const updated = (values.peakHours || DEFAULT_PEAK_HOURS).map((ph, i) =>
                            i === idx
                              ? {
                                  ...ph,
                                  level: lvl.key,
                                  pct: lvl.key === 'peak' ? 90 : lvl.key === 'medium' ? 55 : 30,
                                  status: lvl.key === 'peak' ? 'اوج شلوغی' : lvl.key === 'medium' ? 'متوسط' : 'خلوت',
                                  tone: lvl.key === 'peak' ? 'rose' : lvl.key === 'medium' ? 'amber' : 'emerald',
                                }
                              : ph
                          )
                          patch({ peakHours: updated })
                        }}
                        className={`py-1 text-[9.5px] rounded-lg transition-colors cursor-pointer font-bold focus-visible:ring-1 focus-visible:ring-blue-500/50 outline-none ${
                          currentLevel === lvl.key ? lvl.active : `bg-[var(--surface-2)] text-[var(--label-2)] ${lvl.color}`
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="text-[10px] text-[var(--label-3)] flex items-center gap-1.5 pt-0.5">
            <Icon name="info" size={12} className="text-amber-500 shrink-0" />
            <span>تراکم تنظیمی در نمودار هیت‌مپ گرافیکی پروفایل باشگاه جهت انتخاب ساعات خلوت‌تر نمایش داده می‌شود.</span>
          </div>
        </div>
      </Block>

      {/* Plans & Tuition Management */}
      <PlansSection plans={plans} patchPlan={patchPlan} removePlan={removePlan} addPlan={addPlan} />
      {/* About & Management Structured Block */}
      <Block
        icon="note"
        title="اطلاعات تکمیلی درباره باشگاه و مدیریت"
        hint="سال تأسیس، متراژ کل سالن و پیام اختصاصی مدیریت به اعضا"
        tone="sky"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">سال تأسیس یا سابقه فعالیت</label>
            <input
              type="text"
              value={values.establishedYear || ''}
              onChange={e => patch({ establishedYear: e.target.value })}
              placeholder="مثال: ۱۳۸۸ یا بیش از ۱۰ سال سابقه"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">متراژ کل سالن (متر مربع)</label>
            <input
              type="number"
              min="0"
              value={values.hallArea || ''}
              onChange={e => patch({ hallArea: e.target.value })}
              placeholder="مثال: ۱۲۰۰"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">پیام و نقل‌قول مدیریت به ورزشکاران</label>
          <textarea
            value={values.managerQuote || ''}
            onChange={e => patch({ managerQuote: e.target.value })}
            rows={2}
            placeholder="مثال: هدف ما ارائه مدرن‌ترین استانداردهای تمرینی در محیطی امن و حرفه‌ای است."
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
          />
        </div>
      </Block>

      {/* Predefined & Custom Amenities Checklist */}
      <Block
        icon="sparkles"
        title="امکانات و خدمات قابل پشتیبانی مجموعه"
        hint="چک‌لیست استانداردهای سالن؛ امکانات انتخاب‌شده با آیکون اختصاصی در پروفایل باشگاه نمایش داده می‌شوند."
        tone="amber"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PREDEFINED_AMENITIES_CATALOG.map(item => {
              const checked = currentFeatures.includes(item.name)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleAmenity(item.name)}
                  aria-pressed={checked}
                  className={`p-2.5 rounded-xl border text-start flex items-center gap-2 cursor-pointer transition-all ${
                    checked
                      ? 'border-amber-500/50 bg-amber-500/15 text-[var(--label)] shadow-xs'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-[var(--sep)]/80 hover:bg-[var(--surface-3)]'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    checked ? 'bg-amber-500 text-stone-950 font-bold' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                  }`}>
                    <Icon name={item.icon} size={13} />
                  </span>
                  <span className="text-[11px] font-bold truncate flex-1">{item.name}</span>
                  {checked && <Icon name="check" size={12} className="text-amber-600 dark:text-amber-400 shrink-0" />}
                </button>
              )
            })}
          </div>

          {/* Custom Amenities tags */}
          <div className="pt-2 border-t border-[var(--sep)] space-y-2">
            <label className="block text-[10px] font-bold text-[var(--label-2)]">امکانات اختصاصی اضافه شده</label>
            <div className="flex flex-wrap gap-1.5">
              {currentFeatures
                .filter(f => !PREDEFINED_AMENITIES_CATALOG.some(c => c.name === f))
                .map((f, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[10.5px] font-bold text-[var(--label)]"
                  >
                    <span>{f}</span>
                    <button
                      type="button"
                      onClick={() => removeCustomAmenity(f)}
                      aria-label={`حذف ${f}`}
                      className="text-[var(--label-3)] hover:text-rose-500 cursor-pointer"
                    >
                      <Icon name="xmark" size={11} />
                    </button>
                  </span>
                ))}
            </div>

            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                value={customAmenity}
                onChange={e => setCustomAmenity(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddCustomAmenity(e)
                  }
                }}
                placeholder="افزودن امکان دلخواه جدید (تایپ و اینتر)..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-amber-500/50"
              />
              <button
                type="button"
                onClick={handleAddCustomAmenity}
                className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-500/25 cursor-pointer flex items-center gap-1"
              >
                <Icon name="plus" size={12} />
                <span>افزودن</span>
              </button>
            </div>
          </div>
        </div>
      </Block>

      {/* Contract-Driven BioPad Services Selector */}
      <Block
        icon="shieldCheck"
        title="مواد و خدمات تحت پوشش قرارداد بیوپاد"
        hint="خدماتی که باشگاه با بیوپاد قرارداد بسته و برای اعضا، مربیان یا مدیریت فعال است."
        tone="blue"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {CONTRACT_SERVICES_CATALOG.map(svc => {
            const covered = currentContractServices.includes(svc.id)
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => toggleContractService(svc.id)}
                aria-pressed={covered}
                className={`p-3 rounded-2xl border text-start flex items-start gap-2.5 cursor-pointer transition-all ${
                  covered
                    ? 'border-blue-500/40 bg-blue-500/10 shadow-xs'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] opacity-70 hover:opacity-100'
                }`}
              >
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  covered ? 'bg-blue-600 text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                }`}>
                  <Icon name={svc.icon} size={15} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-[var(--label)]">{svc.title}</span>
                    <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-md ${
                      covered ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                    }`}>
                      {covered ? 'تحت پوشش' : 'غیرفعال'}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">{svc.desc}</div>
                </div>
              </button>
            )
          })}
        </div>
      </Block>

      {/* Customizable Promotions & Voucher Perks Builder */}
      <Block
        icon="gift"
        title="پیشنهادات اختصاصی و کدهای تخفیف اعضا (Promotions & Perks)"
        hint="ووچرهای تخفیف و آفر اختصاصی اعضای بیوپاد؛ دکمه رایگان حذف شده و ووچرهای قابل کپی نمایش داده می‌شوند."
        tone="emerald"
      >
        <div className="space-y-2.5">
          {promotions.map((pr, idx) => (
            <div
              key={idx}
              className="p-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Icon name={pr.icon || 'tag'} size={14} />
                  </span>
                  <span className="text-xs font-black text-[var(--label)]">
                    {pr.label || 'پیشنهاد تخفیف'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removePromotion(idx)}
                  className="p-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-rose-600 cursor-pointer"
                  title="حذف این پیشنهاد"
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">عنوان آفر</label>
                  <input
                    type="text"
                    value={pr.label || ''}
                    onChange={e => patchPromotion(idx, { label: e.target.value })}
                    placeholder="مثال: ۱۵٪ تخفیف شهریه ماه اول"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">کد ووچر (جهت کپی)</label>
                  <input
                    type="text"
                    value={pr.code || ''}
                    onChange={e => patchPromotion(idx, { code: e.target.value.toUpperCase() })}
                    placeholder="مثال: BIOPOD15"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">توضیح تکمیلی</label>
                  <input
                    type="text"
                    value={pr.sub || ''}
                    onChange={e => patchPromotion(idx, { sub: e.target.value })}
                    placeholder="مثال: کد تخفیف اختصاصی اعضای بیوپاد"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">آیکون نشانگر</label>
                  <select
                    value={pr.icon || 'tag'}
                    onChange={e => patchPromotion(idx, { icon: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="tag">برچسب تخفیف (tag)</option>
                    <option value="gift">کادو و هدیه (gift)</option>
                    <option value="sparkles">ویژه هوش مصنوعی (sparkles)</option>
                    <option value="creditCard">کارت عضویت (creditCard)</option>
                    <option value="award">مدال افتخار (award)</option>
                  </select>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addPromotion}
            disabled={promotions.length >= 6}
            className="w-full py-2 rounded-xl text-xs font-black border border-dashed border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
          >
            <Icon name="plus" size={13} />
            <span>افزودن پیشنهاد اختصاصی یا کد تخفیف جدید</span>
          </button>
        </div>
      </Block>
    </div>
  )
}
