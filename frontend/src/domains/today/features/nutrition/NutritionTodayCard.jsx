import { useNavigate } from 'react-router-dom'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { CardHeader } from '@shared/ui'
import { useNutritionTodayModel } from './useNutritionTodayModel.js'
import NutritionGoalTile from './NutritionGoalTile.jsx'
import NutritionMedicationRow from './NutritionMedicationRow.jsx'
import NutritionVitaminsTile from './NutritionVitaminsTile.jsx'
import NutritionSupplementsTile from './NutritionSupplementsTile.jsx'

export default function NutritionTodayCard({ S, todayISO: iso, hideSupplements = false }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const {
    targetProtein,
    targetCreatine,
    activeVitamins,
    showVitamins,
    showSupplementsTile,
    proteinConsumed,
    creatineConsumed,
    vitaminsTakenCount,
    supplementRoster,
    vitaminRoster,
    totalSupplements,
    effectiveTakenSupplements,
    leftSupplements,
    supplementsPct,
    oddExtra,
    hasNutritionGoal,
  } = useNutritionTodayModel({ S, iso, hideSupplements })

  const creatineRemaining = Math.max(0, targetCreatine - creatineConsumed)
  const proteinRemaining = Math.max(0, targetProtein - proteinConsumed)
  const remainingVitamins = Math.max(0, activeVitamins.length - vitaminsTakenCount)
  const nutritionSubtitle = isFa
    ? creatineRemaining > 0
      ? 'ثبت کراتین امروز باقی مانده'
      : showVitamins && remainingVitamins > 0
        ? 'ویتامین‌های امروز را بررسی کن'
        : showSupplementsTile && leftSupplements > 0
          ? 'مکمل‌های امروز را ثبت کن'
          : proteinRemaining > 0
            ? 'با ثبت وعده‌ها به هدف روزانه نزدیک شو'
            : 'همه هدف‌های تغذیه امروز تکمیل شده'
    : creatineRemaining > 0
      ? 'Creatine is still to be logged today'
      : showVitamins && remainingVitamins > 0
        ? 'Check today’s vitamins'
        : showSupplementsTile && leftSupplements > 0
          ? 'Log today’s supplements'
          : proteinRemaining > 0
            ? 'Keep logging meals toward today’s goal'
            : 'All nutrition goals are complete today'

  if (!hasNutritionGoal) {
    return (
      <section className="mb-2">
        <div
          className="card blue"
          data-tone="blue"
          onClick={() => nav('/nutrition?tab=settings')}
          style={{
            padding: '16px',
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform 0.15s ease',
          }}
          onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        >
          {/* Subtle ambient glow — `card-decor` keeps it out of flow (see `.card>*` in index.css) */}
          <div className="card-decor -top-8 -end-8 w-28 h-28 bg-blue-500/10 dark:bg-blue-400/10 rounded-full blur-xl" />

          <div className="relative z-10 flex flex-col gap-3">
            {/* Top Header Row */}
            <CardHeader
              title={isFa ? 'تغذیه و داروی روز' : 'Daily Nutrition & Meds'}
              subtitle={t("Set protein & supplement goals")}
              icon="pill"
              tone="blue"
              className="!mb-0"
            />

            {/* Prompt Description */}
            <p className="text-xs sm:text-[12.5px] text-[var(--label-2)] leading-relaxed m-0">
              {isFa
                ? 'برای محاسبه هوشمند میزان پروتئین مورد نیاز بر اساس وزن، تنظیم کراتین و مدیریت مصرف مکمل‌های ورزشی، هدفت را شخصی‌سازی کن.'
                : 'Set your daily targets to get smart protein recommendations, creatine tracking, and supplement reminders.'}
            </p>

            {/* Actions Bar / CTA */}
            <div className="pt-1">

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  nav('/nutrition?tab=settings')
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-[16px] font-bold text-white bg-black hover:bg-neutral-800 active:scale-95 transition-all border-0 cursor-pointer"
              >
                <span>{t("Set Nutrition Goal")}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="mb-2">
      <div className="card blue overflow-hidden !p-4" data-tone="blue">
        <CardHeader
          title={isFa ? 'تغذیه و داروی روز' : 'Daily Nutrition & Meds'}
          subtitle={nutritionSubtitle}
          icon="pill"
          tone="blue"
          openLabel={t("More details")}
          onOpen={() => nav('/nutrition')}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <NutritionGoalTile
            isFa={isFa}
            label={t("Protein")}
            amount={proteinConsumed}
            target={targetProtein}
            tone="text-blue-600 dark:text-blue-400"
          >
            <img
              src="/img/plan-3d/protein-shaker.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="size-[76%] object-contain drop-shadow-[0_3px_6px_rgba(37,99,235,0.22)]"
            />
          </NutritionGoalTile>
          <NutritionGoalTile
            isFa={isFa}
            label={t("Creatine")}
            amount={creatineConsumed}
            target={targetCreatine}
            tone="text-teal-600 dark:text-teal-400"
          >
            <img
              src="/img/plan-3d/creatine-tub.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="size-[74%] object-contain drop-shadow-[0_3px_6px_rgba(13,148,136,0.22)]"
            />
          </NutritionGoalTile>
        </div>

        <NutritionMedicationRow isFa={isFa} iso={iso} />

        {(showVitamins || showSupplementsTile) && (
          <div className={`mt-2 grid gap-2 ${oddExtra ? 'grid-cols-2 sm:grid-cols-1' : 'grid-cols-2'}`}>
            {showVitamins && (
              <NutritionVitaminsTile
                isFa={isFa}
                oddExtra={oddExtra}
                vitaminsTakenCount={vitaminsTakenCount}
                activeVitamins={activeVitamins}
                vitaminRoster={vitaminRoster}
              />
            )}

            {showSupplementsTile && (
              <NutritionSupplementsTile
                isFa={isFa}
                oddExtra={oddExtra}
                effectiveTakenSupplements={effectiveTakenSupplements}
                totalSupplements={totalSupplements}
                leftSupplements={leftSupplements}
                supplementsPct={supplementsPct}
                supplementRoster={supplementRoster}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}
