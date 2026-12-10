// The design-system primitives: the control set, the icon set, and the gesture and picker
// widgets built on them. Nothing in this folder knows about a screen, a store slice or the
// server.
//
// Files inside shared/ui import each other directly (./controls.jsx, ./Icon.jsx), never
// through this file — that is what keeps the barrel free of cycles. Only code outside
// shared/ui should reach for it:
//
//   import { Icon, Row, Button } from '@shared/ui'
export {
  numWidthCh, NumberField, TextField, TextArea, SearchField, Switch, Segmented,
  Stepper, SLIDER_GRAB_PX, Slider, Check, Section, Row, SelectRow, MultiSelectRow,
  bindUI, Button,
} from './controls.jsx'
export { default as Icon, ICON_NAMES } from './Icon.jsx'
export { default as CardOpenButton } from './CardOpenButton.jsx'
export { default as CardHeader } from './CardHeader.jsx'
export { default as CardIcon } from './CardIcon.jsx'
export { default as Elapsed } from './Elapsed.jsx'
export { default as DurationWheel, durationSheet, WHEEL_ITEM, SETTLE_MS, WheelColumn } from './DurationWheel.jsx'
export { default as PageHeader, HeaderIconBadge, PAGE_HEADER_TONES, normalizeHeaderTone } from './PageHeader.jsx'
export { default as SubPageHeader } from './SubPageHeader.jsx'
export { default as SwipeRow } from './SwipeRow.jsx'
export { default as SwipeCards, cardAxis, cardCommits } from './SwipeCards.jsx'
export { default as Carousel } from './Carousel.jsx'
export { default as BlogCard } from './BlogCard.jsx'
export { default as BlogSectionHeader } from './BlogSectionHeader.jsx'
export { default as BioPodLogo } from './BioPodLogo.jsx'
export { default as BrandLoadingScreen } from './BrandLoadingScreen.jsx'
export { default as DateStrip, DATE_STRIP_TONES } from './DateStrip.jsx'
export { default as CalendarMonthModal } from './CalendarMonthModal.jsx'
export { default as TimePicker24Dropdown } from './TimePicker24Dropdown.jsx'
export { default as HomeFolder, FolderFan, NutritionPeek, FOLDER_HUES } from './HomeFolder.jsx'
export { HomeStretchPeek, PainReliefPeek, VideoCoursesPeek } from './HomeProgramPeeks.jsx'
