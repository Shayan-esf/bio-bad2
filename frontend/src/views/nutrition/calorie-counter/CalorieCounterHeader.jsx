import PageHeader from '@shared/ui/PageHeader.jsx'

export default function CalorieCounterHeader({
  nav,
  setShowShareDialog,
  setShowInfoDialog,
}) {
  return (
    <PageHeader
      title="کالری‌شمار و متابولیسم"
      subtitle="پایش درشت‌مغذی‌ها، تعادل انرژی و آب روزانه"
      icon="apple"
      iconColor="emerald"
      iconSize="lg"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
      onShare={() => setShowShareDialog(true)}
      shareTitle="اشتراک‌گذاری خلاصه کالری"
      onInfo={() => setShowInfoDialog(true)}
      infoTitle="راهنمای علمی و اطلاعات کالری‌شمار"
    />
  )
}
