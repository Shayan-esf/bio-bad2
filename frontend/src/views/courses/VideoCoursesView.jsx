import { useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoModal from '@shared/ui/PageInfoModal.jsx'
import VideoCourseCard from '@domains/video-courses/components/VideoCourseCard.jsx'
import { upcomingVideoCourses } from '@domains/video-courses/lib/upcoming-courses.js'

export default function VideoCoursesView() {
  const isFa = baseLang(getLang()) === 'fa'
  const [showInfo, setShowInfo] = useState(false)

  return (
    <div className="narrow pb-20 text-start" dir="rtl">
      <PageHeader
        title="دوره‌های ویدیویی"
        subtitle="آموزش‌های ویدیویی مربی‌ها"
        icon="video"
        iconColor="blue"
        backTo="/home"
        onInfo={() => setShowInfo(true)}
        infoTitle={isFa ? 'راهنمای دوره‌های ویدیویی' : 'Video courses guide'}
      />

      <section className="mt-7 space-y-3">
        <div className="grid gap-4">
          {upcomingVideoCourses.map(course => (
            <VideoCourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>
      <PageInfoModal
        isOpen={showInfo}
        onClose={() => setShowInfo(false)}
        title={isFa ? 'راهنمای دوره‌های ویدیویی' : 'About video courses'}
        subtitle={isFa ? 'دوره‌ها را ببین، جزئیات را بخوان و متناسب با هدفت انتخاب کن.' : 'Explore course details and choose what fits your goals.'}
        icon="video"
        tone="blue"
        isFa={isFa}
        sections={isFa ? [
          { icon: 'play', title: 'انتخاب دوره', description: 'هر کارت، موضوع و اطلاعات اصلی دوره را نشان می‌دهد. برای دیدن توضیحات، جلسات و شرایط دسترسی، دوره را باز کن.' },
          { icon: 'list', title: 'جلسه‌ها و دسترسی', description: 'تعداد جلسه‌ها و رایگان یا پولی بودن دوره را در جزئیات بررسی کن؛ شرایط هر دوره ممکن است متفاوت باشد.' },
          { icon: 'bookmark', title: 'پیش‌روی با برنامه', description: 'جلسه‌ها را به ترتیب پیشنهادی دنبال کن و توضیحات مربی را پیش از اجرای تمرین بخوان.' },
        ] : [
          { icon: 'play', title: 'Choose a course', description: 'Open a course to review its description, sessions, and access details.' },
          { icon: 'list', title: 'Sessions and access', description: 'Check the session count and whether a course is free or paid. Access terms can vary by course.' },
          { icon: 'bookmark', title: 'Follow the plan', description: 'Work through sessions in the suggested order and read the coach’s notes before training.' },
        ]}
      />
    </div>
  )
}
