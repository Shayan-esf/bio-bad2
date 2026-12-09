import React, { useMemo } from 'react'
import { generate } from 'lean-qr'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfileBox } from './ProfileShared.jsx'

function MiniQrSvg({ code }) {
  const matrix = useMemo(() => {
    try {
      const qr = generate(code || 'BIOPAD-PASS')
      const size = qr.size
      const cells = []
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (qr.get(x, y)) cells.push(`${x},${y}`)
        }
      }
      return { size, cells }
    } catch {
      return null
    }
  }, [code])

  if (!matrix) {
    return (
      <div className="w-full h-full flex items-center justify-center text-black/40">
        <Icon name="qr" style={{ fontSize: 32 }} />
      </div>
    )
  }

  return (
    <svg
      viewBox={`0 0 ${matrix.size} ${matrix.size}`}
      className="w-full h-full block"
      shapeRendering="crispEdges"
    >
      {matrix.cells.map(c => {
        const [x, y] = c.split(',')
        return <rect key={c} x={x} y={y} width="1" height="1" fill="#0A090A" />
      })}
    </svg>
  )
}

/**
 * Gym Pass card for the Social Profile screen:
 * Mirrors GymMane's dark luxury guilloche GymPassCard (aspect 1.586) & GymPassEmpty dashed card,
 * backed by BioPad's real `S.gymMembership` state.
 */
export default function GymPassProfileCard({
  membershipStats,
  displayName,
  onOpenMembership,
  isFa = true,
}) {
  const hasPass = Boolean(membershipStats?.hasMembership && membershipStats?.membership)
  const m = membershipStats?.membership
  const clubName = m?.gymName || m?.clubName || (isFa ? 'باشگاه من' : 'My Gym')
  const memberName = m?.memberName || displayName
  const qrPayload = m?.passCode || m?.membershipCode || m?.id || `BIOPAD-${clubName}`

  return (
    <ProfileBox
      title={isFa ? 'کارت باشگاه' : 'Gym pass'}
      onMore={onOpenMembership}
      moreLabel={isFa ? 'مشاهده همه' : 'See all'}
      glowColor="rgba(139, 92, 246, 0.12)"
    >
      {hasPass ? (
        <button
          type="button"
          onClick={onOpenMembership}
          className="relative w-full aspect-[1.586/1] rounded-[20px] overflow-hidden text-start shadow-[0_14px_28px_rgba(0,0,0,0.28)] cursor-pointer active:scale-[0.985] transition-transform block"
          style={{
            background: 'linear-gradient(135deg, #23252C 0%, #141519 56%, #0D0E11 100%)',
          }}
        >
          {/* Radial accent glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -start-16 w-64 h-64 rounded-full blur-2xl opacity-35"
            style={{ background: '#38BDF8' }}
          />

          {/* Subtle guilloche concentric arcs */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.06]"
            viewBox="0 0 320 202"
            fill="none"
          >
            {[46, 62, 78, 94, 110, 126, 142, 158, 174, 190, 206].map(r => (
              <circle key={r} cx="326" cy="218" r={r} stroke="#FFFFFF" strokeWidth="1" />
            ))}
          </svg>

          {/* Hairline glass rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[20px] border border-white/10"
          />

          {/* Content */}
          <div className="relative h-full p-4 sm:p-5 flex items-stretch justify-between gap-3">
            <div className="flex flex-col justify-between min-w-0 flex-1">
              <div>
                <div className="text-[10px] font-extrabold tracking-[0.14em] text-sky-300 uppercase">
                  {isFa ? 'کارت عضویت دیجیتال' : 'GYM PASS'}
                </div>
                <div className="mt-1 text-[17px] sm:text-[19px] font-black text-white leading-tight line-clamp-2">
                  {clubName}
                </div>
                {!membershipStats.isExpired && membershipStats.daysRemaining != null && (
                  <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {isFa
                      ? `${toPersianDigits(membershipStats.daysRemaining)} روز اعتبار`
                      : `${membershipStats.daysRemaining}d left`}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[9.5px] font-bold tracking-[0.12em] text-white/45 uppercase">
                  {isFa ? 'عضو باشگاه' : 'MEMBER'}
                </div>
                <div className="mt-0.5 text-[13px] font-extrabold text-white/90 truncate">
                  {memberName}
                </div>
              </div>
            </div>

            {/* White QR panel */}
            <div className="w-[34%] max-w-[116px] aspect-square self-center rounded-[14px] bg-white p-2 shadow-md shrink-0">
              <MiniQrSvg code={qrPayload} />
            </div>
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenMembership}
          className="w-full aspect-[1.85/1] rounded-[18px] border border-dashed border-black/15 dark:border-white/15 bg-black/[0.015] dark:bg-white/[0.02] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] active:scale-[0.985] transition-all flex flex-col items-center justify-center gap-2.5 p-4 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-[var(--surface-card)] border border-black/[0.06] dark:border-white/[0.1] shadow-xs flex items-center justify-center text-[var(--label)]">
            <Icon name="qr" style={{ fontSize: 20 }} />
          </div>
          <div className="text-center">
            <div className="text-[13px] font-extrabold text-[var(--label)]">
              {isFa ? 'افزودن کارت باشگاه' : 'Add gym pass'}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              {isFa
                ? 'کارت عضویت و QR ورود سریع باشگاهت را همیشه همراه داشته باش'
                : 'Keep your club barcode & quick check-in pass right here'}
            </div>
          </div>
        </button>
      )}
    </ProfileBox>
  )
}
