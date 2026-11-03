import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { PHOTO_FADE, initialsOf } from './coach-profile-model.js'

export function CoachProfileHero({ coach, isFa, isCurrent, pendingHere, actions, heroPhoto, photoBroken, setPhotoBroken, specialtyChips, handleShare }) {
  return <>
      {/* Hero — the coach's own photo is the cover, never a generic avatar */}
      <div className="relative rounded-[26px] overflow-hidden border border-[var(--sep)] shadow-md bg-[var(--surface)]">
        <div className="relative h-72 sm:h-80">
          {heroPhoto && !photoBroken ? (
            <img
              src={heroPhoto}
              alt={coach.name}
              onError={() => setPhotoBroken(true)}
              className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
              style={PHOTO_FADE}
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 flex items-center justify-center"
              style={PHOTO_FADE}
            >
              <span className="text-6xl font-black tracking-widest text-white/25">{initialsOf(coach.name)}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" style={PHOTO_FADE} />

          {isCurrent ? (
            <span className="absolute top-3 start-3 text-[9.5px] font-black px-2.5 py-1 rounded-full bg-emerald-600/90 text-white shadow-md backdrop-blur-md border border-white/15 inline-flex items-center gap-1">
              <Icon name="checkCircle" size={10} />
              {isFa ? 'مربی اختصاصی شما' : 'Your coach'}
            </span>
          ) : pendingHere ? (
            <span className="absolute top-3 start-3 text-[9.5px] font-black px-2.5 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
              <Icon name="hourglass" size={10} />
              {isFa ? 'درخواست در انتظار تایید' : 'Request pending'}
            </span>
          ) : (
            <span className="absolute top-3 start-3 text-[9.5px] font-black px-2.5 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
              <Icon name="shield" size={10} />
              {isFa ? 'مربی رسمی فدراسیون' : 'Certified coach'}
            </span>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label={isFa ? 'اشتراک‌گذاری پروفایل مربی' : 'Share coach profile'}
            className="absolute top-3 end-3 w-9 h-9 rounded-full bg-black/35 text-white border border-white/15 backdrop-blur-md flex items-center justify-center cursor-pointer hover:bg-black/55 active:scale-95 transition-all"
          >
            <Icon name="share" size={16} />
          </button>

          <div className="absolute bottom-8 inset-x-4 text-white min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xl sm:text-2xl font-black truncate drop-shadow-sm">{coach.name}</span>
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-black shadow-xs shrink-0">
                <Icon name="check" size={9} />
              </span>
            </div>
            {specialtyChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                {specialtyChips.slice(0, 3).map(chip => (
                  <span
                    key={chip}
                    className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-white/12 text-white/95 border border-white/15 backdrop-blur-sm"
                  >
                    {chip}
                  </span>
                ))}
                {specialtyChips.length > 3 && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/10">
                    +{toPersianDigits(specialtyChips.length - 3)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions — call and the coach's own socials, floating over the hero edge */}
      {actions.length > 0 && (
        <div className="relative z-10 -mt-6 mx-3 sm:mx-4">
          <div className="flex items-stretch gap-1.5 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-lg shadow-black/[0.06]">
            {actions.map(action => {
              const Tag = action.href ? 'a' : 'div'
              return (
                <Tag
                  key={action.key}
                  href={action.href}
                  {...(action.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[10px] font-black transition-all cursor-pointer ${action.tone}`}
                >
                  <Icon name={action.icon} size={17} />
                  <span className="truncate">{action.label}</span>
                </Tag>
              )
            })}
          </div>
        </div>
      )}
  </>
}