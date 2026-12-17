import React from 'react'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ProgressPhotosHeader({
  photosCount = 0,
  comparing = false,
  onToggleCompare,
  onBack,
  onShare,
  onInfo,
  onFastUpload,
  isFa = true,
  busy = false,
}) {
  const subtitle = isFa
    ? `${toPersianDigits(photosCount)} عکس ثبت‌شده در آرشیو`
    : tn('{0} photo recorded', '{0} photos recorded', photosCount)

  const headerActions = photosCount >= 2 ? (
    <div className="flex items-center gap-1 sm:gap-1.5 flex-none shrink-0">
      <button
        type="button"
        onClick={onToggleCompare}
        className={`iconbtn cursor-pointer transition-all active:scale-95 ${
          comparing ? 'bg-orange-600 text-white border-orange-600/30' : ''
        }`}
        title={comparing ? t('Cancel') : (isFa ? 'مقایسه هوشمند' : t('Compare'))}
        aria-label={comparing ? t('Cancel') : (isFa ? 'مقایسه هوشمند' : t('Compare'))}
      >
        <Icon name={comparing ? 'xmark' : 'repeat'} style={{ fontSize: 14 }} />
      </button>
    </div>
  ) : null

  return (
    <PageHeader
      title={isFa ? 'تصاویر پیشرفت بدنی' : t('Progress photos')}
      subtitle={subtitle}
      icon="person"
      iconColor="purple"
      heroImage="hero-progress-photos.webp"
      onBack={onBack}
      onShare={onShare}
      shareTitle={isFa ? 'اشتراک‌گذاری کارنامه تصاویر پیشرفت' : 'Share progress photos'}
      onInfo={onInfo}
      infoTitle={isFa ? 'راهنمای ثبت تصاویر پیشرفت فیزیکی' : 'Progress photography guide'}
      actions={headerActions}
    />
  )
}
