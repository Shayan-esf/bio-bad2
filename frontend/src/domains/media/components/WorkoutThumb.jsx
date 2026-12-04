import { isCustomEx } from '../../exercises/lib/exercises.js'
import { mediaOf, cleanUrl } from '../lib/media-refs.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { Thumb } from './Media.jsx'
import Icon from '@shared/ui/Icon.jsx'

// Whether an exercise has anything for the workout's media slot to show: a catalogue image or animation,
// for a built-in, its own photo, video or link for a custom one (CustomMedia.jsx).
export const hasWorkoutMedia = ex => !!ex && !!(ex.gif || ex.img || (isCustomEx(ex) && (mediaOf(ex) || cleanUrl(ex.url))))

// The small picture next to the exercise name when animations are set to Small (v1.3.11): the
// sets get the screen. A tap opens the exercise's own detail sheet — the same "How to do it" the
// ⋯ menu offers — so the picture is a way into the movement, not a second control for the
// animation-size setting (which the sheet and Settings both still carry).
export default function WorkoutThumb({ ex, onOpen }) {
  // data-swipe-ignore: a thumb is a precise target, and a tap that drifts a few pixels sideways
  // would otherwise start a card swipe and get its click swallowed, so the picture would answer
  // nothing at all. The card is still swipeable from every other part of it.
  return <button type="button" className="wthumb" data-swipe-ignore aria-label={t('How to do it')} title={t('How to do it')} onClick={onOpen}>
    <Thumb ex={ex} />
    <span className="wthumb-x" aria-hidden="true"><Icon name="info" /></span>
  </button>
}
