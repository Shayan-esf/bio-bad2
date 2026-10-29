// Everything the app shows as a picture, a GIF or a clip: a built-in exercise's catalogue
// animation, a custom exercise's own photo/video/link, the editor's field for it, and a logged
// workout's photos and videos. Every file is shown from the local media store
// (lib/media/media-store.js) — nothing is ever loaded straight from a server URL.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { Media, Thumb } from '../components/media'
export { default as Media, Thumb, autoplayMuted } from './Media.jsx'
export { default as CustomMedia, CustomThumb, MediaView, LinkCard, useMediaUrl, openExternal } from './CustomMedia.jsx'
export { default as CustomMediaField, useMediaPicker, mediaErrorText } from './CustomMediaField.jsx'
export {
  default as WorkoutMediaSection, workoutMediaCount, serverTakesWorkoutMedia,
  openWorkoutMediaViewer, WorkoutMediaViewer,
} from './WorkoutMedia.jsx'
export { default as WorkoutThumb, hasWorkoutMedia } from './WorkoutThumb.jsx'
