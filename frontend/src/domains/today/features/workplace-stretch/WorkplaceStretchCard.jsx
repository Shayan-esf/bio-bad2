import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { buildStretchRoutines, isStretchCardTime } from './workplace-stretch-data.js'
import { useCompanionStore } from '../../../companion/store/companion-store.js'
import { DeskWorkerMascotSvg, MorningMascotSvg } from './MascotDeskAvatars.jsx'
import WorkplaceStretchSheet from './WorkplaceStretchSheet.jsx'

/**
 * WorkplaceStretchCard ("الان چی بهت می‌خوره؟")
 * Desk & workplace mobility stretches for everyday users outside the gym.
 * Renders at the bottom of TodayView matching the user's reference UI.
 */
export default function WorkplaceStretchCard({ className = '' }) {
  const [selectedRoutine, setSelectedRoutine] = useState(null)
  const [autoStartTimer, setAutoStartTimer] = useState(false)
  const [inWindow, setInWindow] = useState(() => isStretchCardTime())

  // Re-check on a slow tick so the card leaves/returns at the window edges without a reload.
  useEffect(() => {
    const id = setInterval(() => setInWindow(isStretchCardTime()), 30000)
    return () => clearInterval(id)
  }, [])

  const injuries = useCompanionStore(s => s.injuries)
  const occupation = useCompanionStore(s => s.occupation)
  const dailyActivityLevel = useCompanionStore(s => s.dailyActivityLevel)

  const routines = useMemo(
    () => buildStretchRoutines({ injuries, occupation, dailyActivityLevel }),
    [injuries, occupation, dailyActivityLevel]
  )

  const handleOpenRoutine = (routine, autoStart = false) => {
    setSelectedRoutine(routine)
    setAutoStartTimer(autoStart)
  }

  // An open session is never yanked away when the window closes mid-stretch.
  if (!inWindow && !selectedRoutine) return null

  return (
    <>
      <section
        className={`mb-5 select-none text-start ${className}`}
        dir="rtl"
        aria-label="حرکات کششی روزمره و پشت میز"
      >
        {/* Section Header */}
        <div className="mb-2.5 px-0.5">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base sm:text-[17px] font-black text-[var(--label)] leading-none m-0">
              الان چی بهت می‌خوره؟
            </h3>

           
          </div>

          <p className="text-[12.5px] font-medium text-[var(--label-2)] m-0">
            یه استراحت کوتاه از پشت میز
          </p>
        </div>

        {/* White / Surface Container Card with Rounded Corners & Shadow */}
        <div className="rounded-3xl bg-white dark:bg-[var(--surface-card)] border border-black/8 dark:border-white/10 shadow-xs overflow-hidden">
          <div className="divide-y divide-black/6 dark:divide-white/6">
            {routines.map(routine => {
              return (
                <div
                  key={routine.id}
                  onClick={() => handleOpenRoutine(routine, false)}
                  className="group px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  {/* Right Side: Avatar + Titles */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Illustrated Mascot Avatar */}
                    <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center  ">
                      {routine.avatarType === 'desk' ? (
                        <DeskWorkerMascotSvg size={56} />
                      ) : (
                        <MorningMascotSvg size={56} />
                      )}
                    </div>

                    {/* Routine Details */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-[14.5px] sm:text-[15.5px] font-black text-[var(--label)] m-0 leading-tight">
                          {routine.title}
                        </h4>

                        {/* "الان" Badge (Teal/Emerald Pill) */}
                        {routine.isNow && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-[#CCFBF1] dark:bg-teal-500/20 text-[#0F766E] dark:text-teal-300">
                            الان
                          </span>
                        )}
                      </div>

                      <p className="text-[12px] sm:text-[12.5px] font-medium text-[var(--label-2)] mt-1 mb-0 truncate">
                        {routine.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Left Side: Circular Play Button (Central UI Icon) */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={e => {
                      e.stopPropagation()
                      handleOpenRoutine(routine, true)
                    }}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#EEF2F6] hover:bg-[#E2E8F0] dark:bg-white/10 dark:hover:bg-white/15 text-zinc-800 dark:text-zinc-100 flex items-center justify-center shrink-0 transition-all shadow-2xs cursor-pointer border border-black/5 dark:border-white/5 active:scale-95"
                    aria-label={`شروع ${routine.title}`}
                    title={`شروع ${routine.title}`}
                  >
                    <Icon name="play" size={15} />
                  </motion.button>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Guided In-Sheet Stretch Runner & Detail Sheet */}
      <AnimatePresence>
        {selectedRoutine && (
          <WorkplaceStretchSheet
            routine={selectedRoutine}
            initialAutoStart={autoStartTimer}
            close={() => setSelectedRoutine(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
