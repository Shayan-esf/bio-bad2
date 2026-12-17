import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { manageMeasurementsSheet } from './measurement-sheets.jsx'

export default function MeasurementsHeader({ nav, isFa, setShowShareDialog, setShowInfoDialog }) {
  return (
    <>
    <PageHeader
      title={t('Body measurements')}
      subtitle={t('Circumference & composition')}
      icon="ruler"
      iconColor="blue"
      heroImage="hero-measurements.webp"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
      onShare={() => setShowShareDialog(true)}
      shareTitle={isFa ? 'اشتراک‌گذاری کارنامه سایز' : 'Share measurements'}
      onInfo={() => setShowInfoDialog(true)}
      infoTitle={isFa ? 'راهنمای علمی سایزگیری و ابعاد بدنی' : 'Measurements & symmetry guide'}
      actions={
        <button
          type="button"
          className="iconbtn"
          onClick={manageMeasurementsSheet}
          aria-label={t('Choose measurements')}
          title={t('Choose measurements')}
        >
          <Icon name="gear" />
        </button>
      }
    />
    </>
  )
}