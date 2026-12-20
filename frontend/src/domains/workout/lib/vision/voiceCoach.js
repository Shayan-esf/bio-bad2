/**
 * frontend/src/lib/vision/voiceCoach.js
 * Persian / English voice and audio cues for reps, ROM completion, and form alerts.
 */

import { beep, chime, unlock as unlockAudio } from '@app/lib/sound.js';
import { baseLang, getLang, t, tn } from '@shared/lib/i18n/i18n-core.js';

const PERSIAN_NUMBERS = [
  'صفر', 'یک', 'دو', 'سه', 'چهار', 'پنج',
  'شش', 'هفت', 'هشت', 'نه', 'ده',
  'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده',
  'شانزده', 'هفده', 'هجده', 'نوزده', 'بیست'
];

class VoiceCoach {
  constructor() {
    this.enabled = true;
    this.spoken = true;
    this.voice = null;
    this.lastSpokenText = '';
    this.lastSpokenTime = 0;
    this.speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

    if (this.speechAvailable) {
      this.initVoice();
      window.speechSynthesis.onvoiceschanged = () => this.initVoice();
    }
  }

  initVoice() {
    if (!this.speechAvailable) return;
    const targetBase = baseLang(getLang());
    const voices = window.speechSynthesis.getVoices();
    this.voice = voices.find(v => v.localService && v.lang.startsWith(targetBase))
      || voices.find(v => v.lang.startsWith(targetBase))
      || null;
    this.voiceLang = targetBase;
  }

  unlock() {
    unlockAudio(true);
  }

  setEnabled(val, spoken = true) {
    this.enabled = Boolean(val);
    this.spoken = spoken;
    if (!this.enabled && this.speechAvailable) window.speechSynthesis.cancel();
  }

  speak(text, priority = false) {
    if (!this.enabled || !this.spoken || !text) return;

    const now = Date.now();
    // Debounce identical speech within 2 seconds unless high priority
    if (!priority && text === this.lastSpokenText && now - this.lastSpokenTime < 2000) {
      return;
    }

    this.lastSpokenText = text;
    this.lastSpokenTime = now;

    const currentBase = baseLang(getLang());
    if (this.speechAvailable && this.voiceLang !== currentBase) {
      this.initVoice();
    }

    if (this.speechAvailable && this.voice && window.speechSynthesis) {
      try {
        if (priority) {
          window.speechSynthesis.cancel();
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = this.voice;
        utterance.lang = this.voice.lang || (currentBase === 'fa' ? 'fa-IR' : getLang());
        utterance.rate = 1.1; // slightly faster for workout cues
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('[voiceCoach] Speech synthesis failed:', err);
      }
    }
  }

  /**
   * Play a crisp non-verbal tone on rep completion (for quiet mode)
   */
  announceRepTone(isPerfect = false) {
    if (!this.enabled) return;
    beep(true, isPerfect ? 1040 : 880, 0.14);
  }

  /**
   * Announce rep count with crisp tone + voice
   */
  announceRep(repNumber, isPerfect = false) {
    if (!this.enabled) return;
    beep(true, isPerfect ? 1040 : 880, 0.14);
    const isFa = baseLang(getLang()) === 'fa';
    const word = isFa ? (PERSIAN_NUMBERS[repNumber] || String(repNumber)) : String(repNumber);
    const phrase = isPerfect ? t('{0}, great', word) : word;
    this.speak(phrase, true);
  }

  /**
   * Announce Type Mismatch (urgent alert when athlete does the wrong movement)
   */
  announceTypeMismatch(plannedName) {
    if (!this.enabled) return;
    beep(true, 360, 0.15, 0);
    beep(true, 300, 0.18, 0.18);
    const name = plannedName || t('the planned exercise');
    const text = t('This movement does not match your plan. Please perform {0}.', name);
    // Debounce type mismatch cues by 3.5 seconds to prevent stuttering
    const now = Date.now();
    if (this.lastMismatchTime && now - this.lastMismatchTime < 3500) {
      return;
    }
    this.lastMismatchTime = now;
    this.speak(text, true); // true = priority / cancels existing speech
  }

  /**
   * Announce partial rep
   */
  announcePartialRep() {
    this.speak(t('Partial range'), false);
  }

  /**
   * Play a low warning tone for a form fault (for quiet mode)
   */
  announceFaultTone() {
    if (!this.enabled) return;
    beep(true, 380, 0.14);
  }

  /**
   * Announce form fault warning
   */
  announceFault(cueFa) {
    if (!this.enabled) return;
    beep(true, 380, 0.14);
    if (cueFa) {
      this.speak(cueFa, false);
    }
  }

  /**
   * Announce full ROM milestone
   */
  announceFullRom() {
    if (!this.enabled) return;
    beep(true, 660, 0.09);
  }

  /**
   * Announce set finished
   */
  announceSetFinished(completedReps, timed = false) {
    if (!this.enabled) return;
    chime(true);
    this.speak(timed
      ? tn('Set finished. {0} second logged. Rest now.', 'Set finished. {0} seconds logged. Rest now.', completedReps)
      : tn('Set finished. {0} rep logged. Rest now.', 'Set finished. {0} reps logged. Rest now.', completedReps));
  }
}

export const voiceCoach = new VoiceCoach();
