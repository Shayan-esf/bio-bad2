import { t } from '@shared/lib/i18n/i18n.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  SOLAR_AREA_OPTIONS,
  SOLAR_SKIN_MAX,
  SOLAR_SKIN_MIN,
  SOLAR_SKIN_TONES,
  solarSkinToneOf,
} from '../lib/solar-model.js'

const n = value => toPersianDigits(value)

export default function SolarTrendsTab({
  isFa,
  statsTiles,
  skin,
  photoLogs,
  onOpenPhotoLog,
  visits,
  stats,
  onConfirmRemove,
}) {
  return (
    <>
      <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-1.5">
        <div className="grid grid-cols-3 gap-1.5">
          {statsTiles.map(tile => (
            <div
              key={tile.key}
              className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-2 text-center"
            >
              <Icon name={tile.icon} size={14} className="mx-auto text-[var(--label-3)]" />
              <div className="mt-1 text-[14px] font-black text-[var(--label)]">{tile.value}</div>
              <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{tile.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
            >
              <Icon name="sparkles" size={16} />
            </span>
            <div>
              <div className="text-[13px] font-black text-[var(--label)]">
                {t("Skin tone improvement")}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
                {skin.hasData
                  ? isFa
                    ? `${n(skin.sessions)} ثبت وضعیت پوست`
                    : `${skin.sessions} skin check-ins`
                  : isFa
                    ? 'مقایسه اولین و آخرین ثبت'
                    : 'First vs latest check-in'}
              </div>
            </div>
          </div>
          {skin.hasData && skin.sessions > 1 && (
            <span
              className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black"
              style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}
            >
              {skin.delta > 0 ? `+${n(skin.delta)}` : n(skin.delta)} {t("steps")}
            </span>
          )}
        </div>

        {skin.hasData ? (
          <>
            <div className="mt-3 flex items-center gap-1">
              {SOLAR_SKIN_TONES.map(tone => (
                <div
                  key={tone.value}
                  className="h-2 flex-1 rounded-full transition-opacity"
                  style={{ background: tone.color, opacity: tone.value <= skin.latest.value ? 1 : 0.22 }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--label-3)]">
              <span className="truncate">
                {skin.first.tone?.[isFa ? 'labelFa' : 'labelEn']} · {fmtDate(skin.first.d, true)}
              </span>
              <span className="truncate font-black" style={{ color: '#B45309' }}>
                {skin.latest.tone?.[isFa ? 'labelFa' : 'labelEn']} · {fmtDate(skin.latest.d, true)}
              </span>
            </div>
            <p className="m-0 mt-2 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
              {skin.sessions === 1
                ? isFa
                  ? 'یک ثبت داری؛ بعد از جلسه بعدی مقایسه بهبود ساخته می‌شود.'
                  : 'One check-in so far; the next one starts the comparison.'
                : skin.delta > 0
                  ? isFa
                    ? 'رنگ پوستت نسبت به اولین ثبت رو به بهبود است؛ جلسات و لوسیون فعلی را حفظ کن.'
                    : 'Your skin has improved since the first check-in — keep the current sessions and lotion.'
                  : skin.delta === 0
                    ? isFa
                      ? 'رنگ پوست ثابت مانده؛ بعد از جلسه بعدی دوباره ثبت کن تا روند مشخص شود.'
                      : 'Skin is unchanged; log again after the next session to see the trend.'
                    : isFa
                      ? 'رنگ پوستت افت کرده؛ بین جلسات مرطوب‌کننده و استراحت را بیشتر کن.'
                      : 'Your skin has slipped back — add moisturiser and rest between sessions.'}
            </p>
          </>
        ) : (
          <p className="m-0 mt-3 text-[11px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'هنوز وضعیت رنگ پوست ثبت نشده. بعد از هر جلسه یکی از گزینه‌های کدر تا درخشان را انتخاب کن تا روند بهبود ساخته شود.'
              : 'No skin check-in yet. After each session pick a rating from dull to glowing to build the improvement trend.'}
          </p>
        )}
      </section>

      <div className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
            >
              <Icon name="camera" size={16} />
            </span>
            <div>
              <div className="text-[12px] font-black text-[var(--label)]">
                {t("Shade Photo Journal")}
              </div>
              <div className="text-[10px] font-medium text-[var(--label-3)]">
                {isFa
                  ? `${n(photoLogs.length)} تصویر ثبت‌شده · مقایسه Before/After`
                  : `${photoLogs.length} photos logged · Before/After compare`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPhotoLog}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-[10.5px] font-black text-[#B45309] transition-colors active:scale-95"
          >
            <Icon name="camera" size={12} />
            <span>{t("View Photos")}</span>
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[13px] font-black text-[var(--label)]">
            {t("Session history")}
          </div>
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
            {isFa ? `${n(stats.totalVisits)} جلسه` : `${stats.totalVisits} total`}
          </span>
        </div>

        {visits.length === 0 ? (
          <p className="m-0 mt-3 text-[11.5px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'هنوز جلسه‌ای ثبت نکرده‌ای. اولین جلسه‌ات را از تب امروز اضافه کن تا آمار رفت‌وآمد ساخته شود.'
              : 'No sessions yet. Log your first one from Today to start building attendance stats.'}
          </p>
        ) : (
          <div className="mt-2 flex flex-col">
            {visits.slice(0, 10).map((visit, index) => (
              <div
                key={visit.id || `${visit.d}-${index}`}
                className="flex items-center justify-between gap-2 border-b border-[var(--sep)] py-2 last:border-b-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                    style={{ background: 'rgba(245,158,11,0.14)', color: '#B45309' }}
                  >
                    <Icon name="sun" size={13} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-black text-[var(--label)]">
                      {fmtDate(visit.d, true)}
                    </div>
                    <div className="truncate text-[10px] font-medium text-[var(--label-3)]">
                      {visit.areas?.length
                        ? visit.areas
                            .map(id => SOLAR_AREA_OPTIONS.find(area => area.id === id)?.[isFa ? 'labelFa' : 'labelEn'] || id)
                            .join(' · ')
                        : isFa
                          ? 'بدون ناحیه ثبت‌شده'
                          : 'No areas recorded'}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <div className="text-end">
                    <div className="text-[11.5px] font-black text-[var(--label)]">
                      {n(visit.minutes)} {t("min")}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--label-3)]">
                      UV {n(visit.uv)} · SPF {n(visit.spf)}
                      {visit.skin >= SOLAR_SKIN_MIN && visit.skin <= SOLAR_SKIN_MAX
                        ? ` · ${solarSkinToneOf(visit.skin)?.[isFa ? 'labelFa' : 'labelEn']}`
                        : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onConfirmRemove(visit)}
                    aria-label={t("Delete this session")}
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
