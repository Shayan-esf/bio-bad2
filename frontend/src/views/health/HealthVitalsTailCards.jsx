import { todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MOBILE } from '@app/lib/mobile.js'
import { SkinTemperatureCard } from '@domains/health/features/skin-temperature/index.js'
import { MenstrualCycleCard } from '@domains/health/features/menstrual-cycle/index.js'

export default function HealthVitalsTailCards({
  S,
  isFa,
  telemetry,
  shouldShowCard,
  metricStatus,
  handleCardClick,
  shouldShowWomensCard,
  presenterMode,
  presenterModeKind,
  isDevAdmin,
  devMode,
  isConnected,
  latestPeriod,
}) {
  return (
    <>
      {shouldShowCard('health_skin_temperature') && (
        <SkinTemperatureCard
          deltaCelsius={telemetry.skinTemperature.deltaCelsius}
          emptyMessage={metricStatus('READ_SKIN_TEMPERATURE')}
          isConnected={Boolean(isConnected || telemetry.syncStatus?.isConnected)}
          baselineCelsius={telemetry.skinTemperature.baselineCelsius}
          wristCelsius={telemetry.skinTemperature.wristCelsius}
          status={telemetry.skinTemperature.status}
          hasData={telemetry.skinTemperature.hasData}
          onClick={() =>
            handleCardClick({
              route: '/skin-temperature',
              healthDate: telemetry.skinTemperature.date,
              label: t("Skin Temperature Changes"),
              icon: 'thermometer',
              tone: 'peach',
              metricValue: telemetry.skinTemperature.hasData && telemetry.skinTemperature.deltaCelsius != null
                ? `${telemetry.skinTemperature.deltaCelsius > 0 ? '+' : ''}${toPersianDigits(telemetry.skinTemperature.deltaCelsius.toFixed(1))} °C`
                : null,
              metricSub: telemetry.skinTemperature.hasData && telemetry.skinTemperature.baselineCelsius != null
                ? (isFa
                    ? `پایه خواب: ${toPersianDigits(telemetry.skinTemperature.baselineCelsius)}°C`
                    : `Baseline: ${telemetry.skinTemperature.baselineCelsius}°C`)
                : null,
            })
          }
        />
      )}

      {shouldShowWomensCard && (() => {
        const isExplicitEmpty =
          (presenterMode && presenterModeKind === 'empty') ||
          (!MOBILE && isDevAdmin && devMode === 'empty')
        const preview = presenterMode || (!MOBILE && isDevAdmin && devMode === 'sample')
        const hcStart = isConnected && latestPeriod?.start ? latestPeriod.start : null
        let hcDay
        if (hcStart) {
          const startMs = new Date(`${hcStart}T12:00:00`).getTime()
          const nowMs = new Date(`${todayISO()}T12:00:00`).getTime()
          const diff = Math.floor((nowMs - startMs) / 86400000) + 1
          if (diff >= 1 && diff <= 40) hcDay = diff
        }
        return (
          <MenstrualCycleCard
            currentDay={isExplicitEmpty ? null : preview ? telemetry.menstrualCycle?.currentDay : hcDay}
            cycleLength={preview ? telemetry.menstrualCycle?.cycleLength : undefined}
            fallback={preview ? null : S?.womenHealth}
            hasData={!isExplicitEmpty}
            syncWithStore={!isExplicitEmpty && !preview}
            onClick={() => handleCardClick({ route: '/womens' })}
          />
        )
      })()}
    </>
  )
}
