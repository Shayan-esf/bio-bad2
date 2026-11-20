import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import { OnboardingQuestionnaireView } from '@domains/auth/index.js'
import { ComprehensiveBodyAnalysisSheet } from '@domains/weight/index.js'
import { AvatarPickerSheet } from '@domains/companion/index.js'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'

import { useAccountProfileState } from './account/use-account-profile-state.js'
import AccountHeaderCard from './account/AccountHeaderCard.jsx'
import AccountIdentitySection from './account/AccountIdentitySection.jsx'
import AccountBiometricsSection from './account/AccountBiometricsSection.jsx'
import AccountSportsSection from './account/AccountSportsSection.jsx'
import AccountQuestionnaireSteps from './account/AccountQuestionnaireSteps.jsx'

/**
 * Account Info & Comprehensive Biometrics Management Sheet
 * Fully synchronized with the 17-step questionnaire and physiological engine.
 */
export default function AccountInfoSheet({ S, update, toast, close, isFa = true }) {
  const user = useStore(s => s.user)
  const {
    state,
    activeProfile,
    completionPercent,
    questionnaireStats,
    isQuestionnaireComplete,
    handleFieldChange,
  } = useAccountProfileState({ S, user, update })

  // Open 17-step Comprehensive Sheet
  const handleOpenCompletion = (startStep = 0) => {
    useUI.getState().openSheet(cClose => (
      <ComprehensiveBodyAnalysisSheet S={S} update={update} toast={toast} close={cClose} isFa={isFa} startAtStep={startStep} />
    ))
  }

  // Open Onboarding Intake Questionnaire
  const handleOpenOnboarding = () => {
    useUI.getState().openSheet(oClose => (
      <OnboardingQuestionnaireView isSheet={true} close={oClose} onComplete={oClose} onSkip={oClose} />
    ))
  }

  // Open Avatar Picker Sheet
  const handleOpenAvatarPicker = () => {
    useUI.getState().openSheet(pickerClose => (
      <AvatarPickerSheet
        selectedId={state.avatarId}
        currentPhoto={state.photoUrl}
        onSelect={newId => {
          handleFieldChange('avatarId', newId)
          handleFieldChange('photoUrl', '')
          syncProfileFields({ avatarId: newId, photoUrl: '' }, update)
        }}
        onSelectPhoto={newPhoto => {
          handleFieldChange('photoUrl', newPhoto)
          syncProfileFields({ photoUrl: newPhoto }, update)
        }}
        onRemovePhoto={() => {
          handleFieldChange('photoUrl', '')
          syncProfileFields({ photoUrl: '' }, update)
        }}
        close={pickerClose}
        isFa={isFa}
      />
    ))
  }

  // Final Save & Close
  const handleSave = () => {
    if (update) {
      update(s => {
        const next = withProfileUpdated(s, activeProfile)
        Object.assign(s, next)
      })
      try { syncProfileFields(activeProfile, update) } catch {}
    }
    if (toast) toast(isFa ? 'اطلاعات حساب و پرسش‌نامه با موفقیت ذخیره و همگام شد.' : 'Account info & questionnaire synchronized successfully.')
    close()
  }

  return (
    <div className="w-full max-w-[500px] mx-auto py-3  text-start select-none flex flex-col max-h-[85vh]">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10 mb-4">
        <div>
          <h2 className="text-[16px] font-black text-[var(--label)] leading-tight">
            {isFa ? 'اطلاعات حساب و پرونده بیومتریک' : 'Account Info & Biometrics'}
          </h2>
          <div className="text-[11px] text-[var(--label-3)] mt-0.5">
            {isFa ? 'مشخصات هویتی، سلامت، اهداف ورزشی و پرسش‌نامه جامع' : 'Identity, base health metrics & full questionnaire'}
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Scrollable Content Body */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4">
        <AccountHeaderCard
          avatarId={state.avatarId}
          photoUrl={state.photoUrl}
          fullName={state.fullName}
          phone={state.phone}
          completionPercent={completionPercent}
          isQuestionnaireComplete={isQuestionnaireComplete}
          questionnaireStats={questionnaireStats}
          onOpenAvatarPicker={handleOpenAvatarPicker}
          onOpenCompletion={handleOpenCompletion}
          isFa={isFa}
        />

        <AccountIdentitySection
          fullName={state.fullName}
          setFullName={state.setFullName}
          phone={state.phone}
          setPhone={state.setPhone}
          email={state.email}
          setEmail={state.setEmail}
          birthDate={state.birthDate}
          setBirthDate={state.setBirthDate}
          gender={state.gender}
          setGender={state.setGender}
          country={state.country}
          setCountry={state.setCountry}
          city={state.city}
          setCity={state.setCity}
          mascotName={state.mascotName}
          setMascotName={state.setMascotName}
          mascotColor={state.mascotColor}
          setMascotColor={state.setMascotColor}
          isFa={isFa}
          onFieldChange={handleFieldChange}
        />

        <AccountBiometricsSection
          heightCm={state.heightCm}
          setHeightCm={state.setHeightCm}
          weightKg={state.weightKg}
          setWeightKg={state.setWeightKg}
          targetWeightKg={state.targetWeightKg}
          setTargetWeightKg={state.setTargetWeightKg}
          bloodType={state.bloodType}
          setBloodType={state.setBloodType}
          measurements={state.measurements}
          setMeasurements={state.setMeasurements}
          isFa={isFa}
          onFieldChange={handleFieldChange}
        />

        <AccountSportsSection
          specialty={state.specialty}
          setSpecialty={state.setSpecialty}
          specialtyOther={state.specialtyOther}
          setSpecialtyOther={state.setSpecialtyOther}
          experienceYears={state.experienceYears}
          setExperienceYears={state.setExperienceYears}
          sports={state.sports}
          setSports={state.setSports}
          onOpenOnboarding={handleOpenOnboarding}
          isFa={isFa}
          onFieldChange={handleFieldChange}
        />

        <AccountQuestionnaireSteps
          profile={activeProfile}
          onFieldChange={handleFieldChange}
          onOpenStepInAnalysis={handleOpenCompletion}
          isFa={isFa}
        />

        <p className="text-[11px] text-[var(--label-3)] leading-relaxed text-center px-2 pt-1 pb-2">
          {isFa
            ? 'تمامی اطلاعات به صورت خودکار و امن با سایر بخش‌های برنامه (برنامه تمرین، تغذیه، پایشگر خواب و اهداف) همگام‌سازی می‌شوند.'
            : 'All data is securely synchronized across workout, nutrition, sleep and goals modules.'}
        </p>
      </div>

      {/* Bottom Save Action Bar */}
      <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={close}
          className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12.5px] font-extrabold text-[var(--label-2)] transition-colors cursor-pointer"
        >
          {isFa ? 'انصراف' : 'Cancel'}
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[13px] font-extrabold shadow-md transition-all cursor-pointer flex justify-center items-center gap-2"
        >
          <Icon name="check" style={{ fontSize: 13 }} />
          <span>{isFa ? 'ذخیره مشخصات' : 'Save Profile'}</span>
        </button>
      </div>
    </div>
  )
}
