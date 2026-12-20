import VisionSetReview from './VisionSetReview.jsx';
import Icon from '@shared/ui/Icon.jsx';
import { t, useLang } from '@shared/lib/i18n/i18n.js';
import { CARD, OVERLAY } from '../lib/vision-chrome.js';

export default function VisionDoneScreen({ lastSummary, onCorrectReps, onClose, children }) {
  useLang();
  return (
    <div className={OVERLAY}>
      <div className={CARD}>
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-emerald-400/25 dark:bg-emerald-500/20 blur-3xl" />

        <div className="relative flex flex-col items-center gap-5 text-center">
          <div className="grid place-items-center w-16 h-16 rounded-[22px] text-white
            bg-gradient-to-br from-emerald-500 to-teal-400 shadow-xl shadow-emerald-500/30
            animate-[popIn_0.45s_cubic-bezier(.34,1.56,.64,1)]">
            <Icon name="trophy" size={30} />
          </div>

          <div>
            <h2 className="text-[23px] font-black tracking-tight">{t('Workout complete!')}</h2>
            <p className="mt-1 text-[12.5px] text-slate-300">
              {t('All sets were logged automatically; adjust reps if needed.')}
            </p>
          </div>

          <VisionSetReview summary={lastSummary} onCorrectReps={onCorrectReps} />
          {children}

          <button
            onClick={onClose}
            className="w-full h-12 rounded-2xl text-white text-[14px] font-black
              bg-gradient-to-l from-emerald-600 to-teal-400
              shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-[0.99] transition"
          >
            {t('Save & exit')}
          </button>
        </div>
      </div>
    </div>
  );
}
