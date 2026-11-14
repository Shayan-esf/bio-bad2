import { useNavigate } from 'react-router-dom'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { useNutritionTodayModel } from './useNutritionTodayModel.js'
import NutritionProteinTile from './NutritionProteinTile.jsx'
import NutritionCreatineTile from './NutritionCreatineTile.jsx'
import NutritionVitaminsTile from './NutritionVitaminsTile.jsx'
import NutritionSupplementsTile from './NutritionSupplementsTile.jsx'

export default function NutritionTodayCard({ S, todayISO: iso }) {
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
  } = useNutritionTodayModel({ S, iso })

  if (!hasNutritionGoal) {
    return (
      <section className="mb-4">
        <div
          className="card amber"
          data-tone="amber"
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
          <div className="card-decor -top-8 -end-8 w-28 h-28 bg-amber-500/10 dark:bg-amber-400/10 rounded-full blur-xl" />

          <div className="relative z-10 flex flex-col gap-3">
            {/* Top Header Row */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <CardIcon name="flame" tone="amber" size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 15,
                        fontWeight: 800,
                        color: 'var(--label)',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {isFa ? 'تغذیه و پروتئین روز' : t('Daily Nutrition')}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      {isFa ? 'هدف مشخص نشده' : 'No target'}
                    </span>
                  </div>
                  <div className="text-[12px] font-medium text-[var(--label-2)] mt-0.5">
                    {isFa ? 'هنوز هدف پروتئین و مکملت رو ست نکردی' : "You haven't set your protein & supplement goals yet"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  nav('/nutrition?tab=settings')
                }}
                className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title={isFa ? 'تنظیم اهداف تغذیه و مکمل‌ها' : t('Configure targets')}
                aria-label={t('Configure targets')}
              >
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
              </button>
            </div>

            {/* Prompt Description */}
            <p className="text-xs sm:text-[12.5px] text-[var(--label-2)] leading-relaxed m-0">
              {isFa
                ? 'برای محاسبه هوشمند میزان پروتئین مورد نیاز بر اساس وزن، تنظیم کراتین و مدیریت مصرف مکمل‌های ورزشی، هدفت را شخصی‌سازی کن.'
                : 'Set your daily targets to get smart protein recommendations, creatine tracking, and supplement reminders.'}
            </p>

            {/* Actions Bar / CTA */}
            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06]">
              <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                <Icon name="bolt" style={{ fontSize: 12 }} />
                <span>{isFa ? 'محاسبه خودکار بر اساس وزن و فعالیت' : 'Auto calculation based on weight'}</span>
              </div>

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  nav('/nutrition?tab=settings')
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 active:scale-95 transition-all shadow-xs shadow-amber-500/25 border-0 cursor-pointer whitespace-nowrap w-full sm:w-auto"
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
    <section className="mb-4">
      <div
        className="card amber"
        data-tone="amber"
        onClick={() => nav('/nutrition')}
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
        {/* Top Header Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <CardIcon name="flame" tone="amber" size="md" />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 15,
                    fontWeight: 800,
                    color: 'var(--label)',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {isFa ? 'تغذیه و پروتئین روز' : t('Daily Nutrition')}
                </h3>
              </div>
              <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
                {isFa
                  ? `${toPersianDigits(proteinConsumed)} از ${toPersianDigits(targetProtein)} گرم پروتئین • ${toPersianDigits(proteinPct)}٪`
                  : `${proteinConsumed} of ${targetProtein}g protein • ${proteinPct}%`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              nav('/nutrition')
            }}
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={isFa ? 'مشاهده صفحه اختصاصی تغذیه و مکمل‌ها' : t('View details')}
            aria-label={t('View details')}
          >
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
          </button>
        </div>

        {/* Enhanced Tactile Metric Tiles (Whey/Protein & Creatine Default with 3D Vector Icons) */}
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