import React from 'react'
import ComposeBasics from './ComposeBasics.jsx'
import ComposeSchedule from './ComposeSchedule.jsx'
import ComposeDelivery from './ComposeDelivery.jsx'

export default function AnnouncementComposeForm({
  title,
  setTitle,
  content,
  setContent,
  category,
  setCategory,
  priority,
  setPriority,
  displayMode,
  setDisplayMode,
  targetAudience,
  setTargetAudience,
  schedulePreset,
  setSchedulePreset,
  customExpiresAt,
  setCustomExpiresAt,
  ctaText,
  setCtaText,
  ctaUrl,
  setCtaUrl,
  sendPush,
  setSendPush,
  canSendPush,
  pushControls,
  submitting,
  handleCreate,
  audienceLabels,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>ایجاد اعلان و ارسال وب‌پوش جدید</h3>
        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>همه فیلدهای مهم دارای استیت بصری اختصاصی هستند</span>
      </div>

      <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <ComposeBasics
          title={title}
          setTitle={setTitle}
          content={content}
          setContent={setContent}
          category={category}
          setCategory={setCategory}
          priority={priority}
          setPriority={setPriority}
          displayMode={displayMode}
          setDisplayMode={setDisplayMode}
          targetAudience={targetAudience}
          setTargetAudience={setTargetAudience}
        />

        <ComposeSchedule
          schedulePreset={schedulePreset}
          setSchedulePreset={setSchedulePreset}
          customExpiresAt={customExpiresAt}
          setCustomExpiresAt={setCustomExpiresAt}
        />

        <ComposeDelivery
          ctaText={ctaText}
          setCtaText={setCtaText}
          ctaUrl={ctaUrl}
          setCtaUrl={setCtaUrl}
          sendPush={sendPush}
          setSendPush={setSendPush}
          canSendPush={canSendPush}
          pushControls={pushControls}
          category={category}
          audienceLabels={audienceLabels}
          targetAudience={targetAudience}
          submitting={submitting}
        />
      </form>
    </div>
  )
}