import { useAddEditCoachSheet } from './add-edit-coach/useAddEditCoachSheet.js'
import CoachIdentityFields from './add-edit-coach/CoachIdentityFields.jsx'
import CoachPricingFields from './add-edit-coach/CoachPricingFields.jsx'
import CoachContactSocialFields from './add-edit-coach/CoachContactSocialFields.jsx'
import CoachContentFields from './add-edit-coach/CoachContentFields.jsx'
import CoachLimitsFields from './add-edit-coach/CoachLimitsFields.jsx'
import CoachSheetActions from './add-edit-coach/CoachSheetActions.jsx'

export function AddEditCoachSheet({ coach = null, close, onSaved }) {
  const {
    isEditing,
    name,
    setName,
    specialty,
    setSpecialty,
    photoUrl,
    setPhotoUrl,
    bio,
    setBio,
    sessionPrice,
    setSessionPrice,
    monthlyPackagePrice,
    setMonthlyPackagePrice,
    vipPackagePrice,
    setVipPackagePrice,
    phone,
    setPhone,
    email,
    setEmail,
    commissionPct,
    setCommissionPct,
    maxCapacity,
    setMaxCapacity,
    showInDedicatedSheet,
    setShowInDedicatedSheet,
    category,
    setCategory,
    instagram,
    setInstagram,
    telegram,
    setTelegram,
    whatsapp,
    setWhatsapp,
    bale,
    setBale,
    experienceYears,
    setExperienceYears,
    classesCount,
    setClassesCount,
    joinDate,
    setJoinDate,
    services,
    setServices,
    galleryText,
    setGalleryText,
    certificatesText,
    setCertificatesText,
    galleryPreview,
    certificatesPreview,
    pkgRows,
    updatePkg,
    submitting,
    handleSubmit,
  } = useAddEditCoachSheet({ coach, close, onSaved })

  return (
    <div style={{ padding: '8px 4px', direction: 'rtl', maxHeight: '85vh', overflowY: 'auto' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800 }}>
        {isEditing ? `ویرایش مربی: ${coach.name}` : 'ثبت مربی جدید در سیستم بیوپاد'}
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <CoachIdentityFields
          photoUrl={photoUrl}
          setPhotoUrl={setPhotoUrl}
          name={name}
          setName={setName}
          specialty={specialty}
          setSpecialty={setSpecialty}
          category={category}
          setCategory={setCategory}
          bio={bio}
          setBio={setBio}
        />

        <CoachPricingFields
          sessionPrice={sessionPrice}
          setSessionPrice={setSessionPrice}
          monthlyPackagePrice={monthlyPackagePrice}
          setMonthlyPackagePrice={setMonthlyPackagePrice}
          vipPackagePrice={vipPackagePrice}
          setVipPackagePrice={setVipPackagePrice}
          pkgRows={pkgRows}
          updatePkg={updatePkg}
        />

        <CoachContactSocialFields
          phone={phone}
          setPhone={setPhone}
          email={email}
          setEmail={setEmail}
          instagram={instagram}
          setInstagram={setInstagram}
          telegram={telegram}
          setTelegram={setTelegram}
          whatsapp={whatsapp}
          setWhatsapp={setWhatsapp}
          bale={bale}
          setBale={setBale}
          experienceYears={experienceYears}
          setExperienceYears={setExperienceYears}
          classesCount={classesCount}
          setClassesCount={setClassesCount}
          joinDate={joinDate}
          setJoinDate={setJoinDate}
        />

        <CoachContentFields
          services={services}
          setServices={setServices}
          galleryText={galleryText}
          setGalleryText={setGalleryText}
          galleryPreview={galleryPreview}
          certificatesText={certificatesText}
          setCertificatesText={setCertificatesText}
          certificatesPreview={certificatesPreview}
        />

        <CoachLimitsFields
          maxCapacity={maxCapacity}
          setMaxCapacity={setMaxCapacity}
          commissionPct={commissionPct}
          setCommissionPct={setCommissionPct}
          showInDedicatedSheet={showInDedicatedSheet}
          setShowInDedicatedSheet={setShowInDedicatedSheet}
        />

        <CoachSheetActions submitting={submitting} isEditing={isEditing} close={close} />
      </form>
    </div>
  )
}