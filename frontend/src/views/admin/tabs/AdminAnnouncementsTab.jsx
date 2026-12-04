import React from 'react'
import AnnouncementPreviewCard from './AnnouncementPreviewCard.jsx'
import { useAnnouncementsFeed } from './announcements/useAnnouncementsFeed.js'
import { useAnnouncementDraft } from './announcements/useAnnouncementDraft.js'
import { categoryMeta, displayModeLabels, audienceLabels } from './announcements/announcement-labels.js'
import AnnouncementIntroBanner from './announcements/AnnouncementIntroBanner.jsx'
import AnnouncementComposeForm from './announcements/AnnouncementComposeForm.jsx'
import AnnouncementListPanel from './announcements/AnnouncementListPanel.jsx'

export default function AdminAnnouncementsTab() {
  const { toast, announcements, loading, loadAnnouncements, handleDelete, workout } = useAnnouncementsFeed()
  const {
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
    canSendPush,
    pushAt, setPushAt, pushFeedback, pushChecking, inspectPush,
    setSendPush,
    submitting,
    previewExpanded,
    setPreviewExpanded,
    previewDismissed,
    setPreviewDismissed,
    handleCreate,
  } = useAnnouncementDraft({ toast, loadAnnouncements })

  const activeCategory = categoryMeta[category] || categoryMeta.update

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Intro Banner */}
      <AnnouncementIntroBanner />
      <section className="card p-4" aria-label="گزارش یادآوری تمرین">
        <h3 className="font-bold">یادآوری تمرین · ۳۰ روز گذشته</h3>
        <p className="text-sm text-[var(--label-2)]">
          {new Intl.NumberFormat('fa-IR').format(workout.opened || 0)} بازشدن · {new Intl.NumberFormat('fa-IR').format(workout.started || 0)} شروع مستقیم · {new Intl.NumberFormat('fa-IR').format(workout.snoozed || 0)} تعویق
        </p>
      </section>

      <div className="adm-desktop-grid">
        {/* Column 1: Compose Form */}
        <div className="adm-col-main">
          <AnnouncementComposeForm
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
            schedulePreset={schedulePreset}
            setSchedulePreset={setSchedulePreset}
            customExpiresAt={customExpiresAt}
            setCustomExpiresAt={setCustomExpiresAt}
            ctaText={ctaText}
            setCtaText={setCtaText}
            ctaUrl={ctaUrl}
            setCtaUrl={setCtaUrl}
            sendPush={sendPush}
            canSendPush={canSendPush}
            pushControls={{ pushAt, setPushAt, pushFeedback, pushChecking, inspectPush }}
            setSendPush={setSendPush}
            submitting={submitting}
            handleCreate={handleCreate}
            audienceLabels={audienceLabels}
          />
        </div>

        {/* Column 2: Live Preview & Active Announcements */}
        <div className="adm-col-side">
          {/* Live Preview Card */}
            <AnnouncementPreviewCard
              title={title}
              content={content}
              priority={priority}
              displayMode={displayMode}
              targetAudience={targetAudience}
              ctaText={ctaText}
              activeCategory={activeCategory}
              displayModeLabels={displayModeLabels}
              audienceLabels={audienceLabels}
              previewExpanded={previewExpanded}
              setPreviewExpanded={setPreviewExpanded}
              previewDismissed={previewDismissed}
              setPreviewDismissed={setPreviewDismissed}
            />

          {/* List of Previous Announcements */}
          <AnnouncementListPanel
            announcements={announcements}
            loading={loading}
            loadAnnouncements={loadAnnouncements}
            handleDelete={handleDelete}
            onCancelPush={id => handleDelete(id, true)}
            categoryMeta={categoryMeta}
            displayModeLabels={displayModeLabels}
            audienceLabels={audienceLabels}
          />
        </div>
      </div>
    </div>
  )
}
