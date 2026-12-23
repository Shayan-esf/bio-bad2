import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

const HYDRATION_ART = new Set(['glass', 'bottle_sm', 'shaker', 'bottle_lg', 'electrolyte_drink', 'tea'])

const TYPE_META = {
  glass: { icon: 'cup', fa: 'لیوان آب', en: 'Glass' },
  bottle: { icon: 'drop', artId: 'bottle_lg', fa: 'بطری آب', en: 'Bottle' },
  bottle_sm: { icon: 'drop', artId: 'bottle_sm', fa: 'بطری کوچک', en: 'Small Bottle' },
  bottle_lg: { icon: 'bolt', artId: 'bottle_lg', fa: 'بطری بزرگ', en: 'Large Bottle' },
  shaker: { icon: 'dumbbell', artId: 'shaker', fa: 'شیکر ورزشی', en: 'Shaker' },
  intra_workout: { icon: 'dumbbell', fa: 'آب حین تمرین', en: 'Intra-Workout' },
  electrolyte_drink: { icon: 'bolt', artId: 'electrolyte_drink', fa: 'نوشیدنی الکترولیت', en: 'Electrolyte Drink' },
  tea: { icon: 'cup', artId: 'tea', fa: 'چای / دمنوش', en: 'Tea / Herbal' },
  milk_doogh: { icon: 'sparkles', fa: 'شیر / دوغ', en: 'Milk / Doogh' },
  juice: { icon: 'apple', fa: 'آبمیوه طبیعی', en: 'Natural Juice' },
  coffee_bev: { icon: 'coffee', fa: 'قهوه (معادل آب)', en: 'Coffee (Effective)' },
  custom: { icon: 'drop', artId: 'glass', fa: 'مقدار دلخواه', en: 'Custom' },
}

function EntryArtThumb({ type, meta, size = 32 }) {
  const artId = HYDRATION_ART.has(type) ? type : meta?.artId
  if (artId && HYDRATION_ART.has(artId)) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}img/hydration-icons/${artId}.webp`}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="block object-contain"
        loading="lazy"
      />
    )
  }
  return <IllustratedIcon name={meta?.icon || 'drop'} size={Math.max(20, size - 6)} className="block" />
}

function formatLogTime(ts, isFa) {
  if (!ts) return ''
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const raw = `${hh}:${mm}`
  return isFa ? toPersianDigits(raw) : raw
}

export function HydrationTimelineCard({ logs = [], isFa, onRemoveEntry }) {
  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <CardHeader
        title={isFa ? 'ثبت‌های امروز' : 'Today Intake Log'}
        icon="clock"
        tone="blue"
        size="sm"
        className="!mb-3"
      />

      {logs.length === 0 ? (
        <div className="rounded-2xl bg-(--surface-2) px-4 py-6 text-center text-xs text-(--label-2)">
          <span className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-white/90 shadow-xs dark:bg-white/10">
            <EntryArtThumb type="glass" meta={TYPE_META.glass} size={34} />
          </span>
          <p className="m-0 font-bold">
            {t("No water entries logged for this day yet.")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {logs.map(entry => {
            const meta = TYPE_META[entry.type] || TYPE_META.custom
            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-(--surface-2) px-3 py-2.5 dark:border-white/5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-0.5 shadow-xs dark:bg-white/10">
                    <EntryArtThumb type={entry.type} meta={meta} size={34} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-black leading-snug text-(--label)">
                      {isFa ? meta.fa : meta.en}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-(--label-2) tabular-nums">
                      {formatLogTime(entry.t, isFa)}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <bdi dir="ltr" className="text-[14px] font-black tabular-nums text-sky-700 dark:text-sky-300">
                    +{isFa ? toPersianDigits(entry.amount) : entry.amount} ml
                  </bdi>
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
                    aria-label={t("Remove entry")}
                    title={t("Remove")}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
