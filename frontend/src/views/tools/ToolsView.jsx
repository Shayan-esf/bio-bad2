import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PageHeader } from '@shared/ui'
import PageInfoModal from '@shared/ui/PageInfoModal.jsx'
import { TOOL_GROUPS, TOOLS_META, ToolArt, ToolDetailPanel, getToolCardGradient } from '@domains/tools/index.js'

function ToolTierBadge({ tool, isFa, compact = false }) {
  if (!tool.badgeFa) return null
  const isPro = tool.badgeTone === 'pro'
  const isPlus = tool.badgeTone === 'plus'
  const cls = isPro
    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xs'
    : isPlus
      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs'
      : 'bg-blue-500/12 text-blue-700 dark:text-blue-300'

  return (
    <span
      className={`shrink-0 rounded-full font-extrabold tracking-tight ${
        compact ? 'px-2 py-0.5 text-[9.5px]' : 'px-2.5 py-0.5 text-[10px]'
      } ${cls}`}
    >
      {isFa ? tool.badgeFa : tool.badgeEn}
    </span>
  )
}

export default function ToolsView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const [selectedId, setSelectedId] = useState(TOOLS_META[0].id)
  const [showInfo, setShowInfo] = useState(false)
  const countLabel = isFa
    ? `${toPersianDigits(TOOLS_META.length)} ابزار و محاسبه‌گر`
    : `${TOOLS_META.length} calculators & tools`

  return (
    <div className="narrow pb-28 lg:max-w-5xl">
      <PageHeader
        title={isFa ? 'ابزارها' : 'Tools'}
        subtitle={countLabel}
        icon="sliders"
        iconColor="blue"
        iconSize="md"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
        onInfo={() => setShowInfo(true)}
        infoTitle={isFa ? 'راهنمای ابزارها' : 'Tools guide'}
      />

      {/* Mobile: 2-column grid grouped by category */}
      <div className="flex flex-col gap-5 lg:hidden">
        {TOOL_GROUPS.map(group => {
          const items = TOOLS_META.filter(item => group.toolIds.includes(item.id))
          return (
            <section key={group.id}>
              <h2 className="mb-2.5 px-1 text-xs font-extrabold text-[var(--label-2)]">
                {isFa ? group.titleFa : group.titleEn}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {items.map(tool => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => nav(`/tools/${tool.id}`)}
                    style={{ background: getToolCardGradient(tool.id) }}
                    className="group relative flex flex-col items-start justify-between overflow-hidden rounded-3xl border border-[var(--sep)] p-3.5 text-start shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97]"
                  >
                    <div className="mb-3 flex w-full items-start justify-between gap-2">
                      <ToolArt id={tool.id} width={48} height={48} />
                      <ToolTierBadge tool={tool} isFa={isFa} />
                    </div>
                    <div className="w-full">
                      <div className="truncate text-[13.5px] font-extrabold text-[var(--label)]">
                        {isFa ? tool.titleFa : tool.titleEn}
                      </div>
                      <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-[var(--label-2)]">
                        {isFa ? tool.descFa : tool.descEn}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      {/* Desktop: Split-view (grouped list + live calculator panel) */}
      <div className="hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        <div className="col-span-7 flex flex-col gap-6">
          {TOOL_GROUPS.map(group => {
            const items = TOOLS_META.filter(item => group.toolIds.includes(item.id))
            return (
              <section key={group.id}>
                <h2 className="mb-2.5 px-1 text-xs font-extrabold text-[var(--label-2)]">
                  {isFa ? group.titleFa : group.titleEn}
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {items.map(tool => {
                    const active = selectedId === tool.id
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setSelectedId(tool.id)}
                        style={{ background: getToolCardGradient(tool.id) }}
                        className={`group flex items-center gap-3 rounded-3xl border p-3 text-start transition-all duration-150 ${
                          active
                            ? 'border-[var(--label)]/45 shadow-sm ring-1 ring-[var(--label)]/15'
                            : 'border-[var(--sep)] opacity-90 hover:opacity-100 hover:shadow-xs'
                        }`}
                      >
                        <ToolArt id={tool.id} width={46} height={46} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-extrabold text-[var(--label)]">
                              {isFa ? tool.titleFa : tool.titleEn}
                            </span>
                            <ToolTierBadge tool={tool} isFa={isFa} compact />
                          </div>
                          <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--label-2)]">
                            {isFa ? tool.descFa : tool.descEn}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
        <div className="sticky top-6 col-span-5 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-5 shadow-xs">
          <ToolDetailPanel key={selectedId} toolId={selectedId} embedded />
        </div>
      </div>
      <PageInfoModal
        isOpen={showInfo}
        onClose={() => setShowInfo(false)}
        title={isFa ? 'راهنمای ابزارها' : 'About the tools'}
        subtitle={isFa ? 'ابزارهای محاسباتی و کمکی را بر اساس نیازت پیدا کن.' : 'Find calculators and helpers by what you need.'}
        icon="sliders"
        tone="blue"
        isFa={isFa}
        sections={isFa ? [
          { icon: 'grid', title: 'دسته‌بندی ابزارها', description: 'ابزارها در گروه‌های موضوعی کنار هم قرار گرفته‌اند تا سریع‌تر گزینهٔ مناسب را پیدا کنی.' },
          { icon: 'calculator', title: 'انتخاب و استفاده', description: 'روی کارت هر ابزار بزن تا جزئیات و ورودی‌های آن باز شود. در نمایشگر بزرگ، با انتخاب کارت می‌توانی ابزار را همان‌جا ببینی.' },
          { icon: 'info', title: 'نشان دسترسی', description: 'برچسب هر کارت سطح دسترسی آن ابزار را نشان می‌دهد؛ جزئیات هر ابزار را پیش از استفاده بررسی کن.' },
        ] : [
          { icon: 'grid', title: 'Browse by category', description: 'Tools are grouped by topic to help you find the right calculator or helper.' },
          { icon: 'calculator', title: 'Open a tool', description: 'Select a card to open its inputs and details. On larger screens, selecting a card previews it beside the catalog.' },
          { icon: 'info', title: 'Access labels', description: 'The badge on each card shows its access tier. Check each tool’s details before using it.' },
        ]}
      />
    </div>
  )
}
