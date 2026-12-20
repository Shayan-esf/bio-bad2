import { t } from '@shared/lib/i18n/i18n.js'
import PageHeader from '@shared/ui/PageHeader.jsx'

export function WorkoutReportNotFound({ isFa, navigate }) {
  return (
    <div className="page view-enter p-4 max-w-2xl mx-auto text-start">
      <PageHeader
        title={t("Workout Report")}
        subtitle={t("Workout session not found")}
        icon="dumbbell"
        iconColor="slate"
        onBack={() => navigate('/history')}
      />
      <div className="card p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-center">
        <div className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
          {t("This workout is not in your history.")}
        </div>
        <button
          type="button"
          onClick={() => navigate('/history')}
          className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs"
        >
          {t("Back to History")}
        </button>
      </div>
    </div>
  )
}
