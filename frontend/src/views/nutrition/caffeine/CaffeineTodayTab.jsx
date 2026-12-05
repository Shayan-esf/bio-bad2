import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  formatTime24,
  DEFAULT_CAFFEINE_DRINKS,
  CAFFEINE_REACTIONS,
  calcCortisolWindow,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import CaffeineTraceChart from '@domains/today/features/caffeine/CaffeineTraceChart.jsx'
import CaffeineWindowCard from '@domains/today/features/caffeine/CaffeineWindowCard.jsx'
import CaffeineBodyDoseCard from './CaffeineBodyDoseCard.jsx'
import CaffeineBlogCard from './CaffeineBlogCard.jsx'

const QUICK_IDS = ['espresso', 'double_espresso', 'brew', 'tea_black', 'pre_workout']

export function CaffeineTodayTab({
  selectedIso,
  setSelectedIso,
  today,
  S,
  dayLog,
  daySummary,
  taperStatus,
  isWindowOpen,
  cutoffStr,
  settings,
  dayDate,
  isFa,
  onSaveEntry,
  onToggleConfirmDay,
  onEditEntry,
  onDeleteEntry,
  onUpdateEntryReaction,
  onAddCustomPreset,
  onRemoveCustomPreset,
  onAddWater,
}) {
  const [showAddPreset, setShowAddPreset] = useState(false)
  const [presetName, setPresetName] = useState('')
  const [presetMg, setPresetMg] = useState('120')

  const quickDrinks = QUICK_IDS.map(id => DEFAULT_CAFFEINE_DRINKS.find(d => d.id === id)).filter(Boolean)
  const customPresets = Array.isArray(S?.caffeine?.customPresets) ? S.caffeine.customPresets : []
  const isToday = selectedIso === today

  const cortisol = useMemo(
    () => (isToday && dayLog.entries.length === 0 ? calcCortisolWindow(dayDate, settings, new Date()) : null),
    [isToday, dayLog.entries.length, dayDate, settings]
  )

  const quickLog = drink => {
    onSaveEntry({
      drinkId: drink.id,
      name: drink.name,
      kind: drink.kind || 'coffee',
      serving: drink.serving || (isFa ? 'یک وعده' : '1 serving'),
      mgPerServing: drink.mg,
      servings: 1,
      mg: drink.mg,
      at: new Date().toISOString(),
    })
  }

  const submitPreset = e => {
    e.preventDefault()
    const name = presetName.trim()
    const mg = Number(presetMg)
    if (!name || !Number.isFinite(mg) || mg <= 0) return
    onAddCustomPreset?.({ name, mg: Math.round(mg), kind: 'coffee' })
    setPresetName('')
    setPresetMg('120')
    setShowAddPreset(false)
  }

  return (
    <div>
      {/* 1. Date Switcher */}
      <div className="mb-4">
        <DateStrip
          selectedIso={selectedIso}
          onSelectIso={setSelectedIso}
          S={S}
          tone="coffee"
          icon="coffee"
          title={isFa ? 'تقویم مصرف کافئین' : 'Caffeine Calendar'}
        />
      </div>

      {/* Active 7-Day Taper Banner */}
      {taperStatus?.active && (
        <section className="mb-4 rounded-2xl border border-[#A77450]/30 bg-[#A77450]/10 px-3.5 py-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black text-[#8A5A38] dark:text-[#DFB494]">
              {isFa
                ? `پروتکل ریست تلرانس · روز ${toPersianDigits(taperStatus.dayNumber)} از ۷`
                : `Tolerance Reset · Day ${taperStatus.dayNumber} of 7`}
            </span>
            <span className="rounded-full bg-[#A77450] px-2 py-0.5 text-[10.5px] font-black text-white tabular-nums">
              {isFa ? `سقف امروز: ${toPersianDigits(taperStatus.effectiveGoal)}mg` : `Cap: ${taperStatus.effectiveGoal}mg`}
            </span>
          </div>
        </section>
      )}

      {/* Golden First Cup (Morning Cortisol Window) */}
      {cortisol && (
        <section className="mb-4 flex items-center justify-between gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/[0.08] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Icon name="sun" size={16} className="shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="min-w-0">
              <div className="text-xs font-black text-(--label)">
                {isFa
                  ? `زمان طلایی اولین فنجان: ${formatTime24(cortisol.windowStart, true)} تا ${formatTime24(cortisol.windowEnd, true)}`
                  : `Optimal 1st cup: ${formatTime24(cortisol.windowStart, false)}–${formatTime24(cortisol.windowEnd, false)}`}
              </div>
              <div className="mt-0.5 text-[10.5px] text-(--label-2)">
                {cortisol.phase === 'wait'
                  ? (isFa
                      ? `${toPersianDigits(cortisol.minutesUntilStart)} دقیقه صبر تا افت کورتیزول صبحگاهی (بدون کرش عصر)`
                      : `Wait ${cortisol.minutesUntilStart}m after waking to prevent afternoon crash`)
                  : cortisol.phase === 'optimal'
                    ? (isFa ? 'الان بهترین بازهٔ نوشیدن اولین فنجان است ✦' : 'Right now is your peak first-cup window ✦')
                    : (isFa ? 'پنجرهٔ کورتیزول صبحگاهی رد شده — الان برای جذب آماده است' : 'Morning cortisol window cleared')}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Post-Cutoff Sleep Protection Mode Banner */}
      {isWindowOpen === false && (
        <section className="mb-4 rounded-2xl border border-purple-500/25 bg-purple-500/[0.08] p-3.5">
          <div className="flex items-start gap-2.5">
            <CardIcon name="moon" tone="purple" size="sm" />
            <div className="min-w-0 flex-1">
              <h4 className="m-0 text-xs font-black text-purple-800 dark:text-purple-200">
                {isFa ? 'حالت محافظت از خواب فعال است' : 'Sleep Protection Mode Active'}
              </h4>
              <p className="m-0 mt-1 text-[11px] leading-relaxed text-(--label-2)">
                {isFa
                  ? `ساعت کات‌آف (${cutoffStr}) گذشته است. برای حفظ خواب عمیق، نوشیدنی بدون کافئین یا آب انتخاب کن:`
                  : `Cutoff (${cutoffStr}) has passed. Choose a caffeine-free alternative for deeper sleep:`}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const decaf = DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'decaf')
                    if (decaf) quickLog(decaf)
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-purple-500/25 bg-purple-600 px-3 text-[11px] font-black text-white hover:bg-purple-700"
                >
                  <Icon name="coffee" size={12} />
                  <span>{isFa ? 'دی‌کف (+۵mg)' : 'Decaf (+5mg)'}</span>
                </button>
                {onAddWater && (
                  <button
                    type="button"
                    onClick={() => onAddWater(250)}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-sky-500/25 bg-sky-500/12 px-3 text-[11px] font-black text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                  >
                    <Icon name="drop" size={12} />
                    <span>{isFa ? 'یک لیوان آب (+۲۵۰ml)' : 'Glass of Water (+250ml)'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Quick 1-Tap Drink Bar + Custom Personal Presets */}
      <section className="card coffee mb-4 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardIcon name="coffee" tone="coffee" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-(--label)">
                {isFa ? 'ثبت سریع نوشیدنی' : 'Quick Log Drink'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {isFa ? 'با یک لمس برای همین لحظه ثبت می‌شود' : 'One-tap log for right now'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddPreset(v => !v)}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#A77450]/25 bg-[#A77450]/10 px-2.5 text-[11px] font-bold text-[#8A5A38] hover:bg-[#A77450]/15 dark:text-[#DFB494]"
          >
            <Icon name={showAddPreset ? 'xmark' : 'plus'} size={12} />
            <span>{isFa ? 'دلخواه' : 'Custom'}</span>
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {quickDrinks.map(drink => {
            const isPre = drink.kind === 'pre_workout'
            const shortLabel =
              drink.id === 'espresso'
                ? (isFa ? 'اسپرسو' : 'Esp')
                : drink.id === 'double_espresso'
                  ? (isFa ? 'دبل' : 'Dbl')
                  : drink.id === 'brew'
                    ? (isFa ? 'دمی' : 'Brew')
                    : drink.id === 'tea_black'
                      ? (isFa ? 'چای' : 'Tea')
                      : (isFa ? 'پمپ' : 'Pre')
            return (
              <button
                key={drink.id}
                type="button"
                onClick={() => quickLog(drink)}
                className={`flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 transition-all active:scale-95 ${
                  isPre
                    ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 hover:bg-amber-500/15 dark:text-amber-300'
                    : 'border-black/5 bg-(--surface-2) text-(--label) hover:border-[#A77450]/40 dark:border-white/5'
                }`}
              >
                <Icon
                  name={isPre ? 'dumbbell' : drink.kind === 'tea' ? 'cup' : 'coffee'}
                  size={15}
                  className={isPre ? '' : 'text-[#A77450]'}
                />
                <span className="truncate text-[10.5px] font-extrabold">{shortLabel}</span>
                <span className="text-[9.5px] font-bold opacity-75 tabular-nums">
                  +{toPersianDigits(drink.mg)}
                </span>
              </button>
            )
          })}
        </div>

        {/* User's Saved Custom Presets */}
        {customPresets.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-black/5 pt-2.5 dark:border-white/10">
            {customPresets.map(p => (
              <div
                key={p.id}
                className="inline-flex items-center overflow-hidden rounded-xl border border-[#A77450]/25 bg-[#A77450]/10"
              >
                <button
                  type="button"
                  onClick={() => quickLog(p)}
                  className="flex cursor-pointer items-center gap-1 border-0 bg-transparent px-2.5 py-1.5 text-[11px] font-extrabold text-[#8A5A38] hover:bg-[#A77450]/10 dark:text-[#DFB494]"
                >
                  <span>{p.name}</span>
                  <span className="opacity-75 tabular-nums">+{toPersianDigits(p.mg)}</span>
                </button>
                {onRemoveCustomPreset && (
                  <button
                    type="button"
                    onClick={() => onRemoveCustomPreset(p.id)}
                    aria-label={isFa ? 'حذف نوشیدنی دلخواه' : 'Remove preset'}
                    className="flex h-full cursor-pointer items-center border-0 border-s border-[#A77450]/20 bg-transparent px-1.5 text-[#8A5A38]/70 hover:text-rose-600 dark:text-[#DFB494]/70"
                  >
                    <Icon name="xmark" size={11} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Inline Add Custom Preset Form */}
        {showAddPreset && (
          <form onSubmit={submitPreset} className="mt-2.5 flex items-center gap-1.5 border-t border-black/5 pt-2.5 dark:border-white/10">
            <input
              type="text"
              value={presetName}
              onChange={e => setPresetName(e.target.value)}
              placeholder={isFa ? 'نام (مثلاً پمپ من)' : 'Name (e.g. My Brew)'}
              required
              className="min-w-0 flex-1 rounded-xl border border-black/10 bg-(--surface-2) px-2.5 py-2 text-xs font-bold text-(--label) dark:border-white/10"
            />
            <input
              type="number"
              min={5}
              max={600}
              value={presetMg}
              onChange={e => setPresetMg(e.target.value)}
              placeholder="mg"
              required
              className="w-16 rounded-xl border border-black/10 bg-(--surface-2) px-2 py-2 text-center text-xs font-bold tabular-nums text-(--label) dark:border-white/10"
            />
            <button
              type="submit"
              className="min-h-9 cursor-pointer rounded-xl bg-[#A77450] px-3 text-xs font-black text-white hover:bg-[#8A5A38]"
            >
              {isFa ? 'ذخیره' : 'Save'}
            </button>
          </form>
        )}
      </section>

      {/* 3. Interactive Elimination Curve */}
      <CaffeineTraceChart
        entries={dayLog.entries}
        settings={settings}
        dayDate={dayDate}
        now={new Date()}
      />

      {/* 4. Decision Window: Can you still drink? */}
      <CaffeineWindowCard
        entries={dayLog.entries}
        settings={settings}
        dayDate={dayDate}
        now={new Date()}
        onLogDrink={quickLog}
      />

      {/* 5. Compact Weight-Based Dose Card */}
      <CaffeineBodyDoseCard
        S={S}
        daySummary={daySummary}
        isFa={isFa}
      />

      {/* 6. Timeline of Logged Drinks with Body Reaction Tags */}
      <section className="card coffee mb-4 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CardIcon name="bookmark" tone="coffee" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-(--label)">
                {isFa ? 'ثبت‌های این روز' : 'Today Intake Logs'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {dayLog.entries.length > 0
                  ? (isFa
                      ? `${toPersianDigits(dayLog.entries.length)} نوبت · تگ واکنش بدنت را بزن`
                      : `${dayLog.entries.length} entries · Tap your body reaction`)
                  : (isFa ? 'فهرست نوشیدنی‌های کافئین‌دار' : 'Your caffeine timeline')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleConfirmDay}
            className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold transition-colors ${
              dayLog.confirmed
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-black/5 bg-(--surface-2) text-(--label-2) hover:text-(--label) dark:border-white/5'
            }`}
          >
            <Icon name={dayLog.confirmed ? 'check' : 'plus'} size={12} />
            <span>
              {dayLog.confirmed
                ? (isFa ? 'روز تأیید شد' : 'Confirmed')
                : (isFa ? 'تأیید روز' : 'Confirm Day')}
            </span>
          </button>
        </div>

        {dayLog.entries.length === 0 ? (
          <div className="rounded-2xl bg-(--surface-2) px-4 py-6 text-center text-xs text-(--label-2)">
            <Icon name="coffee" size={26} className="mx-auto mb-2 text-[#A77450]/50" />
            <p className="m-0 font-bold">
              {dayLog.confirmed
                ? (isFa ? 'روز بدون کافئین تأیید شده است ✦' : 'Confirmed zero-caffeine day ✦')
                : (isFa ? 'هنوز فنجانی برای این روز ثبت نشده است.' : 'No drinks logged yet.')}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {dayLog.entries.map(entry => {
              const entryTime = new Date(entry.at)
              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-black/5 bg-(--surface-2) px-3 py-2.5 dark:border-white/5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#A77450]/12 text-[#A77450]">
                        <Icon
                          name={entry.kind === 'pre_workout' ? 'dumbbell' : entry.kind === 'tea' ? 'cup' : 'coffee'}
                          size={15}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-(--label)">
                          {entry.name}
                        </div>
                        <div className="mt-0.5 truncate text-[10.5px] text-(--label-2)">
                          {formatTime24(entryTime, isFa)} · {toPersianDigits(entry.servings || 1)}{' '}
                          {isFa ? 'وعده' : 'srv'}
                          {entry.note ? ` · ${entry.note}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="text-xs font-black tabular-nums text-[#A77450]">
                        {toPersianDigits(entry.mg)} mg
                      </span>
                      <button
                        type="button"
                        onClick={() => onEditEntry(entry)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-black/5 text-(--label-2) hover:text-(--label) dark:bg-white/10"
                        aria-label={isFa ? 'ویرایش' : 'Edit'}
                      >
                        <Icon name="slider" size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                        aria-label={isFa ? 'حذف' : 'Delete'}
                      >
                        <Icon name="trash" size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Lightweight Body Reaction Pills */}
                  {onUpdateEntryReaction && (
                    <div className="mt-2 flex flex-wrap gap-1 border-t border-black/5 pt-2 dark:border-white/5">
                      {CAFFEINE_REACTIONS.map(r => {
                        const active = entry.reaction === r.id
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => onUpdateEntryReaction(entry.id, active ? null : r.id)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition-colors ${
                              active
                                ? 'border-[#A77450] bg-[#A77450] text-white'
                                : 'border-black/5 bg-(--surface) text-(--label-2) hover:text-(--label) dark:border-white/10'
                            }`}
                          >
                            <Icon name={r.icon} size={10} />
                            <span>{isFa ? r.labelFa : r.labelEn}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 7. Pre-Workout Ergogenic Booster */}
      <section className="card coffee mb-4 p-4">
        <div className="mb-2.5 flex items-center gap-2.5">
          <CardIcon name="dumbbell" tone="coffee" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'بهینه‌ساز پمپ قبل تمرین' : 'Pre-Workout Ergogenic Timing'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'اوج غلظت پلاسمایی ۴۵ تا ۶۰ دقیقه پس از مصرف' : 'Peak plasma concentration 45–60 min post-intake'}
            </p>
          </div>
        </div>
        <p className="m-0 mb-3 text-xs leading-relaxed text-(--label-2)">
          {isFa
            ? `برای جلسات سنگین، مصرف ${toPersianDigits(settings.preWorkoutTarget || 200)} میلی‌گرم کافئین حدود ۴۵ دقیقه پیش از شروع تمرین بیشترین بازدهی عصبی-عضلانی را می‌دهد.`
            : `Taking ${settings.preWorkoutTarget || 200}mg roughly 45 min before training maximizes neuromuscular drive.`}
        </p>
        <button
          type="button"
          onClick={() => {
            const dose = settings.preWorkoutTarget || 200
            onSaveEntry({
              drinkId: 'pre_workout',
              name: 'پمپ قبل تمرین (Pre-Workout)',
              kind: 'pre_workout',
              serving: 'یک اسکوپ',
              mgPerServing: dose,
              servings: 1,
              mg: dose,
              at: new Date().toISOString(),
              note: 'قبل از شروع تمرین',
            })
          }}
          className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#A77450]/35 bg-[#A77450]/12 px-3 text-xs font-extrabold text-[#8A5A38] transition-colors hover:bg-[#A77450]/20 dark:text-[#DFB494]"
        >
          <Icon name="plus" size={14} />
          <span>
            {isFa
              ? `ثبت پمپ تمرین (+${toPersianDigits(settings.preWorkoutTarget || 200)} mg)`
              : `Log Pre-Workout (+${settings.preWorkoutTarget || 200}mg)`}
          </span>
        </button>
      </section>

      {/* 8. Educational Blog Carousel */}
      <CaffeineBlogCard />
    </div>
  )
}
