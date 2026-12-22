import { t } from '@shared/lib/i18n/i18n.js'
import PageHeader from '@shared/ui/PageHeader.jsx'

export default function MeasurementsHeader({ nav, isFa, setShowShareDialog, setShowInfoDialog }) {
  return (
    <PageHeader
      title={isFa ? 'سایز بدن' : t('Body measurements')}
      subtitle={t('Circumference & composition')}
      icon="ruler"
      iconColor="blue"
      heroImage="hero-measurements.webp"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
      onShare={() => setShowShareDialog(true)}
      shareTitle={t("Share measurements")}
      onInfo={() => setShowInfoDialog(true)}
      infoTitle={t("Measurements & symmetry guide")}
    />
  )
}