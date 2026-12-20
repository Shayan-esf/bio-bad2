import { t } from '@shared/lib/i18n/i18n.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { QuickFillCard } from './QuickFillCard.jsx'
import { HydrationTimelineCard } from './HydrationTimelineCard.jsx'
import { ElectrolyteBoostersCard } from './ElectrolyteBoostersCard.jsx'
import HydrationBlogCard from './HydrationBlogCard.jsx'

export function HydrationTodayTab({
  selectedIso,
  setSelectedIso,
  S,
  hyd,
  isFa,
  onAddWater,
  onUndo,
  onRemoveEntry,
  onToggleElectrolyte,
}) {
  const defaultCupMl = Number(S?.hydrationDefaultCupMl) || 250
  const caffeineDay = S?.caffeine?.logs?.[selectedIso]
  const caffeineMg = caffeineDay
    ? (caffeineDay.totalMg || (caffeineDay.entries || []).reduce((acc, e) => acc + (Number(e.mg) || 0), 0))
    : 0

  return (
    <div>
      <div className="mb-4">
        <DateStrip
          selectedIso={selectedIso}
          onSelectIso={setSelectedIso}
          S={S}
          tone="blue"
          icon="drop"
          title={t("Hydration Calendar")}
        />
      </div>

      {/* Cross-signal Caffeine Offset Prompt */}
      {caffeineMg >= 120 && !hyd.isMet && (
        <div className="mb-4 flex items-center justify-between gap-2.5 rounded-2xl border border-[#A77450]/25 bg-[#A77450]/[0.08] p-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#A77450]/15 text-[#A77450]">
              <Icon name="coffee" size={15} />
            </span>
            <p className="m-0 text-xs font-bold leading-relaxed text-(--label)">
              {isFa
                ? `امروز ${toPersianDigits(caffeineMg)}mg کافئین ثبت کردی؛ یک لیوان آب برای تعادل مایعات اضافه کن.`
                : `You logged ${caffeineMg}mg caffeine today — add a glass of water to balance fluids.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddWater(defaultCupMl, 'glass')}
            className="min-h-9 shrink-0 cursor-pointer rounded-xl bg-sky-600 px-2.5 text-[11px] font-black text-white hover:bg-sky-700"
          >
            +{toPersianDigits(defaultCupMl)}ml
          </button>
        </div>
      )}

      <QuickFillCard
        hyd={hyd}
        defaultCupMl={defaultCupMl}
        isFa={isFa}
        onAddWater={onAddWater}
        onUndo={onUndo}
      />

      <HydrationTimelineCard
        logs={hyd.logs}
        isFa={isFa}
        onRemoveEntry={onRemoveEntry}
      />

      <ElectrolyteBoostersCard
        hyd={hyd}
        isFa={isFa}
        onToggle={onToggleElectrolyte}
      />

      <HydrationBlogCard />
    </div>
  )
}
