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
  } = useNutritionTodayModel({ S, iso })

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
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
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