import { HomeFolderImagePeek } from './HomeFolder.jsx'

const HOME_STRETCH_ITEMS = [
  { name: 'resistance-band', lift: 1, angle: -12 },
  { name: 'exercise-mat', lift: 9, angle: -7 },
  { name: 'running-shoe', lift: 4, angle: 5 },
  { name: 'stopwatch', lift: 8, angle: -5 },
  { name: 'water-bottle', lift: 10, angle: 6, optional: true },
  { name: 'jump-rope', lift: 1, angle: 13 },
]

const PAIN_RELIEF_ITEMS = [
  { name: 'neck', lift: 12, angle: 10 },
  { name: 'shoulder', lift: 15, angle: 5 },
  { name: 'lower-back-user', lift: 17, angle: 0, featured: true, imageClassName: 'home-folder-peek-rounded-thumbnail' },
  { name: 'upper-back', lift: 15, angle: -4, optional: true },
  { name: 'knee', lift: 13, angle: -7 },
  { name: 'wrist', lift: 12, angle: -11 },
]

const VIDEO_COURSES_ITEMS = [
  { name: 'side-stretch', lift: 8, angle: 10 },
  { name: 'squat', lift: 12, angle: 6 },
  { name: 'resistance-band-curl', lift: 9, angle: 4 },
  { name: 'jumping-jack', lift: 14, angle: 0, featured: true },
  { name: 'lunge', lift: 11, angle: -4, optional: true },
  { name: 'dumbbell-press', lift: 8, angle: -7 },
  { name: 'plank', lift: 5, angle: -10 },
  { name: 'yoga-warrior', lift: 7, angle: -11 },
]

export function HomeStretchPeek() {
  return <HomeFolderImagePeek items={HOME_STRETCH_ITEMS} assetFolder="program-peeks" />
}

export function PainReliefPeek() {
  return <HomeFolderImagePeek items={PAIN_RELIEF_ITEMS} assetFolder="pain-relief-peeks" bottomPadding="pb-0" />
}

export function VideoCoursesPeek() {
  return (
    <HomeFolderImagePeek
      items={VIDEO_COURSES_ITEMS}
      assetFolder="video-course-peeks"
      bottomPadding="pb-0"
      wide
    />
  )
}
