import { Link } from 'react-router-dom'
import { t } from '@shared/lib/i18n/i18n.js'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'

export function WorkoutBurnSourceCard({
  local,
  setPreview,
  mode,
  refresh,
  loading,
  source,
  sourceName,
  day,
  fmtInt,
  sourceNote,
  analytics,
  num,
  tr,
}) {
  return (
    <section className="ed-panel text-start">
      <header>
        <h2>{t("Active energy source")}</h2>
        <div className="flex items-center gap-2">
          {local && (
            <button
              type="button"
              onClick={() => setPreview(p => (p === 'live' ? 'sample' : p === 'sample' ? 'empty' : 'live'))}
            >
              {mode === 'sample' ? t("Sample") : mode === 'empty' ? t("Empty") : t("Live")}
            </button>
          )}
          {mode === 'live' && (
            <button type="button" onClick={refresh} disabled={loading}>
              {t("Refresh")}
            </button>
          )}
        </div>
      </header>
      {[
        [
          'sensor',
          ['device', 'synced'].includes(source) ? sourceName : t("Tracker"),
          day.sensor,
        ],
        ['app', t("BioPad logs"), day.workouts],
        [
          'steps',
          t("Step estimate") + (day.steps != null ? ' · ' + fmtInt(day.steps) : ''),
          day.stepBurn,
        ],
      ].map(([key, name, value]) => {
        const used =
          !loading && (key === source || (key === 'sensor' && ['device', 'synced'].includes(source)))
        return (
          <div key={key} className="ed-source" data-used={used}>
            <span>{name}</span>
            {used && <small>{t("Used")}</small>}
            <b>{loading ? '…' : fmtInt(value)}</b>
          </div>
        )
      })}
      <p>{sourceNote}</p>
      <p className="text-[11px]">
        {tr(
          `مبنای محاسبه METs: وزن ${num(analytics.profileMeta.weightKg)} کیلوگرم (${analytics.profileMeta.weightBasis === 'user' ? 'پروفایل شما' : 'پیش‌فرض ۷۰ کیلوگرم'}) · ${analytics.profileMeta.formula === 'corrected_met' ? 'MET اصلاح‌شده بر اساس BMR' : 'کامپندیوم ۲۰۲۴ فعالیت‌های بدنی'}.`,
          `METs basis: ${analytics.profileMeta.weightKg} kg (${analytics.profileMeta.weightBasis === 'user' ? 'your profile' : 'default 70 kg'}) · ${analytics.profileMeta.formula === 'corrected_met' ? 'RMR-corrected MET' : '2024 Adult Compendium'}.`,
        )}
      </p>
      <Link className="ed-link" to="/calories">
        {t("Open food diary")}
      </Link>
    </section>
  )
}

export function WorkoutBurnInfoDialog({ isOpen, onClose, isFa, tr }) {
  return (
    <PageInfoDialog
      isOpen={isOpen}
      onClose={onClose}
      isFa={isFa}
      icon="flame"
      tone="peach"
      category={t("Energy & Metabolism")}
      title={t("How METs Burn Is Calculated")}
      bannerTitle={t("Gross vs. Net Active Calories")}
      bannerText={tr(
        'کالری کل تمام انرژی مصرف‌شده در طول جلسه (شامل متابولیسم پایه) را نشان می‌دهد، اما کالری خالص فعال فقط انرژی اضافه‌ای است که به‌خاطر خود تمرین سوزانده‌اید.',
        'Gross calories include your resting metabolic rate during the session, while net active calories isolate the extra energy spent by training.',
      )}
      pillars={isFa ? [
        {
          tone: 'amber',
          icon: 'bolt',
          tag: 'شدت MET',
          title: '۱. معادل متابولیک (METs)',
          desc: 'هر حرکت بر اساس کامپندیوم ۲۰۲۴ فعالیت‌های بدنی و شدت RPE/ست‌ها امتیاز MET می‌گیرد. حرکات مرکب سنگین و هوازی MET بالاتری نسبت به حرکات تک‌مفصلی و استراحت بین ست دارند.',
          chips: ['کامپندیوم ۲۰۲۴', 'تنظیم با RPE'],
        },
        {
          tone: 'peach',
          icon: 'gauge',
          tag: 'تراکم',
          title: '۲. نسبت کار فعال به استراحت',
          desc: 'زمان زیر تنش و انجام ست‌ها از زمان استراحت بین ست‌ها تفکیک می‌شود تا تخمین کالری واقعی‌تر و بدون اغراق باشد.',
          chips: ['تفکیک استراحت', 'تخمین صادقانه'],
        },
      ] : [
        {
          tone: 'amber',
          icon: 'bolt',
          tag: 'METs',
          title: '1. Metabolic Equivalents (METs)',
          desc: 'Each exercise is classified using the 2024 Adult Compendium of Physical Activities and adjusted by set RPE. Heavy compounds and cardio score higher than isolation and rest.',
          chips: ['2024 Compendium', 'RPE-adjusted'],
        },
        {
          tone: 'peach',
          icon: 'gauge',
          tag: 'Density',
          title: '2. Active Work vs. Recovery',
          desc: 'Active set time is separated from between-set recovery (1.8 MET) so calorie estimates stay realistic instead of overcounting rest.',
          chips: ['Rest separation', 'Honest estimates'],
        },
      ]}
    />
  )
}
