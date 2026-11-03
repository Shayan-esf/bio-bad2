import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'

export default function CalorieCounterHeader({
  nav,
  setShowShareDialog,
  setShowInfoDialog,
  setActiveFlow,
}) {
  return (
    <>
    {/* Top Header */}
    <PageHeader
      title="کالری‌شمار و متابولیسم"
      subtitle="پایش هوشمند درشت‌مغذی‌ها، تعادل انرژی و آب روزانه"
      icon="apple"
      iconColor="emerald"
      iconSize="lg"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
      onShare={() => setShowShareDialog(true)}
      shareTitle="اشتراک‌گذاری خلاصه کالری"
      onInfo={() => setShowInfoDialog(true)}
      infoTitle="راهنمای علمی و اطلاعات کالری‌شمار"
      actions={
        <button
          type="button"
          onClick={() => setActiveFlow('goals')}
          className="iconbtn"
          title="تنظیمات اهداف و بیومتریک"
        >
          <Icon name="sliders" style={{ fontSize: 16 }} />
        </button>
      }
    />
    </>
  )
}