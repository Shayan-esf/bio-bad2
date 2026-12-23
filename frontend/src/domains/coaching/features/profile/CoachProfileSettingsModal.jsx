import Icon from '@shared/ui/Icon.jsx'
import CoachProfileSettingsHeader from './components/CoachProfileSettingsHeader.jsx'
import CoachProfileModalTabs from './CoachProfileModalTabs.jsx'
import { PRODUCT_CATEGORIES } from './constants/coach-profile-constants.js'
import { useCoachProfileSettings } from './useCoachProfileSettings.js'

export { PRODUCT_CATEGORIES }

export default function CoachProfileSettingsModal(props) {
  if (!props.isOpen || !props.coach) return null
  return <CoachProfileSettingsModalContent {...props} />
}

function CoachProfileSettingsModalContent({ coach, onClose, onCoachUpdated, toast }) {
  const s = useCoachProfileSettings({ coach, onClose, onCoachUpdated, toast })

  return (
    <div className="fixed inset-0 z-50 bg-[var(--surface-card)] flex flex-col">
      <div className="w-full h-full overflow-y-auto no-scrollbar bg-[var(--surface-card)] p-4 sm:p-6 md:p-8 space-y-5 text-start font-sans">
        <div className="w-full max-w-5xl mx-auto space-y-5 pb-12">
          <CoachProfileSettingsHeader
            activeTab={s.activeTab}
            setActiveTab={s.setActiveTab}
            onClose={onClose}
            pendingRequest={s.pendingRequest}
            packages={s.packages}
            honors={s.honors}
            caseStudies={s.caseStudies}
            careerTimeline={s.careerTimeline}
          />

          <CoachProfileModalTabs
            activeTab={s.activeTab}
            packagesProps={s.packagesProps}
            honorsProps={s.honorsProps}
            caseStudiesProps={s.caseStudiesProps}
            careerProps={s.careerProps}
            historyProps={s.historyProps}
            profileProps={s.profileProps}
            socialProps={s.socialProps}
          />

          <div className="flex items-center gap-2 pt-3 border-t border-[var(--sep)]">
            <button
              type="button"
              disabled={s.saving}
              onClick={s.handleSaveAll}
              className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              {s.saving ? (
                <span>در حال ارسال درخواست ویرایش...</span>
              ) : (
                <>
                  <Icon name="check" size={14} />
                  <span>ثبت و ارسال جهت تایید نهایی ادمین</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
            >
              انصراف
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
