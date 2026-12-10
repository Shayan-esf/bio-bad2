import { useNavigate } from 'react-router-dom'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import { useNutritionTodayModel } from './useNutritionTodayModel.js'
import NutritionProteinTile from './NutritionProteinTile.jsx'
import NutritionCreatineTile from './NutritionCreatineTile.jsx'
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
    proteinPct,
    creatinePct,
    colsClass,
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
              title={isFa ? 'تغذیه و پروتئین' : t('Daily Nutrition')}
              subtitle={isFa ? 'تنظیم هدف پروتئین و مکمل' : 'Set protein & supplement goals'}
              icon="pill"
              tone="blue"
              badge={
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {isFa ? 'هدف مشخص نشده' : 'No target'}
                </span>
              }
              openLabel={t('Configure targets')}
              onOpen={() => nav('/nutrition?tab=settings')}
              className="!mb-0"
            />

            {/* Prompt Description */}
            <p className="text-xs sm:text-[12.5px] text-[var(--label-2)] leading-relaxed m-0">
              {isFa
                ? 'برای محاسبه هوشمند میزان پروتئین مورد نیاز بر اساس وزن، تنظیم کراتین و مدیریت مصرف مکمل‌های ورزشی، هدفت را شخصی‌سازی کن.'
                : 'Set your daily targets to get smart protein recommendations, creatine tracking, and supplement reminders.'}
            </p>

            {/* Actions Bar / CTA */}
            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06]">
              <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                <Icon name="bolt" style={{ fontSize: 12 }} />
                <span>{isFa ? 'محاسبه خودکار بر اساس وزن و فعالیت' : 'Auto calculation based on weight'}</span>
              </div>

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  nav('/nutrition?tab=settings')
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-xs shadow-blue-500/25 border-0 cursor-pointer whitespace-nowrap w-full sm:w-auto"
              >
                <Icon name="sparkles" style={{ fontSize: 13 }} />
                <span>{isFa ? 'تنظیم هدف پروتئین و مکمل' : 'Set Nutrition Goal'}</span>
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
          title={isFa ? 'تغذیه و پروتئین' : t('Daily Nutrition')}
          subtitle={nutritionSubtitle}
          icon="pill"
          tone="blue"
          openLabel={isFa ? 'جزئیات بیشتر' : 'More details'}
          onOpen={() => nav('/nutrition')}
        />

        <div className={`grid ${colsClass} gap-2.5`}>
          {/* 1. Protein Tile */}
          <NutritionProteinTile
            isFa={isFa}
            proteinPct={proteinPct}
            proteinConsumed={proteinConsumed}
            targetProtein={targetProtein}
          />

          {/* 2. Creatine Tile */}
          <NutritionCreatineTile
            isFa={isFa}
            creatinePct={creatinePct}
            creatineConsumed={creatineConsumed}
            targetCreatine={targetCreatine}
          />

          {/* 3. Optional Vitamins Tile (Enabled via Settings) */}
          {showVitamins && (
            <NutritionVitaminsTile
              isFa={isFa}
              oddExtra={oddExtra}
              vitaminsTakenCount={vitaminsTakenCount}
              activeVitamins={activeVitamins}
              vitaminRoster={vitaminRoster}
            />
          )}

          {/* 4. Smart Supplements Tile (Auto-shown when active or coach-prescribed) */}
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
      </div>
    </section>
  )
}
