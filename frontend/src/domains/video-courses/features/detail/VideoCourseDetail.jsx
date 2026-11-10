import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CourseHero from './CourseHero.jsx'
import CourseSessions from './CourseSessions.jsx'
import CourseFaq from './CourseFaq.jsx'
import CoursePurchase from './CoursePurchase.jsx'
import SessionPlayer from './SessionPlayer.jsx'

function ChannelCard({ course }) {
  const accent = course.accentColor || 'var(--purple)'
  return (
    <section className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
      {course.coachPhoto ? (
        <img src={course.coachPhoto} alt="" className="h-11 w-11 shrink-0 rounded-2xl object-cover" loading="lazy" />
      ) : (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" style={{ backgroundColor: `${accent}1f`, color: accent }}>
          <Icon name="video" size={19} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-[9.5px] font-bold text-[var(--label-3)]">کانال دوره</div>
        <div className="truncate text-[12px] font-black text-[var(--label)]">{course.coachName || 'کانال رسمی بیوپاد'}</div>
        <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
          {course.coachId ? 'دوره‌های اختصاصی این مربی' : 'محتوای تولیدشده توسط تیم بیوپاد'}
        </div>
      </div>
      {course.coachId && (
        <Link
          to={`/coaches/${course.coachId}/courses`}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border)] px-2.5 py-2 text-[10px] font-black text-[var(--label)]"
        >
          <span>همه دوره‌ها</span>
          <Icon name="chevronLeft" size={11} />
        </Link>
      )}
    </section>
  )
}

export default function VideoCourseDetail({ course, onChanged }) {
  const [playing, setPlaying] = useState(null)
  const [purchaseSignal, setPurchaseSignal] = useState(0)
  const highlights = Array.isArray(course.highlights) ? course.highlights : []
  const tags = Array.isArray(course.tags) ? course.tags : []

  return (
    <div className="narrow text-start" dir="rtl">
      <CourseHero
        course={course}
        onPlayIntro={() => setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })}
      />

      <div className="mt-4 space-y-3.5 pb-32">
        {(tags.length > 0 || highlights.length > 0) && (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
            {highlights.length > 0 && (
              <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                {highlights.map(item => (
                  <li key={item} className="flex items-start gap-1.5 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
                    <Icon name="checkCircle" size={13} className="mt-0.5 shrink-0 text-[var(--green)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            {tags.length > 0 && (
              <div className={`flex flex-wrap gap-1.5 ${highlights.length ? 'mt-3 border-t border-[var(--border)] pt-3' : ''}`}>
                {tags.map(tag => (
                  <span key={tag} className="rounded-full bg-[var(--surface-2)] px-2 py-1 text-[9.5px] font-bold text-[var(--label-2)]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        <ChannelCard course={course} />

        {course.description && (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
            <h2 className="m-0 mb-2 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
              <Icon name="note" size={14} className="text-[var(--purple)]" />
              <span>توضیحات دوره</span>
            </h2>
            <p className="m-0 whitespace-pre-line text-[11px] font-bold leading-7 text-[var(--label-2)]">{course.description}</p>
          </section>
        )}

        <CourseSessions
          sessions={course.sessions}
          onPlay={session => setPlaying(session)}
          onLocked={() => setPurchaseSignal(n => n + 1)}
        />

        <CourseFaq faqs={course.faqs} />
      </div>

      <CoursePurchase course={course} onChanged={onChanged} openSignal={purchaseSignal} />

      {playing && (
        <SessionPlayer session={playing} poster={course.coverImage} onClose={() => setPlaying(null)} />
      )}
    </div>
  )
}
