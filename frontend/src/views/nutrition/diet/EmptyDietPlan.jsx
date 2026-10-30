import Icon from '@shared/ui/Icon.jsx'

export function EmptyDietPlan({ isFa, isSyncing, onOpenPresets, onLoadCoachTemplate, onCreateBlankPlan, onPullFromBackend }) {
  return (
    <div className="card p-6 border border-black/5 dark:border-white/5 rounded-3xl bg-[var(--surface-1)] text-center my-6 shadow-sm">
      <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
        <Icon name="clipboard" style={{ fontSize: 32 }} />
      </div>
      <h2 className="text-lg font-black text-[var(--label)] m-0 mb-2">
        {isFa ? 'برنامه رژیم غذایی فعالی وجود ندارد' : 'No Active Diet Plan'}
      </h2>
      <p className="text-xs text-[var(--label-2)] max-w-sm mx-auto mb-6 leading-relaxed">
        {isFa
          ? 'هیچ برنامه رژیمی هفتگی در دستگاه شما یا سرور ثبت نشده است. می‌توانید برنامه پیشنهادی مربی را بارگذاری کنید یا رژیم اختصاصی خود را بسازید.'
          : 'No weekly diet plan found on your device or server. You can initialize the coach template or build your own custom meal plan.'}
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onOpenPresets}
          className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
        >
          <span className="text-base">📋</span>
          <span>{isFa ? 'کاتالوگ رژیم‌های آماده ۷ روزه (حجم، کات، وگان، کتو)' : 'Browse 7-Day Sports Presets'}</span>
        </button>

        <button
          type="button"
          onClick={onLoadCoachTemplate}
          disabled={isSyncing}
          className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-2 border border-black/5 dark:border-white/5 transition-all cursor-pointer"
        >
          <Icon name="sparkles" style={{ fontSize: 16 }} />
          <span>{isFa ? 'الگوی مربی' : 'Coach Template'}</span>
        </button>

        <button
          type="button"
          onClick={onCreateBlankPlan}
          disabled={isSyncing}
          className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-2 border border-black/5 dark:border-white/5 transition-all cursor-pointer"
        >
          <Icon name="plus" style={{ fontSize: 16 }} />
          <span>{isFa ? 'رژیم خام جدید' : 'Create Blank Plan'}</span>
        </button>

        <button
          type="button"
          onClick={onPullFromBackend}
          disabled={isSyncing}
          className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          title={isFa ? 'بررسی مجدد سرور' : 'Check server'}
        >
          <Icon name="refresh" className={isSyncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
          <span>{isFa ? 'بررسی مجدد سرور' : 'Check Server'}</span>
        </button>
      </div>
    </div>
  )
}
