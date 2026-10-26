import React from 'react'
import PageHeader from '../../../../components/ui/PageHeader.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { t, tn } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'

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

  const headerActions = (
    <div className="flex items-center gap-1 sm:gap-1.5 flex-none shrink-0">
      {photosCount >= 2 && (
        <button
          type="button"
          onClick={onToggleCompare}
          className={`iconbtn cursor-pointer transition-all active:scale-95 ${
            comparing ? 'bg-emerald-600 text-white border-emerald-600/30' : ''
          }`}
          title={comparing ? t('Cancel') : (isFa ? 'مقایسه هوشمند' : t('Compare'))}
          aria-label={comparing ? t('Cancel') : (isFa ? 'مقایسه هوشمند' : t('Compare'))}
        >
          <Icon name={comparing ? 'xmark' : 'repeat'} style={{ fontSize: 14 }} />
        </button>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={onFastUpload}
        className="iconbtn bg-blue-600 hover:bg-blue-500 text-white border-blue-600/30 cursor-pointer shadow-xs disabled:opacity-50 transition-all active:scale-95"
        title={isFa ? 'ثبت سریع عکس جدید' : 'Add new progress photo'}
        aria-label={isFa ? 'ثبت سریع عکس جدید' : 'Add new progress photo'}
      >
        <Icon name="camera" style={{ fontSize: 15 }} />
      </button>
    </div>
  )

  return (
    <PageHeader
      title={isFa ? 'تصاویر پیشرفت بدنی' : t('Progress photos')}
      subtitle={subtitle}
      icon="person"
      iconColor="mint"
      onBack={onBack}
      onShare={onShare}
      shareTitle={isFa ? 'اشتراک‌گذاری کارنامه تصاویر پیشرفت' : 'Share progress photos'}
      onInfo={onInfo}
      infoTitle={isFa ? 'راهنمای ثبت تصاویر پیشرفت فیزیکی' : 'Progress photography guide'}
      actions={headerActions}
    />
  )
}
