import { useNavigate } from 'react-router-dom'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ReadinessPillarsCard({ pillars, onOpenCheckIn }) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()

  const sleep = pillars.sleep
  const stressMood = pillars.stressMood
  const strain = pillars.strain
  const biometrics = pillars.biometrics

  return (
    <section className="space-y-3 mb-4 text-start">
      <div className="flex items-center justify-between px-1">
        <h3 className="m-0 text-[14px] font-black text-[var(--label)]">
          {biometrics?.recorded
            ? t('Four Recovery & Biometric Pillars')
            : t('Recovery Dependency Pillars')}
        </h3>
        <span className="text-[11.5px] font-bold text-[var(--label-2)]">
          {t('Weighted Physiology')}
        </span>
      </div>

      {/* Pillar 1: Sleep */}
      <div className="card rounded-3xl p-4.5 bg-gradient-to-br from-sky-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-sky-500/20 dark:border-sky-400/20 shadow-xs mb-0">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-[#0284C7] flex items-center justify-center flex-none">
              <Icon name="moon" style={{ fontSize: 16 }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-black text-[var(--label)]">
                  {isFa ? (sleep.titleFa || sleep.title) : (sleep.title || sleep.titleFa)}
                </span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-md bg-sky-500/15 text-[#0284C7]">
                  {t('{0}% impact', fmtNum(Math.round(sleep.weight * 100)))}
                </span>
              </div>
              <span className="text-[11px] text-[var(--label-2)] block mt-0.5">
                {isFa ? (sleep.statusFa || sleep.status) : (sleep.status || sleep.statusFa)}
              </span>
            </div>
          </div>

          <div className="text-end">
            <span className="text-[16px] font-black" style={{ color: sleep.tone }}>
              {fmtNum(sleep.score)}%
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden my-2.5">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${sleep.score}%`, backgroundColor: sleep.tone }}
          />
        </div>

        <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0">
          {isFa ? (sleep.detailsFa || sleep.details) : (sleep.details || sleep.detailsFa)}
        </p>

        <div className="mt-3 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between">
          <span className="text-[11px] text-[var(--label-3)]">
            {t('Circadian sleep synced')}
          </span>
          <button
            type="button"
            onClick={() => nav('/sleep')}
            className="text-[11.5px] font-extrabold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{t('Sleep Tracker')}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
          </button>
        </div>
      </div>

      {/* Pillar 2: Stress, Mood & Mental Recovery (30%) */}
      <div className="card rounded-3xl p-4.5 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-emerald-500/20 dark:border-emerald-400/20 shadow-xs mb-0">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-none">
              <Icon name="sparkles" style={{ fontSize: 16 }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-black text-[var(--label)]">
                  {isFa ? (stressMood.titleFa || stressMood.title) : (stressMood.title || stressMood.titleFa)}
                </span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  {t('{0}% impact', fmtNum(Math.round(stressMood.weight * 100)))}
                </span>
              </div>
              <span className="text-[11px] text-[var(--label-2)] block mt-0.5">
                {isFa ? (stressMood.statusFa || stressMood.status) : (stressMood.status || stressMood.statusFa)}
              </span>
            </div>
          </div>

          <div className="text-end">
            <span className="text-[16px] font-black" style={{ color: stressMood.tone }}>
              {fmtNum(stressMood.score)}%
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden my-2.5">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${stressMood.score}%`, backgroundColor: stressMood.tone }}
          />
        </div>

        <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0">
          {isFa ? (stressMood.detailsFa || stressMood.details) : (stressMood.details || stressMood.detailsFa)}
        </p>

        {onOpenCheckIn && (
          <div className="mt-3 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between">
            <span className="text-[11px] text-[var(--label-3)]">
              {t('Self-reported subjective biofeedback')}
            </span>
            <button
              type="button"
              onClick={onOpenCheckIn}
              className="text-[11.5px] font-extrabold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Icon name="editNote" style={{ fontSize: 13 }} />
              <span>{t('Edit Biofeedback')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Pillar 3: Activity Strain & Muscular Fatigue (30%) */}
      <div className="card rounded-3xl p-4.5 bg-gradient-to-br from-amber-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs mb-0">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-none">
              <Icon name="dumbbell" style={{ fontSize: 16 }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-black text-[var(--label)]">
                  {isFa ? (strain.titleFa || strain.title) : (strain.title || strain.titleFa)}
                </span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  {t('{0}% impact', fmtNum(Math.round(strain.weight * 100)))}
                </span>
              </div>
              <span className="text-[11px] text-[var(--label-2)] block mt-0.5">
                {isFa ? (strain.statusFa || strain.status) : (strain.status || strain.statusFa)}
              </span>
            </div>
          </div>

          <div className="text-end">
            <span className="text-[16px] font-black" style={{ color: strain.tone }}>
              {fmtNum(strain.score)}%
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden my-2.5">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${strain.score}%`, backgroundColor: strain.tone }}
          />
        </div>

        <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0">
          {isFa ? (strain.detailsFa || strain.details) : (strain.details || strain.detailsFa)}
        </p>

        <div className="mt-3 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between text-[11px] text-[var(--label-3)]">
          <span>{t('Based on past 48h tonnage')}</span>
          <span className="font-bold text-[var(--label-2)]">
            {strain.consecutiveDays > 0 ? t('{0} consecutive days', fmtNum(strain.consecutiveDays)) : t('No cumulative fatigue')}
          </span>
        </div>
      </div>

      {/* Pillar 4: Biometrics & HRV (25% when connected) */}
      {biometrics?.recorded && (
        <div className="card rounded-3xl p-4.5 bg-gradient-to-br from-violet-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-violet-500/20 dark:border-violet-400/20 shadow-xs mb-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center flex-none">
                <Icon name="bolt" style={{ fontSize: 16 }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-black text-[var(--label)]">
                    {isFa ? (biometrics.titleFa || biometrics.title) : (biometrics.title || biometrics.titleFa)}
                  </span>
                  <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-400">
                    {t('{0}% impact', fmtNum(Math.round(biometrics.weight * 100)))}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--label-2)] block mt-0.5">
                  {isFa ? (biometrics.statusFa || biometrics.status) : (biometrics.status || biometrics.statusFa)}
                </span>
              </div>
            </div>

            <div className="text-end">
              <span className="text-[16px] font-black" style={{ color: biometrics.tone }}>
                {fmtNum(biometrics.score)}%
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-2 rounded-full bg-black/5 dark:bg-white/5 overflow-hidden my-2.5">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${biometrics.score}%`, backgroundColor: biometrics.tone }}
            />
          </div>

          <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0">
            {isFa ? (biometrics.detailsFa || biometrics.details) : (biometrics.details || biometrics.detailsFa)}
          </p>

          <div className="mt-3 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between text-[11px] text-[var(--label-3)]">
            <span className="flex items-center gap-1">
              <Icon name="heart" style={{ fontSize: 12, color: '#EF4444' }} />
              <span>{t('Synced via Health Connect')}</span>
            </span>
            <span className="font-bold text-violet-600 dark:text-violet-400">
              {biometrics.hrv ? t('HRV: {0} ms', fmtNum(biometrics.hrv)) : ''}
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
