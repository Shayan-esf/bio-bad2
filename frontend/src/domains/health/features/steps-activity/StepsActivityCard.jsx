import { Trail } from '../../components/HealthScenes.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'

export default function StepsActivityCard({
  steps = null,
  goal = 10000,
  distanceMeters = null,
  activeMinutes = null,
  hasData = steps != null,
  emptyMessage,
  source = null,
  liveCadenceSpm = 0,
  phoneStatus = null,
  onRequestPhonePermission = null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && steps != null
  const safeGoal = goal > 0 ? goal : 10000
  const pct = isAvailable ? Math.min(100, Math.floor((steps * 100) / safeGoal)) : null
  const canEnablePhoneSensor =
    !isAvailable &&
    Boolean(phoneStatus?.hasStepCounter && !phoneStatus?.granted && onRequestPhonePermission)

  const cadenceBadge =
    isAvailable && source === 'phone_sensor' ? (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
          liveCadenceSpm > 0
            ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-500/25'
            : 'bg-[#F3F4F6] dark:bg-white/10 text-[#52525B] dark:text-slate-300 border-black/[0.05] dark:border-white/10'
        }`}
      >
        {liveCadenceSpm > 0 && (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        )}
        <span>
          {liveCadenceSpm > 0
            ? isFa
              ? `${fmt(liveCadenceSpm)} گام/دق`
              : `${liveCadenceSpm} spm`
            : isFa
            ? 'حسگر گوشی'
            : 'Phone sensor'}
        </span>
      </span>
    ) : null

  return (
    <HealthCardShell variant="steps" toneClass="amber" dataTone="amber" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={isFa ? 'گام‌شمار' : 'Steps'}
        icon="steps"
        iconColor="#F59E0B"
        openLabel={isFa ? 'مشاهده جزئیات تحرک' : 'View mobility details'}
        onOpen={onClick}
      />

      {isAvailable ? (
        <div className="walk">
          <div className="walk-head">
            <div>
              <strong className="hc-number">{fmt(steps.toLocaleString())}</strong>
              <span className="hc-unit">
                {isFa ? 'از ' : 'of '}
                {fmt(safeGoal.toLocaleString())}
                {isFa ? ' گام' : ' steps'}
              </span>
            </div>
          </div>
          {cadenceBadge}
          <Trail percent={pct} label={isFa ? 'پیشرفت گام‌ها' : 'Step goal'} />
          <div className="walk-foot">
            <strong>
              {pct === 100
                ? isFa
                  ? 'هدف تکمیل شد'
                  : 'Goal met'
                : fmt((safeGoal - steps).toLocaleString()) + (isFa ? ' گام تا هدف' : ' steps left')}
            </strong>
            <span className="walk-pct">
              {fmt(pct)}
              {isFa ? '٪ تحقق هدف' : '% complete'}
            </span>
          </div>
        </div>
      ) : (
        <HealthEmpty
          isFa={isFa}
          caption={
            emptyMessage ||
            (isFa ? 'برای ثبت گام‌ها حسگر گوشی را فعال کنید' : 'Enable your step counter')
          }
        />
      )}
      {canEnablePhoneSensor && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRequestPhonePermission()
          }}
          className="mt-3 w-full py-2.5 px-3 rounded-[14px] bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] text-[11.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
        >
          <Icon name="steps" size={14} />
          <span>
            {isFa
              ? 'فعال‌سازی گام‌شمار گوشی (فعالیت بدنی)'
              : 'Enable Phone Pedometer (Physical Activity)'}
          </span>
        </button>
      )}
    </HealthCardShell>
  )
}
