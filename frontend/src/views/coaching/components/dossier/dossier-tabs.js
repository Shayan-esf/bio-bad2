export const DOSSIER_GROUPS = [
  { id: 'today', label: 'امروز و پیگیری' },
  { id: 'plan', label: 'برنامه و تغذیه' },
  { id: 'progress', label: 'پیشرفت و آنالیز' },
  { id: 'club', label: 'باشگاه و مالی' },
]

export const DOSSIER_TABS = [
  { id: 'summary', label: 'خلاصه', fullLabel: 'خلاصه وضعیت شاگرد', icon: 'grid', group: 'today', primary: true },
  { id: 'weekly_checkins', label: 'چک‌این هفتگی', fullLabel: 'ارزیابی هفتگی هوشمند (Weekly Check-in)', icon: 'clipboard', group: 'today', primary: true },
  { id: 'feedback_chat', label: 'یادداشت شاگرد', fullLabel: 'یادداشت‌ها و توصیه‌های مربی به شاگرد', icon: 'chat', group: 'today', primary: true },
  { id: 'workout_builder', label: 'برنامه تمرینی', fullLabel: 'طراحی برنامه تمرینی', icon: 'dumbbell', group: 'plan', primary: true },
  { id: 'nutrition_rx', label: 'رژیم و مکمل', fullLabel: 'رژیم و مکمل‌ها', icon: 'apple', group: 'plan', primary: true },
  { id: 'milestone_roadmap', label: 'نقشه راه هدف', fullLabel: 'نقشه راه و مایل‌استون‌های شاگرد', icon: 'flag', group: 'plan' },
  { id: 'body_progress', label: 'عکس پیشرفت', fullLabel: 'عکس‌های پیشرفت بدنی', icon: 'camera', group: 'progress' },
  { id: 'body_analysis', label: 'آنالیز فیزیولوژی', fullLabel: 'آنالیز جامع فیزیولوژی و بادی‌کامپوزیشن', icon: 'scale', group: 'progress' },
  { id: 'muscle_analytics', label: 'آنالیز عضلانی', fullLabel: 'آنالیز و ریپورت عضلانی', icon: 'activity', group: 'progress' },
  { id: 'vision_analytics', label: 'بینایی و تکنیک', fullLabel: 'آنالیز بیومکانیک و خطاهای تکنیکی دوربین', icon: 'camera', group: 'progress' },
  { id: 'health_recovery', label: 'سلامت و ریکاوری', fullLabel: 'تلمتری سلامت، خواب و ریکاوری', icon: 'heart', group: 'progress' },
  { id: 'gym_membership', label: 'کارت باشگاه', fullLabel: 'کارت باشگاه و کلاس‌ها', icon: 'trophy', group: 'club' },
  { id: 'billing_hub', label: 'شهریه و مالی', fullLabel: 'شهریه و وضعیت مالی', icon: 'creditCard', group: 'club' },
  { id: 'notes_logs', label: 'پرونده پزشکی', fullLabel: 'پرونده پزشکی و یادداشت‌ها', icon: 'fileText', group: 'club' },
]

export const DEFAULT_DOSSIER_SUB = 'summary'

export const PRIMARY_DOSSIER_TABS = DOSSIER_TABS.filter(tab => tab.primary)

const TAB_BY_ID = new Map(DOSSIER_TABS.map(tab => [tab.id, tab]))

export function findDossierTab(id) {
  return TAB_BY_ID.get(id) || null
}

export function resolveDossierTab(sub) {
  return TAB_BY_ID.get(sub) || TAB_BY_ID.get(DEFAULT_DOSSIER_SUB)
}

export function resolveDossierGroup(sub) {
  return resolveDossierTab(sub).group
}

export function dossierTabsByGroup(groupId) {
  return DOSSIER_TABS.filter(tab => tab.group === groupId)
}
