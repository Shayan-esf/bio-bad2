import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { PHOTO_FADE, initialsOf, toAsciiDigits } from './coach-profile-model.js'

export function CoachProfileHero({
  coach, isFa, isCurrent, pendingHere, actions, heroPhoto, photoBroken, setPhotoBroken,
  specialtyChips, handleShare, onViewPackages,
}) {
  const hasSocialRow = Boolean(coach.telegram || coach.whatsapp || coach.bale || coach.tiktok)
  const hasHub = actions.length > 0 || hasSocialRow || Boolean(onViewPackages)

  return <>
      {/* Hero — the coach's own photo is the cover, never a generic avatar */}
      <div className="relative rounded-2xl sm:rounded-[26px] overflow-hidden border border-[var(--sep)] shadow-md bg-[var(--surface)]">
        <div className="relative h-64 sm:h-80">
          {heroPhoto && !photoBroken ? (
            <img
              src={heroPhoto}
              alt={coach.name}
              fetchPriority="high"
              decoding="async"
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
            <span className="absolute top-2.5 start-2.5 sm:top-3 sm:start-3 text-[9.5px] sm:text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-600/90 text-white shadow-md backdrop-blur-md border border-white/15 inline-flex items-center gap-1">
              <Icon name="checkCircle" size={11} />
              {t("Your coach")}
            </span>
          ) : pendingHere ? (
            <span className="absolute top-2.5 start-2.5 sm:top-3 sm:start-3 text-[9.5px] sm:text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
              <Icon name="hourglass" size={11} />
              {t("Request pending")}
            </span>
          ) : (
            <span className="absolute top-2.5 start-2.5 sm:top-3 sm:start-3 text-[9.5px] sm:text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
              <Icon name="shield" size={11} />
              {t("Certified coach")}
            </span>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label={t("Share coach profile")}
            className="absolute top-2.5 end-2.5 sm:top-3 sm:end-3 w-9 h-9 rounded-full bg-black/40 text-white border border-white/15 backdrop-blur-md flex items-center justify-center cursor-pointer hover:bg-black/60 active:scale-95 transition-all"
          >
            <Icon name="share" size={15} />
          </button>

          <div className={`absolute inset-x-3 sm:inset-x-4 text-white min-w-0 ${hasHub ? 'bottom-8 sm:bottom-9' : 'bottom-4 sm:bottom-6'}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="text-lg sm:text-2xl font-black truncate drop-shadow-sm m-0">{coach.name}</h1>
              <span
                className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-black shadow-xs shrink-0"
                title={t("BioPad verified")}
                aria-label={t("BioPad verified")}
                role="img"
              >
                <Icon name="check" size={9} />
              </span>
            </div>
            {specialtyChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                {specialtyChips.slice(0, 3).map(chip => (
                  <span
                    key={chip}
                    className="text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white/95 border border-white/20 backdrop-blur-sm"
                  >
                    {chip}
                  </span>
                ))}
                {specialtyChips.length > 3 && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/12 text-white/85 border border-white/15">
                    +{toPersianDigits(specialtyChips.length - 3)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions & Social Media Hub */}
      {hasHub && (
        <div className="relative z-10 -mt-5 sm:-mt-6 mx-2 sm:mx-4">
          <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-lg shadow-black/[0.06] space-y-2">
            {/* Quick Action Buttons — View Packages, Call & Instagram */}
            {(actions.length > 0 || onViewPackages) && (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {onViewPackages && (
                  <button
                    type="button"
                    onClick={onViewPackages}
                    className="flex-[1.2] min-w-0 flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] transition-all cursor-pointer active:scale-95"
                  >
                    <Icon name="tag" size={14} className="text-amber-500 shrink-0" />
                    <span className="truncate">{isFa ? 'پکیج‌ها و کلاس‌ها' : 'Packages'}</span>
                  </button>
                )}
                {actions.map(action => {
                  const Tag = action.href ? 'a' : 'div'
                  const isInstagram = action.key === 'instagram'
                  return (
                    <Tag
                      key={action.key}
                      href={action.href}
                      aria-label={action.label}
                      {...(action.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className={`${isInstagram ? 'flex-[1.35]' : 'flex-1'} min-w-0 flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer active:scale-95 ${action.tone}`}
                    >
                      <Icon name={action.icon} size={15} className="shrink-0" />
                      <span className="truncate">{action.label}</span>
                    </Tag>
                  )
                })}
              </div>
            )}

            {/* Other Social Networks Linked Below (تلگرام، واتس‌اپ، بله، تیک‌تاک) */}
            {hasSocialRow && (
              <div className="pt-2 border-t border-[var(--sep)]/70 flex items-center justify-around gap-x-3 gap-y-1.5 text-[10.5px] font-bold text-[var(--label-2)] flex-wrap px-1">
                {coach.telegram && (
                  <a
                    href={`https://t.me/${String(coach.telegram).replace('@', '').trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("Telegram")} ${String(coach.telegram).replace('@', '').trim()}`}
                    className="flex items-center gap-1 hover:text-sky-500 transition-colors font-mono py-0.5"
                    dir="ltr"
                  >
                    <Icon name="telegram" size={13} className="text-sky-500 shrink-0" />
                    <span>t.me/{String(coach.telegram).replace('@', '').trim()}</span>
                  </a>
                )}
                {coach.whatsapp && (
                  <a
                    href={`https://wa.me/${toAsciiDigits(coach.whatsapp).replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("WhatsApp")} ${toAsciiDigits(coach.whatsapp)}`}
                    className="flex items-center gap-1 hover:text-emerald-500 transition-colors font-mono py-0.5"
                    dir="ltr"
                  >
                    <Icon name="whatsapp" size={13} className="text-emerald-500 shrink-0" />
                    <span>{toAsciiDigits(coach.whatsapp)}</span>
                  </a>
                )}
                {coach.bale && (
                  <a
                    href={`https://ble.ir/${String(coach.bale).replace('@', '').trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("Bale")} ${String(coach.bale).replace('@', '').trim()}`}
                    className="flex items-center gap-1 hover:text-teal-500 transition-colors font-mono py-0.5"
                    dir="ltr"
                  >
                    <Icon name="bale" size={13} className="text-teal-500 shrink-0" />
                    <span>ble.ir/{String(coach.bale).replace('@', '').trim()}</span>
                  </a>
                )}
                {coach.tiktok && (
                  <a
                    href={`https://tiktok.com/@${String(coach.tiktok).replace('@', '').trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("TikTok")} ${String(coach.tiktok).replace('@', '').trim()}`}
                    className="flex items-center gap-1 hover:text-purple-500 transition-colors font-mono py-0.5"
                    dir="ltr"
                  >
                    <Icon name="tiktok" size={13} className="text-purple-500 shrink-0" />
                    <span>@{String(coach.tiktok).replace('@', '').trim()}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
  </>
}