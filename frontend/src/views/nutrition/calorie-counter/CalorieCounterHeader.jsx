import PageHeader from '@shared/ui/PageHeader.jsx'

export default function CalorieCounterHeader({
  nav,
  setShowShareDialog,
  setShowInfoDialog,
}) {
  return (
    <PageHeader
      title="کالری‌شمار"
      subtitle="درشت‌مغذی‌ها و انرژی روزانه"
      icon="apple"
      iconColor="emerald"
      iconSize="lg"
      heroImage="hero-calories.webp"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
      onShare={() => setShowShareDialog(true)}
      shareTitle="اشتراک‌گذاری خلاصه کالری"
      onInfo={() => setShowInfoDialog(true)}
      infoTitle="راهنمای علمی و اطلاعات کالری‌شمار"
    />
  )
}
