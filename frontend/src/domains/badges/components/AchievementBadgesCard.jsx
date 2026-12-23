import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { MedallionDisc } from './MedallionDisc.jsx'
import BadgeDetailSheet from './BadgeDetailSheet.jsx'
import { useServerBadges, mergeServerBadges } from '../lib/badges-api.js'

/**
 * AchievementBadgesCard
 * Translates Delband's AchievementBadgesCard (achievement_badges_card.dart) into React & Tailwind:
 * - Scopes switcher pill tab
 * - Earned summary header with dynamic counter & segmented progress bar
 * - Medallion grid (3 columns) with delayed impact animations & sheen on freshest badge
 * - NextUp nearest unearned badge callout banner
 * - Interactive modal bottom sheet on badge tap
 */
export default function AchievementBadgesCard({
  title = 'نشان‌های افتخار و تعهد',
  subtitle,
  headerIcon,
  scopes = [],
  accent = '#155DFC',
  unitLabel = 'نشان',
  onShare = null,
  className = '',
  titleClassName = '',
}) {
  const openSheet = useUI(s => s.openSheet)
  const serverBadges = useServerBadges()
  const [scopeIndex, setScopeIndex] = useState(0)

  const activeScope = scopes[scopeIndex] || scopes[0] || { label: '', badges: [] }
  const badges = useMemo(
    () => mergeServerBadges(activeScope.badges || [], serverBadges),
    [activeScope.badges, serverBadges],
  )
  const earnedCount = badges.filter(b => b.earned).length
  const totalCount = badges.length

  // Find the closest unearned badge for NextUp
  const nextBadge = useMemo(() => {
    const unearned = badges.filter(b => !b.earned)
    if (!unearned.length) return null
    return unearned.reduce((prev, curr) => (curr.progress > prev.progress ? curr : prev), unearned[0])
  }, [badges])

  // Freshest earned badge (the last in the earned list)
  const freshestId = useMemo(() => {
    const earnedList = badges.filter(b => b.earned)
    return earnedList.length ? earnedList[earnedList.length - 1].id : null
  }, [badges])

  const handleOpenBadge = badge => {
    openSheet(close => (
      <BadgeDetailSheet
        badge={badge}
        close={close}
        onShare={onShare}
      />
    ))
  }

  return (
    <section
      className={`card p-4 rounded-3xl bg-[var(--surface-1,#FFFFFF)] border border-[var(--border-hairline,rgba(0,0,0,0.04))] shadow-xs relative overflow-hidden select-none text-start ${className}`}
      dir="rtl"
    >
      {/* 1. Header with Title & Scopes Switcher */}
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {headerIcon}
          <div className="min-w-0">
            <h3 className={`${titleClassName || 'text-[14px]'} font-extrabold text-[var(--label,#0A090A)] m-0 truncate tracking-tight`}>
              {title}
            </h3>
            {subtitle && <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">{subtitle}</p>}
          </div>
        </div>

        {scopes.length > 1 && (
          <div className="flex items-center p-0.5 rounded-xl bg-[var(--surface-3,#F3F4F6)] dark:bg-white/5 border border-[var(--sep,rgba(0,0,0,0.04))]">
            {scopes.map((s, idx) => {
              const active = idx === scopeIndex
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setScopeIndex(idx)}
                  className={`px-2.5 py-1 text-[10.5px] font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[var(--surface-1,#FFFFFF)] text-[var(--label,#0A090A)] shadow-2xs font-extrabold'
                      : 'text-[var(--label-3,#9CA3AF)] hover:text-[var(--label-2)]'
                  }`}
                  style={active ? { color: accent } : undefined}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* 2. Earned Summary & Segmented Progress Bar */}
      <div className="mb-4">
        <div className="flex items-baseline gap-1.5 mb-2">
          <span className="text-[22px] font-black leading-none text-[var(--label,#0A090A)] tracking-tight">
            {toPersianDigits(earnedCount)}
          </span>
          <span className="text-[11px] font-semibold text-[var(--label-2,#6B7280)]">
            {unitLabel} از {toPersianDigits(totalCount)} {unitLabel} {activeScope.label}
          </span>
        </div>

        {/* Segmented Track */}
        <div className="flex items-center gap-1 w-full">
          {badges.map((b, idx) => (
            <div
              key={b.id || idx}
              className="flex-1 h-1.5 rounded-full transition-all duration-500 overflow-hidden"
              style={{
                backgroundColor: idx < earnedCount ? accent : 'var(--track, #ECECEE)',
              }}
            />
          ))}
        </div>
      </div>

      {/* 3. Badges Grid (3 Columns) */}
      <div className="grid grid-cols-3 gap-2.5 py-1">
        {badges.map(badge => {
          const isFreshest = badge.id === freshestId
          const pct = Math.round((badge.progress || 0) * 100)

          return (
            <div
              key={badge.id}
              onClick={() => handleOpenBadge(badge)}
              className="flex flex-col items-center text-center group cursor-pointer active:scale-95 transition-transform duration-150 p-1.5 rounded-2xl hover:bg-[var(--surface-2,#F9FAFB)]"
            >
              <MedallionDisc
                badge={badge}
                diameter={60}
                sheen={isFreshest}
              />
              <span className="text-[11px] font-bold text-[var(--label)] mt-2 line-clamp-1 w-full px-0.5 leading-snug">
                {badge.title}
              </span>
              <span
                className="text-[9px] font-extrabold mt-0.5"
                style={{
                  color: badge.earned ? badge.color : 'var(--label-muted,#9CA3AF)',
                }}
              >
                {badge.earned ? (badge.earnedAt || 'کسب شد') : `${toPersianDigits(pct)}٪`}
              </span>
            </div>
          )
        })}
      </div>

      {/* 4. NextUp Banner */}
      {nextBadge && (
        <div
          onClick={() => handleOpenBadge(nextBadge)}
          className="mt-3.5 p-2.5 rounded-2xl flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition-transform"
          style={{
            backgroundColor: `color-mix(in srgb, ${nextBadge.color} 8%, var(--surface-2, #F9FAFB))`,
            border: `1px solid color-mix(in srgb, ${nextBadge.color} 18%, transparent)`,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `color-mix(in srgb, ${nextBadge.color} 16%, transparent)`,
                color: nextBadge.color,
              }}
            >
              <Icon name={nextBadge.icon} style={{ fontSize: 16 }} />
            </div>
            <div className="min-w-0 text-start">
              <span className="text-[11px] font-extrabold text-[var(--label)] block truncate">
                نزدیک‌ترین نشان: {nextBadge.title}
              </span>
              <span className="text-[9.5px] font-medium text-[var(--label-2)] block truncate mt-0.5">
                {nextBadge.requirement}
              </span>
            </div>
          </div>

          <div
            className="text-[13px] font-black shrink-0 px-2"
            style={{ color: nextBadge.color }}
          >
            {toPersianDigits(Math.round(nextBadge.progress * 100))}٪
          </div>
        </div>
      )}
    </section>
  )
}
