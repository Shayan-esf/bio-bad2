import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { loadOfWeeklyPlan } from '@domains/exercises/lib/muscles.js'
import MuscleExplorer from '@domains/exercises/components/MuscleExplorer.jsx'
import { exerciseDetailSheet, addToRoutineSheet } from '@app/sheets.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'

export default function Muscles() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()

  const buildMusclesShareCard = () => {
    const load = loadOfWeeklyPlan(S) || {}
    const entries = Object.entries(load).filter(([, v]) => Number(v) > 0)
    const totalSets = Math.round(entries.reduce((sum, [, v]) => sum + Number(v), 0))
    const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
    return {
      kind: 'muscles',
      scope: 'muscles',
      statKey: 'muscles',
      isFa,
      themeId: 'performance',
      eyebrow: isFa ? 'آناتومی و گروه‌های عضلانی' : 'Muscle Explorer',
      title: isFa ? 'پوشش عضلانی برنامه من' : 'My Muscle Coverage',
      subtitle: isFa ? 'توزیع حجم تمرینی در گروه‌های عضلانی' : 'Weekly muscle volume distribution',
      hero: {
        label: isFa ? 'عضلات هدف در برنامه' : 'Targeted muscles',
        value: num(entries.length),
        unit: isFa ? 'گروه عضلانی' : 'muscles',
        caption: isFa ? `مجموع ${num(totalSets)} ست هفتگی برنامه‌ریزی‌شده` : `${totalSets} planned weekly sets`,
        trend: entries.length > 0 ? 'up' : 'flat',
      },
      metrics: [
        { label: isFa ? 'ست هفتگی' : 'Weekly sets', value: num(totalSets), sub: isFa ? 'ست' : 'sets', tone: 'accent' },
        { label: isFa ? 'روتین‌ها' : 'Routines', value: num((S?.routines || []).length), sub: isFa ? 'برنامه' : 'routines', tone: 'info' },
      ],
      quote: isFa ? 'شناخت دقیق آناتومی عضلات، کیفیت انتخاب تمرین و تقارن بدنی را چند برابر می‌کند.' : 'Knowing muscle anatomy sharpens exercise selection and symmetry.',
      hashtags: isFa ? ['#آناتومی_عضلات', '#بدنسازی', '#بیوپاد'] : ['#MuscleAnatomy', '#BioPad'],
    }
  }

  return <>
    <PageHeader
      title={t('Explore muscles')}
      subtitle={t('Choose a muscle to see exercises that train it.')}
      icon="figureStrength"
      iconColor="blue"
      onBack={() => nav('/library')}
      onInfo={() => setShowInfoDialog(true)}
      infoTitle={isFa ? 'راهنمای کاوشگر عضلات و آناتومی' : 'Muscle explorer guide'}
      onShare={() => share.open(buildMusclesShareCard())}
      shareTitle={isFa ? 'اشتراک‌گذاری پوشش عضلانی' : 'Share muscle coverage'}
    />

    <MuscleExplorer onDetail={exerciseDetailSheet} onPlan={addToRoutineSheet} />

    <PageInfoDialog
      isOpen={showInfoDialog}
      onClose={() => setShowInfoDialog(false)}
      isFa={isFa}
      icon="figureStrength"
      tone="blue"
      category={isFa ? 'آناتومی حرکتی' : 'Exercise Anatomy'}
      title={isFa ? 'راهنمای کاوشگر عضلات و انتخاب حرکت' : 'Muscle Explorer Guide'}
      bannerTitle={isFa ? 'عضله اصلی در برابر عضله کمکی:' : 'Primary vs. Synergist Muscles:'}
      bannerText={isFa
        ? 'با لمس هر ناحیه روی نقشه بدن، حرکات اختصاصی آن عضله را ببینید و مستقیماً به برنامه تمرینی خود اضافه کنید تا هیچ گروه عضلانی جا نماند.'
        : 'Tap any muscle region on the anatomy map to discover targeted exercises and add them straight to your routine.'}
      pillars={isFa ? [
        {
          tone: 'blue',
          icon: 'figureStrength',
          tag: 'تقارن',
          title: 'توازن کششی و فشاری (Push / Pull)',
          desc: 'برای پیشگیری از آسیب شانه و کمر، حجم حرکات کششی (پشت، همسترینگ) را متناسب با حرکات فشاری (سینه، چهارسر) تنظیم کنید.',
          chips: ['تعادل Push/Pull', 'پیشگیری از آسیب', 'انتخاب هدفمند'],
        },
      ] : [
        {
          tone: 'blue',
          icon: 'figureStrength',
          tag: 'Symmetry',
          title: 'Balance Push & Pull Volume',
          desc: 'Match pushing and pulling volume across upper and lower body to build balanced strength and protect joints.',
          chips: ['Push/Pull balance', 'Joint health', 'Smart selection'],
        },
      ]}
    />

    <ShareCardStudio {...share.studioProps} />
  </>
}
