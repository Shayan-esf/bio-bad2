import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@shared/ui'
import PageInfoModal from '@shared/ui/PageInfoModal.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  getGuidedProgramCollection,
  ProgramVisualCard,
} from '@domains/today/index.js'

/**
 * Full-page program catalog for non-gym guided collections:
 * - `/home-programs` ("کششی و تمرین در خانه")
 * - `/pain-relief` ("تسکین درد")
 */
export default function GuidedProgramsView({ collectionId = 'home-stretch' }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const isPainRelief = collectionId === 'pain-relief'
  const [showInfo, setShowInfo] = useState(false)

  const collection = useMemo(() => getGuidedProgramCollection(collectionId), [collectionId])

  return (
    <div className="narrow pb-28" dir="rtl">
      <PageHeader
        title={isFa ? collection.titleFa : collection.titleEn}
        subtitle={isFa ? collection.subtitleFa : collection.subtitleEn}
        icon={collection.headerIcon}
        iconColor={collection.headerTone}
        iconSize="lg"
        onBack={() => nav('/home')}
        onInfo={() => setShowInfo(true)}
        infoTitle={isFa ? `راهنمای ${collection.titleFa}` : `${collection.titleEn} guide`}
      />

      <div className="flex flex-col gap-4">
        {collection.programs.map(program => (
          <ProgramVisualCard key={program.id} program={program} onSelect={program => nav(`${collection.route}/${program.id}`)} />
        ))}
      </div>

      <PageInfoModal
        isOpen={showInfo}
        onClose={() => setShowInfo(false)}
        title={isFa ? `راهنمای ${collection.titleFa}` : `About ${collection.titleEn}`}
        subtitle={isFa ? collection.subtitleFa : collection.subtitleEn}
        icon={collection.headerIcon}
        tone={collection.headerTone}
        isFa={isFa}
        sections={isPainRelief ? (isFa ? [
          { icon: 'activity', title: 'انتخاب ناحیه', description: 'برنامه‌ها را بر اساس ناحیهٔ بدن و نوع حرکت مرور کن و مورد متناسب با شرایطت را انتخاب کن.' },
          { icon: 'clock', title: 'اجرای آرام و کنترل‌شده', description: 'حرکت‌ها را در دامنهٔ راحت و بدون فشار انجام بده؛ اگر درد بیشتر شد یا علامت تازه‌ای داشتی، تمرین را متوقف کن.' },
          { icon: 'heart', title: 'محدودهٔ کاربرد', description: 'این برنامه‌ها برای راهنمایی عمومی حرکت هستند و جای ارزیابی یا درمان تخصصی را نمی‌گیرند.' },
        ] : [
          { icon: 'activity', title: 'Choose an area', description: 'Browse by body area and movement type, then select a routine that suits your situation.' },
          { icon: 'clock', title: 'Move gently', description: 'Stay within a comfortable range and avoid forcing a movement. Stop if pain worsens or new symptoms appear.' },
          { icon: 'heart', title: 'Scope', description: 'These programs provide general movement guidance and do not replace professional assessment or care.' },
        ]) : (isFa ? [
          { icon: 'list', title: 'انتخاب برنامه', description: 'برنامه‌ها را بر اساس هدف و سطح موردنظر مرور کن؛ کارت هر برنامه خلاصه‌ای از محتوای آن دارد.' },
          { icon: 'dumbbell', title: 'وسایل و سطح تمرین', description: 'پیش از شروع، نیاز به وسیله و توضیحات حرکات را بررسی کن و گزینه‌ای متناسب با فضای در دسترس انتخاب کن.' },
          { icon: 'clock', title: 'پیش‌روی تدریجی', description: 'با زمان و شدت مناسب خودت شروع کن و با حفظ فرم صحیح، حجم تمرین را کم‌کم افزایش بده.' },
        ] : [
          { icon: 'list', title: 'Choose a program', description: 'Browse by goal and level. Each card gives you a quick overview of the program.' },
          { icon: 'dumbbell', title: 'Equipment and level', description: 'Review equipment needs and exercise notes before choosing a routine that fits your space.' },
          { icon: 'clock', title: 'Progress gradually', description: 'Start at a manageable duration and intensity, then build up while keeping good form.' },
        ])}
      />
    </div>
  )
}
