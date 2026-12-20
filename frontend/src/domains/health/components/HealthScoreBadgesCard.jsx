import { useState } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { HealthCardShell, HealthCardHeader } from './HealthCardPrimitives.jsx'

/**
 * Full AchievementBadgesCard parity with Flutter:
 * - Optional 2-scope switcher tabs (e.g. امروز / این هفته or این هفته / این ماه)
 * - Earned progress summary strip
 * - 3-column medallion grid with sheen on the freshest earned medal
 * - Interactive detail modal/sheet on medallion tap
 */
export default function HealthScoreBadgesCard({
  title,
  scopes = [],
  badges = null,
  accent = '#0F9F7A',
  tr,
  isFa,
}) {
  const effectiveScopes = scopes.length
    ? scopes
    : [{ id: 'all', labelFa: 'این هفته', labelEn: 'This week', badges: badges || [] }]
  const [scopeIdx, setScopeIdx] = useState(0)
  const [opened, setOpened] = useState(null)

  const currentScope = effectiveScopes[Math.min(scopeIdx, effectiveScopes.length - 1)]
  const list = currentScope.badges || []
  const earnedList = list.filter(b => b.earned)
  const earnedCount = earnedList.length
  const freshestId = earnedList.length ? earnedList[earnedList.length - 1].id : null
  const next = list
    .filter(b => !b.earned)
    .sort((a, b) => (b.progress || 0) - (a.progress || 0))[0]
  const overallPct = list.length ? Math.round((earnedCount / list.length) * 100) : 0

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <div className="flex items-start justify-between gap-2">
        <HealthCardHeader
          title={title}
          subtitle={tr(
            `${fmtNum(earnedCount)} از ${fmtNum(list.length)} نشان فعال`,
            `${earnedCount} of ${list.length} earned`
          )}
          icon="medal"
          showOpen={false}
        />
        {effectiveScopes.length > 1 && (
          <div className="rscore-scope-tabs shrink-0" role="tablist">
            {effectiveScopes.map((sc, idx) => {
              const active = idx === scopeIdx
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`rscore-scope-tab ${active ? 'rscore-scope-tab--active' : ''}`}
                  style={{ '--scope-color': accent }}
                  onClick={() => setScopeIdx(idx)}
                >
                  {isFa ? sc.labelFa : sc.labelEn}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Earned summary progress strip */}
      <div className="mt-3">
        <div className="h-[5px] rounded-full bg-[var(--rscore-track)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${overallPct}%`, backgroundColor: accent }}
          />
        </div>
      </div>

      {/* 3-column medallion grid */}
      <div className="rscore-badge-grid mt-4">
        {list.map(b => {
          const pct = Math.round((b.progress || 0) * 100)
          const color = b.color || accent
          const isFreshest = b.id === freshestId
          return (
            <button
              key={b.id}
              type="button"
              className="rscore-medallion border-0 bg-transparent p-0 cursor-pointer"
              onClick={() => setOpened(b)}
            >
              <span
                className={`rscore-medallion-disc ${b.earned ? 'rscore-medallion-disc--earned' : ''} ${isFreshest ? 'rscore-medallion-disc--sheen' : ''}`}
                style={{ '--badge-color': color }}
              >
                <Icon name={b.icon || (b.earned ? 'trophy' : 'target')} size={22} />
                {!b.earned && pct > 0 && (
                  <span className="rscore-medallion-pct tabular-nums">
                    {fmtNum(pct)}%
                  </span>
                )}
              </span>
              <span
                className={`text-[10.5px] leading-tight ${
                  b.earned
                    ? 'font-extrabold text-[var(--rscore-ink)]'
                    : 'font-semibold text-[var(--rscore-muted)]'
                }`}
              >
                {isFa ? b.titleFa : b.titleEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* Closest unearned badge teaser */}
      {next && (
        <button
          type="button"
          className="rscore-meta-strip w-full border-0 cursor-pointer mt-4"
          onClick={() => setOpened(next)}
        >
          <span>
            {tr('نشان بعدی:', 'Next up:')}{' '}
            <strong>{isFa ? next.titleFa : next.titleEn}</strong>
          </span>
          <span className="text-[10px]">
            {isFa ? next.requirementFa : next.requirementEn}
          </span>
        </button>
      )}

      {/* Badge Detail Modal / Sheet (_BadgeSheet) */}
      {opened && (
        <div
          className="rscore-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpened(null)}
        >
          <div className="rscore-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <span
                className={`rscore-medallion-disc shrink-0 ${opened.earned ? 'rscore-medallion-disc--earned' : ''}`}
                style={{ '--badge-color': opened.color || accent }}
              >
                <Icon name={opened.icon || (opened.earned ? 'trophy' : 'target')} size={24} />
              </span>
              <div className="min-w-0 flex-1 text-start">
                <h4 className="m-0 text-[15px] font-black text-[var(--rscore-ink)]">
                  {isFa ? opened.titleFa : opened.titleEn}
                </h4>
                <div className="text-[11px] font-bold mt-0.5" style={{ color: opened.earned ? (opened.color || accent) : 'var(--rscore-muted)' }}>
                  {opened.earned
                    ? tr('به دست آمده ✓', 'Earned ✓')
                    : tr(`${fmtNum(Math.round((opened.progress || 0) * 100))}% پیشرفت`, `${Math.round((opened.progress || 0) * 100)}% progress`)}
                </div>
              </div>
              <button
                type="button"
                className="health-back-circle"
                onClick={() => setOpened(null)}
                aria-label={tr('بستن', 'Close')}
              >
                <Icon name="xmark" size={14} />
              </button>
            </div>
            <div className="rscore-meta-strip mt-3">
              <span>{tr('شرط دریافت:', 'Requirement:')}</span>
              <strong>{isFa ? opened.requirementFa : opened.requirementEn}</strong>
            </div>
            <div className="h-[6px] rounded-full bg-[var(--rscore-track)] overflow-hidden mt-3">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.round((opened.progress || 0) * 100)}%`,
                  backgroundColor: opened.color || accent,
                }}
              />
            </div>
            {(opened.detailFa || opened.detailEn) && (
              <p className="m-0 mt-3 text-[12px] leading-[1.8] text-[var(--rscore-muted)] text-start">
                {isFa ? opened.detailFa : opened.detailEn}
              </p>
            )}
          </div>
        </div>
      )}
    </HealthCardShell>
  )
}
