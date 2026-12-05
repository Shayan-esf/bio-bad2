import { Link } from 'react-router-dom'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import Glp1DailySupport from './Glp1DailySupport.jsx'

const SYMPTOMS = [
  ['nausea', 'تهوع و احساس پری'],
  ['acidReflux', 'سوزش سردل'],
  ['constipation', 'یبوست'],
]
const SEVERITY = ['هیچ', 'خفیف', 'متوسط', 'شدید']
const PHASE_ACTIONS = {
  pending_first_shot: ['پروتئین و آب روزانه را تنظیم کن', 'موضع تزریق اول را انتخاب کن'],
  absorption: ['وعده‌های سبک‌تر بخور', 'آب و الکترولیت را منظم بنوش'],
  peak: ['وعده کوچک و کم‌چرب انتخاب کن', 'پروتئین را در اولویت وعده‌ها بگذار'],
  steady: ['بهترین زمان برای تمرین مقاومتی', 'فیبر و آب کافی برای گوارش روان'],
  trough: ['غذاهای حجیم، کم‌کالری و پرفیبر', 'برای نوبت تزریق بعدی آماده شو'],
}

const PANEL = 'card flex flex-col gap-3 p-4 sm:p-5'
const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
const SECONDARY = `${ACTION} bg-(--surface-2) text-(--label) hover:bg-(--surface-3)`
const choice = selected => `${SECONDARY} ${selected ? 'ring-2 ring-inset ring-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300' : ''}`

const formatDate = value => {
  const date = new Date(value?.length === 10 ? `${value}T12:00:00` : value)
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
}

export default function Glp1TodayTab({
  overview,
  date,
  checkInDate,
  setCheckInDate,
  recordedSymptoms,
  loggedSlots,
  mealLogs,
  symptomsCount,
  onAddWater,
  onAddProtein,
  onToggleElectrolyte,
  onSaveSymptom,
  onQuickShot,
  onOpenTrends,
  onOpenSettings,
}) {
  const {
    dose,
    phaseInfo,
    courseProgress,
    suggestedNextSite,
    penStock,
    titration,
    weeklyStrength,
    fiber,
    hydration,
    mealTotals,
  } = overview
  const hasCourseDuration = Boolean(courseProgress.courseWeeks)
  const courseSubtitle = hasCourseDuration
    ? `${courseProgress.displayDrugName} · ${
        courseProgress.remainingShots === 0
          ? 'دوره تکمیل شد'
          : `${fa(courseProgress.remainingShots)} نوبت مانده`
      }`
    : `${courseProgress.displayDrugName} · مدت دوره تنظیم نشده`
  const hasElectrolyteToday = (hydration.electrolytes || []).includes('electrolytes')
  const phaseTips = PHASE_ACTIONS[phaseInfo.phase] || PHASE_ACTIONS.steady

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Course Progress & Remaining Summary Card */}
      <section className={PANEL} aria-label="خلاصه دوره">
        <header className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="chart" tone="blue" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">خلاصه دوره</h3>
              <p className="m-0 mt-0.5 truncate text-[11px] text-(--label-2)">{courseSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={hasCourseDuration ? onOpenTrends : onOpenSettings}
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
          >
            {hasCourseDuration ? 'دیدن روند' : 'تنظیم دوره'}
          </button>
        </header>

        {hasCourseDuration && (
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-(--label-2)">
              <span>پیشرفت دوره ({fa(courseProgress.pct ?? 0)}٪)</span>
              {courseProgress.estimatedEndDate && (
                <span>پایان تقریبی: {formatDate(courseProgress.estimatedEndDate)}</span>
              )}
            </div>
            <div
              role="progressbar"
              aria-label="پیشرفت دوره GLP-1"
              aria-valuenow={courseProgress.pct ?? 0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-blue-500/15"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-[width] dark:bg-blue-400"
                style={{ width: `${courseProgress.pct ?? 0}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {[
            [
              courseProgress.plannedShots
                ? `${fa(courseProgress.completedShots)}/${fa(courseProgress.plannedShots)}`
                : fa(courseProgress.completedShots),
              'تزریق‌ها',
            ],
            [
              courseProgress.remainingShots != null
                ? `${fa(courseProgress.remainingShots)} نوبت`
                : (dose ? `${fa(dose)} mg` : '—'),
              courseProgress.remainingShots != null ? 'مانده از دوره' : 'دوز فعلی',
            ],
            [
              penStock.remaining != null
                ? `${fa(penStock.remaining)} دوز`
                : (courseProgress.courseWeeks
                    ? `${fa(Math.max(1, courseProgress.currentWeek))}/${fa(courseProgress.courseWeeks)}`
                    : fa(symptomsCount)),
              penStock.remaining != null ? 'موجودی قلم' : (courseProgress.courseWeeks ? 'هفته دوره' : 'ثبت حال'),
            ],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl bg-blue-500/[0.07] px-2 py-2.5 text-center">
              <div className="text-[11px] text-(--label-2)">{label}</div>
              <strong dir="ltr" className="mt-1 block text-sm font-black tabular-nums text-blue-700 dark:text-blue-300">
                {value}
              </strong>
            </div>
          ))}
        </div>

        {(penStock.isLow || titration.nextStep) && (
          <div className="flex flex-col gap-1.5">
            {penStock.isLow && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-blue-500/12 px-3 py-2 text-xs">
                <span className="font-bold text-blue-800 dark:text-blue-200">
                  {penStock.remaining === 0
                    ? 'موجودی قلم فعلی تمام شده است؛ قلم جدید را ثبت کنید.'
                    : 'تنها ۱ دوز در قلم فعلی باقی مانده است.'}
                </span>
                <button type="button" onClick={onOpenSettings} className="shrink-0 font-black text-blue-700 underline dark:text-blue-300">
                  تنظیم قلم
                </button>
              </div>
            )}
            {titration.nextStep && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-[11px] text-(--label-2)">
                <span>
                  پله بعدی تیتراسیون: هفته {fa(titration.nextStep.startWeek)} ({fa(titration.nextStep.doseMg)} میلی‌گرم)
                </span>
                <strong className="shrink-0 font-bold text-blue-700 dark:text-blue-300">
                  {fa(titration.nextStepInWeeks)} هفته دیگر
                </strong>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Actionable Phase Guide + Smart Next Injection Site */}
      <section className={PANEL} aria-label="راهنمای عملی فاز امروز">
        <header className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="sparkles" tone="blue" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">راهنمای عملی امروز</h3>
              <p className="m-0 mt-0.5 truncate text-[11px] text-(--label-2)">{phaseInfo.labelFa}</p>
            </div>
          </div>
          {overview.activeDrugLevel > 0 && (
            <span className="shrink-0 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-blue-700 dark:text-blue-300">
              سطح فعال ≈ {fa(overview.activeDrugLevel)} mg
            </span>
          )}
        </header>

        <p className="m-0 text-xs leading-relaxed text-(--label-2)">{phaseInfo.descriptionFa}</p>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {phaseTips.map(tip => (
            <div key={tip} className="flex items-center gap-2 rounded-xl bg-blue-500/[0.06] px-3 py-2 text-xs font-bold text-(--label)">
              <span className="size-1.5 shrink-0 rounded-full bg-blue-600" />
              <span>{tip}</span>
            </div>
          ))}
        </div>

        {/* Suggested Next Injection Site */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-500/[0.08] px-3 py-2.5">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-(--label-2)">پیشنهاد چرخش محل تزریق بعدی</div>
            <div className="mt-0.5 text-xs font-black text-blue-800 dark:text-blue-200">{suggestedNextSite.labelFa}</div>
          </div>
          <button
            type="button"
            onClick={onQuickShot}
            className="min-h-9 shrink-0 rounded-xl bg-blue-700 px-3 text-xs font-bold text-white hover:bg-blue-800"
          >
            ثبت تزریق
          </button>
        </div>
      </section>

      {/* 3. Shared Water & Protein Daily Support */}
      <Glp1DailySupport overview={overview} onAddWater={onAddWater} onAddProtein={onAddProtein} />

      {/* 4. Muscle Protection (Weekly Strength) + Fiber & Electrolytes */}
      <section className={PANEL} aria-label="محافظت از عضله و گوارش">
        <header className="flex items-start gap-2.5">
          <CardIcon name="dumbbell" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">محافظت از عضله و گوارش</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">تمرین مقاومتی هفته، فیبر امروز و الکترولیت (مشترک با کل اپ)</p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Weekly Strength Training */}
          <div className="flex flex-col gap-2 rounded-2xl bg-blue-500/[0.06] p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-(--label)">تمرین مقاومتی ۷ روز اخیر</span>
              <strong className="font-black text-blue-700 dark:text-blue-300">
                {fa(weeklyStrength.completed)} از {fa(weeklyStrength.target)} جلسه
              </strong>
            </div>
            <div
              role="progressbar"
              aria-label="پیشرفت تمرین مقاومتی هفتگی"
              aria-valuenow={weeklyStrength.completed}
              aria-valuemax={weeklyStrength.target}
              className="h-2 overflow-hidden rounded-full bg-blue-500/15"
            >
              <div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: `${weeklyStrength.pct}%` }} />
            </div>
            <Link to="/plan" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              مشاهده برنامه تمرینی
            </Link>
          </div>

          {/* Fiber + Quick Electrolyte Toggle */}
          <div className="flex flex-col gap-2 rounded-2xl bg-blue-500/[0.06] p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-(--label)">فیبر امروز</span>
              <strong className="font-black text-blue-700 dark:text-blue-300">
                {fa(fiber.consumed)} از {fa(fiber.target)} گرم
              </strong>
            </div>
            <div
              role="progressbar"
              aria-label="فیبر مصرفی امروز"
              aria-valuenow={Math.min(fiber.consumed, fiber.target)}
              aria-valuemax={fiber.target}
              className="h-2 overflow-hidden rounded-full bg-blue-500/15"
            >
              <div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: `${fiber.pct}%` }} />
            </div>
            <button
              type="button"
              aria-pressed={hasElectrolyteToday}
              onClick={onToggleElectrolyte}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors ${
                hasElectrolyteToday
                  ? 'bg-blue-700 text-white'
                  : 'bg-blue-500/12 text-blue-800 hover:bg-blue-500/20 dark:text-blue-200'
              }`}
            >
              <Icon name="bolt" size={14} />
              {hasElectrolyteToday ? 'الکترولیت امروز ثبت شد' : 'ثبت الکترولیت امروز'}
            </button>
          </div>
        </div>
      </section>

      {/* 5. Today's Meals (Shared with Calorie Counter) */}
      <section className={PANEL} aria-label="وعده‌های امروز">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="utensils" tone="blue" size="sm" />
            <div className="min-w-0">
              <h2 className="m-0 text-sm font-black text-(--label)">وعده‌های امروز</h2>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {loggedSlots.length > 0
                  ? `${fa(mealTotals.kcal)} کالری · ${fa(mealTotals.fiber)} گرم فیبر · همگام با دفتر غذا`
                  : 'ثبت‌شده در دفتر غذای مشترک اپلیکیشن'}
              </p>
            </div>
          </div>
          <Link to="/calories" className={SECONDARY}>
            دفتر غذا <Icon name="chevronLeft" size={14} />
          </Link>
        </header>

        {loggedSlots.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-500/[0.06] p-3">
            <p className="m-0 text-xs leading-relaxed text-(--label-2)">
              هنوز وعده‌ای در دفتر غذای امروز ثبت نشده.
            </p>
            <Link to="/calories" state={{ openFoodEntry: true }} className="text-xs font-bold text-blue-700 hover:underline dark:text-blue-300">
              افزودن وعده
            </Link>
          </div>
        ) : (
          <ul className="m-0 list-none divide-y divide-(--sep) p-0">
            {loggedSlots.map(slot => (
              <li key={slot.id} className="py-2">
                <h3 className="m-0 text-xs font-black text-(--label)">{slot.labelFa}</h3>
                <ul className="m-0 mt-1 list-none space-y-1 p-0">
                  {slot.items.map(item => (
                    <li key={item.id} className="flex flex-wrap justify-between gap-x-3 text-xs text-(--label-2)">
                      <span className="wrap-anywhere">{item.nameFa || item.name || 'غذای ثبت‌شده'}</span>
                      <span className="font-bold text-blue-700 dark:text-blue-300">{fa(Number(item.protein) || 0)} گرم پروتئین</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}

        {mealLogs.length > 0 && (
          <details className="border-t border-(--sep) pt-3" open={!loggedSlots.length}>
            <summary className="cursor-pointer rounded-lg py-2 text-xs font-bold text-(--label-2)">تاریخچه دفتر قبلی همیار</summary>
            <ul className="m-0 mt-1 list-none divide-y divide-(--sep) p-0">
              {mealLogs.map(meal => (
                <li key={meal.id} className="space-y-1 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="min-w-0 wrap-anywhere text-sm font-bold">{meal.description}</span>
                    <span className="text-xs text-(--label-2)">
                      {meal.proteinEstimateGrams == null ? 'پروتئین ثبت نشده' : `${fa(meal.proteinEstimateGrams)} گرم پروتئین`}
                    </span>
                  </div>
                  <time dateTime={meal.date} className="text-xs text-(--label-2)">{formatDate(meal.date)}</time>
                  {meal.feedback && <p className="m-0 wrap-anywhere text-xs leading-relaxed text-(--label-2)">{meal.feedback}</p>}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* 6. Daily Symptoms & Check-in */}
      <section id="glp1-checkin" className={PANEL} aria-label="علائم و حال امروز">
        <header className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="sparkles" tone="blue" size="sm" />
            <div className="min-w-0">
              <h2 className="m-0 text-sm font-black text-(--label)">علائم و حال امروز</h2>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                ثبت روزانه برای نمودار اثرگذاری دارو در تب روند
              </p>
            </div>
          </div>
          {recordedSymptoms && (
            <span className="shrink-0 rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
              ثبت شده
            </span>
          )}
        </header>

        <label className="flex items-center justify-between gap-2 text-xs font-bold">
          تاریخ ثبت حال
          <PersianDateField
            max={date}
            value={checkInDate}
            onChange={event => { if (event.target.value && event.target.value <= date) setCheckInDate(event.target.value) }}
            className={SECONDARY}
          />
        </label>

        {[['appetite', 'اشتها'], ['energy', 'انرژی']].map(([key, label]) => (
          <fieldset key={key}>
            <legend className="mb-1 text-xs font-bold text-(--label-2)">{label}</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {['کم', 'متوسط', 'زیاد'].map((level, index) => (
                <button
                  key={level}
                  type="button"
                  className={choice(recordedSymptoms?.[key] === index + 1)}
                  aria-pressed={recordedSymptoms?.[key] === index + 1}
                  onClick={() => onSaveSymptom(key, index + 1)}
                >
                  {level}
                </button>
              ))}
            </div>
          </fieldset>
        ))}

        {SYMPTOMS.map(([key, label]) => (
          <fieldset key={key} className="min-w-0">
            <legend className="mb-1.5 text-xs font-bold text-(--label-2)">{label}</legend>
            <div className="grid grid-cols-4 gap-1.5">
              {SEVERITY.map((severity, value) => (
                <button
                  key={severity}
                  type="button"
                  aria-pressed={recordedSymptoms?.[key] === value}
                  className={choice(recordedSymptoms?.[key] === value)}
                  onClick={() => onSaveSymptom(key, value)}
                >
                  {severity}
                </button>
              ))}
            </div>
          </fieldset>
        ))}

        <label className="block border-t border-(--sep) pt-3 text-xs font-bold">
          <span className="flex flex-wrap justify-between gap-2">
            شدت هوس غذایی (Food Noise)
            <span className="text-(--label-2)">
              {recordedSymptoms?.foodNoiseScore == null ? 'ثبت نشده' : `${fa(recordedSymptoms.foodNoiseScore)} از ۱۰`}
            </span>
          </span>
          <select
            value={recordedSymptoms?.foodNoiseScore ?? ''}
            onChange={event => onSaveSymptom('foodNoiseScore', Number(event.target.value))}
            className="mt-2 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-sm text-(--label)"
          >
            <option value="" disabled>انتخاب شدت از ۱ تا ۱۰</option>
            {Array.from({ length: 10 }, (_, index) => index + 1).map(value => (
              <option key={value} value={value}>{fa(value)}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-bold text-(--label-2)">
          یادداشت اختیاری امروز
          <input
            key={checkInDate}
            defaultValue={recordedSymptoms?.note || ''}
            maxLength={500}
            placeholder="مثلاً: امروز اشتها کنترل بود و انرژی خوبی داشتم..."
            onBlur={event => { if (event.target.value.trim() !== (recordedSymptoms?.note || '')) onSaveSymptom('note', event.target.value) }}
            className={SECONDARY + ' mt-1.5 block w-full font-normal'}
          />
        </label>
      </section>
    </div>
  )
}
