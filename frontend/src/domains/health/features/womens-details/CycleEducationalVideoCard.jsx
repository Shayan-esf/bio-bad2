import { useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { womensAsset } from '../../lib/womens/womens-model.js'

/**
 * CycleEducationalVideoCard
 * Matches Delband's SleepDetailVideoCard using the real walking-trail-video.jpg thumbnail.
 */
export default function CycleEducationalVideoCard({
  title = 'چرا شدت تمرین را باید با فاز چرخه تنظیم کرد؟',
  duration = '۶ دقیقه'
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden text-start mb-4">
      {/* Video Thumbnail Banner */}
      <div
        onClick={() => setIsPlaying(true)}
        className="relative h-40 bg-slate-900 flex items-center justify-center cursor-pointer group overflow-hidden"
      >
        <img
          src={womensAsset('walking-trail-video.jpg')}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-black/10" />

        {/* Play Button */}
        <div className="w-12 h-12 rounded-full bg-white/92 text-[#FF4D6D] flex items-center justify-center shadow-lg group-hover:scale-110 active:scale-95 transition-all z-10">
          <Icon name="play" size={20} className="ms-0.5" />
        </div>

        {/* Duration badge */}
        <div className="absolute bottom-2.5 end-3 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white z-10">
          {duration}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="text-[10px] font-extrabold text-[#FF4D6D] bg-[#FFE4E8] dark:bg-rose-950/40 px-2 py-0.5 rounded-md">
            {isFa ? 'ویدیو آموزشی' : 'Video Guide'}
          </span>
          <span className="text-[10px] text-[#777677] dark:text-slate-400">
            {isFa ? 'فیزیولوژی ورزشی بانوان' : "Women's Sports Physiology"}
          </span>
        </div>

        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white leading-snug m-0 mb-1.5">
          {title}
        </h4>

        <p className="text-[11px] text-[#777677] dark:text-slate-400 leading-relaxed m-0">
          {isFa
            ? 'هماهنگ کردن تمرین قدرتی با استروژن بالا در نیمه اول و محافظت از مفاصل و ریکاوری در نیمه دوم چرخه.'
            : 'Aligning training load with hormonal phases for better recovery and performance.'}
        </p>
      </div>

      {/* Video Modal Player */}
      {isPlaying && (
        <div
          onClick={() => setIsPlaying(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[28px] overflow-hidden shadow-2xl text-start"
          >
            <div className="p-3.5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
              <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white">
                {title}
              </span>
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
              >
                <Icon name="x" size={14} />
              </button>
            </div>

            <div className="relative aspect-video bg-black flex items-center justify-center text-white text-center overflow-hidden">
              <img
                src={womensAsset('walking-trail-video.jpg')}
                alt={title}
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div className="relative z-10 p-4">
                <Icon name="play" size={32} className="text-white mx-auto mb-2" />
                <p className="text-[12px] font-bold m-0">
                  {isFa ? 'پیش‌نمایش ویدیوی آموزشی چرخه' : 'Cycle training video preview'}
                </p>
                <span className="text-[10px] text-white/80 mt-1 block">
                  {isFa ? 'فصل اول: هورمون‌های استروژن و تنظیم فشار تمرین' : 'Chapter 1: Estrogen & training load'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 text-center">
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-white text-[11px] font-bold cursor-pointer"
              >
                {isFa ? 'بستن' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
