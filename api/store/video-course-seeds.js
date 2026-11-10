/* Sample video course: one ready-made course the member catalog, the coach studio and the admin
   console can show on a fresh instance, so the card and the detail screen are never an empty
   state. It is handed to the first seeded coach (c_1, استاد علی امینی) and seeded once by id:
   after that the store is the admin's, and a deleted sample is not put back on the next boot.

   The media are public sample clips, not fitness footage — this exists to be looked at and then
   edited or deleted from the admin console. */

const SEED_VERSION = 1

const SAMPLE_COACH_ID = 'c_1'
const SAMPLE_COACH_NAME = 'استاد علی امینی'
const SAMPLE_COACH_PHOTO = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80'

const SAMPLE_VIDEO = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'

const SAMPLE_COURSES = [
  {
    id: 'vc_sample_1',
    title: 'دوره نمونه: فرم صحیح حرکات پایه',
    subtitle: 'یک دوره کوتاه نمونه برای دیدن کارت آموزش ویدیویی، جلسات و صفحه جزئیات',
    description:
      'این دوره فقط برای آزمایش است. سه جلسه کوتاه دارد تا کارت دوره، پخش‌کننده ویدیو و ' +
      'دسترسی رایگان در صفحه جزئیات بررسی شود. از پنل مدیریت می‌توانید آن را ویرایش یا حذف کنید.',
    badge: 'نمونه',
    category: 'strength',
    categoryLabel: 'تمرین قدرتی',
    level: 'مقدماتی',
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70',
    introVideoUrl: SAMPLE_VIDEO,
    price: 0,
    coachId: SAMPLE_COACH_ID,
    coachName: SAMPLE_COACH_NAME,
    coachPhoto: SAMPLE_COACH_PHOTO,
    accentColor: '#8b5cf6',
    tags: ['نمونه', 'فرم صحیح', 'مقدماتی'],
    highlights: [
      'سه جلسه کوتاه و رایگان برای آشنایی با ساختار دوره',
      'مناسب برای بررسی کارت آموزش ویدیویی و پخش‌کننده',
      'قابل ویرایش یا حذف از پنل مدیریت',
    ],
    faqs: [
      { q: 'این دوره واقعی است؟', a: 'نه؛ یک نمونه برای تست نمایش کارت و صفحه دوره است.' },
      { q: 'برای دیدن آن باید خرید کنم؟', a: 'خیر، رایگان است و همه جلسات بدون خرید باز می‌شوند.' },
    ],
    sessions: [
      {
        id: 'vs_sample_1',
        title: 'معرفی دوره و تجهیزات',
        description: 'یک مرور کوتاه بر هدف دوره و تجهیزات لازم.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: false,
      },
      {
        id: 'vs_sample_2',
        title: 'گرم‌کردن و آماده‌سازی مفاصل',
        description: 'گرم‌کردن کوتاه پیش از تمرین قدرتی.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: false,
      },
      {
        id: 'vs_sample_3',
        title: 'فرم صحیح اسکوات',
        description: 'نکات کلیدی فرم صحیح اسکوات در چند ثانیه.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: false,
      },
    ],
    buyersCount: 0,
    active: true,
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
  },
]

export function createSampleVideoCourseSeeds({ db, saveDb }) {
  function ensureSampleVideoCourses() {
    db.videoCourses = db.videoCourses || []
    // A version marker, the way the gym seed has one: an admin who deleted the sample keeps it gone.
    if ((Number(db.videoCourseSeed) || 0) >= SEED_VERSION) return 0

    const coach = (db.coaches || []).find(c => c && c.id === SAMPLE_COACH_ID)
    let added = 0
    for (const seed of SAMPLE_COURSES) {
      if (db.videoCourses.some(c => c && c.id === seed.id)) continue
      db.videoCourses.push({
        ...structuredClone(seed),
        coachName: coach?.name || seed.coachName,
        coachPhoto: coach?.photoUrl || seed.coachPhoto,
      })
      added++
    }

    db.videoCourseSeed = SEED_VERSION
    if (added > 0) saveDb()
    return added
  }

  return { ensureSampleVideoCourses }
}
