import { Flame } from '../../components/HealthScenes.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'

export default function CaloriesBurnCard({
  activeCalories = null,
  basalCalories = null,
  totalCalories,
  estimated = false,
  goal = 800,
  hasData = activeCalories != null,
  isConnected = false,
  emptyMessage = null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && activeCalories != null
  const safeGoal = goal > 0 ? goal : 800
  const totalBurn =
    totalCalories === undefined
      ? isAvailable && basalCalories != null
        ? activeCalories + basalCalories
        : basalCalories
      : totalCalories
  const pct = isAvailable ? Math.min(100, Math.floor((activeCalories * 100) / safeGoal)) : 0
  const burnState = pct >= 100 ? 'goal' : pct >= 75 ? 'blazing' : pct >= 35 ? 'steady' : 'warmup'

  return (
    <HealthCardShell variant="calories" toneClass="orange" dataTone="orange" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={t("Active Burn")}
        icon="flame"
        iconColor="#F97316"
        openLabel={t("View energy details")}
        onOpen={onClick}
      />

      {isAvailable ? (
        <div className="energy" data-burn-state={burnState}>
          <div className="energy-head">
            <Flame percent={pct} />
            <div>
              <strong className="hc-number">{fmt(activeCalories.toLocaleString())}</strong>
              <span className="hc-unit">
                {estimated
                  ? isFa
                    ? 'کالری فعال تخمینی'
                    : 'estimated active kcal'
                  : isFa
                  ? 'کالری فعال'
                  : 'active kcal'}
              </span>
              <p className="energy-goal-row">
                {fmt(pct)}
                {t("% of ")}
                {fmt(safeGoal)} {t("kcal")}
              </p>
            </div>
          </div>
          <div
            className="burn-ticks"
            role="progressbar"
            aria-label={t("Active goal")}
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: pct + '%' }} />
          </div>
          {totalBurn != null && (
            <div className="energy-total">
              {basalCalories != null && (
                <span>
                  {t("Basal")} <b>{fmt(basalCalories)}</b>
                </span>
              )}
              <span>
                {t("Total burn")} <b>{fmt(totalBurn.toLocaleString())}</b>
              </span>
            </div>
          )}
        </div>
      ) : (
        <HealthEmpty
          isFa={isFa}
          noTodayData={isConnected}
          caption={
            emptyMessage ||
            (isConnected
              ? isFa
                ? 'متصل به سرویس سلامت — هنوز کالری فعال امروز دریافت نشده'
                : 'Connected — no active energy data for today yet'
              : isFa
              ? 'برای مشاهده مصرف انرژی پایشگر را متصل کنید'
              : 'Connect a tracker to see active energy')
          }
        />
      )}
    </HealthCardShell>
  )
}
