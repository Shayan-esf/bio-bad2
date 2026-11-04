import Icon from '@shared/ui/Icon.jsx'
import { HealthConnectModalSheet } from '@domains/health/index.js'

export function HeartZonesLoadingCard() {
  return (
    <div className="card mb-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 animate-pulse text-start">
      <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded-md mb-3" />
      <div className="h-28 bg-slate-100 dark:bg-slate-800/50 rounded-xl" />
    </div>
  )
}

// UNSYNCED / NO HEALTH CONNECT PRODUCTION STATE
export function HeartZonesUnsyncedCard({ isFa, showConnectModal, setShowConnectModal }) {
  return (
    <div className="card mb-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <Icon name="heart" size={16} />
          </span>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
            {isFa ? 'زون‌های ضربان قلب و چربی‌سوزی' : 'Heart Rate & Fat Burn Zones'}
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
          Health Connect
        </span>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-white/10 text-center">
        <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-500 mx-auto mb-2 flex items-center justify-center">
          <Icon name="sensors" size={20} />
        </div>
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
          {isFa ? 'داده‌های ضربان قلب برای این تمرین همگام نشده است' : 'Heart rate telemetry not synced for this session'}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-3 leading-relaxed">
          {isFa
            ? 'برای مشاهده درصد زون‌های چربی‌سوزی، هوازی و کالری مصرفی، ساعت هوشمند خود را به Google Health Connect متصل کنید.'
            : 'Connect your smartwatch or fitness band to Health Connect to automatically see fat burn & cardio zones.'}
        </p>
        <button
          type="button"
          onClick={() => setShowConnectModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-xs"
        >
          <Icon name="sparkles" size={13} />
          <span>{isFa ? 'اتصال ساعت به Health Connect' : 'Connect Health Connect'}</span>
        </button>
      </div>

      {showConnectModal && (
        <HealthConnectModalSheet
          isOpen={showConnectModal}
          onClose={() => setShowConnectModal(false)}
          close={() => setShowConnectModal(false)}
        />
      )}
    </div>
  )
}
