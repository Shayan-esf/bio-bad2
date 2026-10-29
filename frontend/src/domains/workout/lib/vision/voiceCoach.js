/**
 * frontend/src/lib/vision/voiceCoach.js
 * Persian / English voice and audio cues for reps, ROM completion, and form alerts.
 */

import { beep, chime } from '@app/lib/sound.js';

const PERSIAN_NUMBERS = [
  'صفر', 'یک', 'دو', 'سه', 'چهار', 'پنج',
  'شش', 'هفت', 'هشت', 'نه', 'ده',
  'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده',
  'شانزده', 'هفده', 'هجده', 'نوزده', 'بیست'
];

class VoiceCoach {
  constructor() {
    this.enabled = true;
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
    const voices = window.speechSynthesis.getVoices();
    // Look for Persian (fa-IR) voice, or fallback to en
    this.voice = voices.find(v => v.lang.startsWith('fa')) || voices.find(v => v.lang.startsWith('en')) || voices[0] || null;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  speak(text, priority = false) {
    if (!this.enabled || !text) return;

    const now = Date.now();
    // Debounce identical speech within 2 seconds unless high priority
    if (!priority && text === this.lastSpokenText && now - this.lastSpokenTime < 2000) {
      return;
    }

    this.lastSpokenText = text;
    this.lastSpokenTime = now;

    if (this.speechAvailable && window.speechSynthesis) {
      try {
        if (priority) {
          window.speechSynthesis.cancel();
        }
        const utterance = new SpeechSynthesisUtterance(text);
        if (this.voice) utterance.voice = this.voice;
        utterance.rate = 1.1; // slightly faster for workout cues
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('[voiceCoach] Speech synthesis failed:', err);
      }
    }
  }

  /**
   * Announce rep count with crisp chime + voice
   */
  announceRep(repNumber) {
    chime();
    const word = PERSIAN_NUMBERS[repNumber] || String(repNumber);
    this.speak(word, true);
  }

  /**
   * Announce form fault warning
   */
  announceFault(cueFa) {
    beep();
    if (cueFa) {
      this.speak(cueFa, false);
    }
  }

  /**
   * Announce full ROM milestone
   */
  announceFullRom() {
    beep();
  }

  /**
   * Announce set finished
   */
  announceSetFinished(completedReps) {
    chime();
    this.speak(`پایان ست. ${completedReps} تکرار ثبت شد. استراحت کنید.`);
  }
}

export const voiceCoach = new VoiceCoach();
