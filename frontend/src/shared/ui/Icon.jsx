// openGym icon set — hand-drawn on a 24×24 grid, stroke-based, single weight.
//
// Everything is one <svg> primitive with `currentColor`, so an icon inherits the
// text colour and optical size of whatever it sits in. No emoji anywhere in the
// chrome: emoji render differently on every platform, sit on their own baseline
// and can't take a theme colour, which is what made the old UI feel assembled
// rather than designed.
//
// Conventions, so a new icon never looks foreign next to an old one:
//   · 24×24 viewBox, live area 3…21 — 3px of optical padding all round
//   · strokes only (no fills) except where a shape reads better solid (star.fill)
//   · round caps + round joins, stroke width from --icon-stroke (1.7 default)
//   · geometry snapped to .5 so it lands on pixel edges at 24px

import { memo } from 'react'

const P = {
  /* ---- navigation ---- */
  today: <><circle cx="12" cy="12" r="4.4" /><path d="M12 3.2v2.2M12 18.6v2.2M20.8 12h-2.2M5.4 12H3.2M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6M18.2 18.2l-1.6-1.6M7.4 7.4 5.8 5.8" /></>,
  house: <><path d="m3.4 10.4 8.6-6.8 8.6 6.8v8.6a1.6 1.6 0 0 1-1.6 1.6H5a1.6 1.6 0 0 1-1.6-1.6Z" /><path d="M9.8 20.6v-6.2a2.2 2.2 0 0 1 4.4 0v6.2" /></>,
  calendar: <><rect x="3.4" y="5.2" width="17.2" height="15.4" rx="3.2" /><path d="M8.2 3.4v3.4M15.8 3.4v3.4M3.4 10.2h17.2" /></>,
  chart: <path d="M4.5 20.2V13M9.5 20.2V6.4M14.5 20.2v-5.1M19.5 20.2V9.6" />,
  magnifier: <><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.4-4.4" /></>,
  // A real cog outline (8 teeth, generated on a circle) — an earlier version drew
  // radial rays and was indistinguishable from `sun` at tab-bar size.
  gear: <><path d="M20.48 10.59 20.48 13.41 18.58 13.72 17.87 15.43 19 17 17 19 15.43 17.87 13.72 18.58 13.41 20.48 10.59 20.48 10.28 18.58 8.57 17.87 7 19 5 17 6.13 15.43 5.42 13.72 3.52 13.41 3.52 10.59 5.42 10.28 6.13 8.57 5 7 7 5 8.57 6.13 10.28 5.42 10.59 3.52 13.41 3.52 13.72 5.42 15.43 6.13 17 5 19 7 17.87 8.57 18.58 10.28Z" /><circle cx="12" cy="12" r="3.1" /></>,

  /* ---- training ---- */
  dumbbell: <><rect x="5.9" y="7.9" width="3.2" height="8.2" rx="1.3" /><rect x="14.9" y="7.9" width="3.2" height="8.2" rx="1.3" /><path d="M9.1 12h5.8M3.6 9.9v4.2M20.4 9.9v4.2" /></>,
  barbell: <path d="M2.9 12h18.2M7.4 7.4v9.2M9.8 9.3v5.4M16.6 7.4v9.2M14.2 9.3v5.4" />,
  figureRun: <><circle cx="14.2" cy="4.9" r="1.9" /><path d="M13.4 9.1 9.6 11.4l1.7 3.3-2.4 5.4M13.4 9.1l3.4 1.5 1.4 3.4M11.3 14.7l4.3.9 1.5 4.5M9.6 11.4 6 10.2" /></>,
  figureStrength: <><circle cx="12" cy="5.2" r="2" /><path d="M12 8.4v5.6M12 14 9.2 20.5M12 14l2.8 6.5M8 10.6h8M5.4 9.1v3M18.6 9.1v3" /></>,
  scale: <><rect x="3.4" y="4.4" width="17.2" height="16.2" rx="3.4" /><path d="M8.3 9.2a3.9 3.9 0 0 1 7.4 0" /><path d="M12 9.2v2.5M8.9 16.2h6.2" /></>,
  apple: <><path d="M12 20.9c1.5 0 2.8 1.1 4 1.1 3 0 6-8 6-12.2A4.9 4.9 0 0 0 17 5c-2.2 0-4 1.4-5 2-1-.6-2.8-2-5-2A4.9 4.9 0 0 0 2 9.8C2 14 5 22 8 22c1.2 0 2.5-1.1 4-1.1Z" /><path d="M10.2 2.2c1.2.6 1.8 2.2 1.8 4.8" /></>,
  flame: <path d="M12 20.4c3.2 0 5.4-2.1 5.4-5.1 0-3.9-3.4-5.6-2.6-9.8-2.5.8-4 2.9-4 5.1 0 1-.5 1.6-1.2 1.6-.8 0-1.2-.7-1.2-1.8-1.1 1.2-1.8 2.9-1.8 4.9 0 3 2.2 5.1 5.4 5.1Z" />,
  timer: <><circle cx="12" cy="13.4" r="7.2" /><path d="M12 9.6v3.8h2.8M9.6 3.4h4.8" /></>,
  clock: <><circle cx="12" cy="12" r="8.2" /><path d="M12 7.4V12l3.1 1.9" /></>,

  /* ---- status / achievement ---- */
  trophy: <><path d="M7.6 4h8.8v4.6a4.4 4.4 0 0 1-8.8 0Z" /><path d="M7.6 5.6H4.9v1.5a3 3 0 0 0 2.9 3M16.4 5.6h2.7v1.5a3 3 0 0 1-2.9 3M12 13v3.4M8.6 20.4h6.8l-.7-4H9.3Z" /></>,
  medal: <><circle cx="12" cy="14.8" r="5.2" /><circle cx="12" cy="14.8" r="1.9" /><path d="M9.1 9.9 6.4 3.6M14.9 9.9l2.7-6.3" /></>,
  target: <><circle cx="12" cy="12" r="8.2" /><circle cx="12" cy="12" r="4.6" /><circle cx="12" cy="12" r="1.1" /></>,
  star: <path d="m12 3.9 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z" />,
  starFill: <path d="m12 3.9 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z" fill="currentColor" stroke="none" />,
  bookmark: <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />,
  bookmarkFill: <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" fill="currentColor" stroke="none" />,
  crown: <path d="M4.2 17.6h15.6M4.2 17.6 3.4 7.2l4.6 3.2L12 4.6l4 5.8 4.6-3.2-.8 10.4Z" />,
  bolt: <path d="M13.4 3.4 5.6 13.6h5.2l-.2 7 7.8-10.2h-5.2Z" />,
  shield: <path d="M12 3.6 5 6.2v5.5c0 4 2.9 7.5 7 8.7 4.1-1.2 7-4.7 7-8.7V6.2Z" />,
  heart: <path d="M12 20c-.4 0-.8-.1-1-.4l-6.2-6a4.6 4.6 0 0 1 0-6.6 4.4 4.4 0 0 1 6.2 0l1 1 1-1a4.4 4.4 0 0 1 6.2 0 4.6 4.6 0 0 1 0 6.6l-6.2 6c-.2.3-.6.4-1 .4Z" />,
  heartFill: <path d="M12 20c-.4 0-.8-.1-1-.4l-6.2-6a4.6 4.6 0 0 1 0-6.6 4.4 4.4 0 0 1 6.2 0l1 1 1-1a4.4 4.4 0 0 1 6.2 0 4.6 4.6 0 0 1 0 6.6l-6.2 6c-.2.3-.6.4-1 .4Z" fill="currentColor" stroke="none" />,
  rocket: <><path d="M12 3.6c2.8 2.5 4.2 5.7 4.2 9.1v4.5H7.8v-4.5c0-3.4 1.4-6.6 4.2-9.1Z" /><circle cx="12" cy="10.3" r="1.8" /><path d="M7.8 14 5.2 16.6v3.8l2.6-2M16.2 14l2.6 2.6v3.8l-2.6-2" /></>,
  sparkles: <><path d="m8.4 3.8 1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9L4.4 7.8l2.9-1.1Z" /><path d="m16.2 12.4.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z" /></>,
  gem: <><path d="M6 3.8h12l4 5.2-10 11.2L2 9l4-5.2Z" /><path d="M2 9h20M7.5 9 12 20.2 16.5 9M6 3.8l1.5 5.2M18 3.8l-1.5 5.2M10.2 3.8l-1.5 5.2M13.8 3.8l1.5 5.2" /></>,
  gift: <><rect x="3.4" y="8.4" width="17.2" height="12.2" rx="2" /><path d="M12 8.4v12.2M3.4 12.8h17.2" /><path d="M12 8.4C9.6 8.4 7.4 5.6 9.7 3.8c2.3-1.8 3.5 1.8 2.3 4.6ZM12 8.4c2.4 0 4.6-2.8 2.3-4.6-2.3-1.8-3.5 1.8-2.3 4.6Z" /></>,
  lightbulb: <><path d="M9.2 16.4a5.6 5.6 0 1 1 5.6 0v1.8H9.2Z" /><path d="M10 20.6h4" /></>,

  /* ---- routine glyphs: what a training day actually is ---- */
  // Named after the split or the kit, because that's how people name routines
  // ("Push Day", "Leg Day", "Kettlebell") — an award icon says nothing about it.
  arm: <><circle cx="7" cy="5.8" r="1.9" /><path d="M7 8.8v4.6l-1.2 6.2M7 11.4l4.4 1.9" /><rect x="12.2" y="10.8" width="2.3" height="5" rx=".9" /><rect x="15.9" y="10.8" width="2.3" height="5" rx=".9" /><path d="M14.5 13.3h1.4" /></>,
  // Six-pack, not a grid: the centre seam runs down the gap between the crease
  // pairs and every crease stops short of the outline, so no stroke crosses another
  // (the old version drew full-width lines through a centre line — a see-through #).
  abs: <><path d="M7.8 4.4h8.4v10.4a4.2 4.2 0 0 1-8.4 0Z" /><path d="M12 6.2v9M9 8.9h2.2M12.8 8.9h2.2M9 11.6h2.2M12.8 11.6h2.2M9.3 14.2h1.9M12.9 14.2h1.9" /></>,
  legs: <><path d="M8.4 4.2h7.2" /><path d="M9.9 4.2v4.9l-1.3 4.4.9 6.3M14.1 4.2v4.9l1.3 4.4-.9 6.3" /><path d="M7.7 19.8h2.6M13.7 19.8h2.6" /></>,
  // Head lifted clear of the arm-V apex (was cy 10.5, right where the arm strokes
  // meet) so the body no longer reads as tangled lines behind a transparent head.
  pullup: <><path d="M3.6 5.1h16.8M8.5 5.5v2.3M15.5 5.5v2.3" /><circle cx="12" cy="9.6" r="1.8" /><path d="m8.5 7.8 3.5 5 3.5-5M12 13.3v3.9M12 17.2l-2.1 3.2M12 17.2l2.1 3.2" /></>,
  kettlebell: <><path d="M9.5 11V9.6a2.5 2.5 0 0 1 5 0V11" /><path d="M14.9 11.8c2.2 1.5 3.6 3.9 3.6 6.4a1.6 1.6 0 0 1-1.6 1.6H7.1a1.6 1.6 0 0 1-1.6-1.6c0-2.5 1.4-4.9 3.6-6.4Z" /></>,
  plate: <><circle cx="12" cy="12" r="8.2" /><circle cx="12" cy="12" r="2.7" /></>,
  machine: <><path d="M12 3.6v3.1" /><rect x="6.6" y="6.7" width="10.8" height="12.9" rx="1.9" /><path d="M9 10.1h6M9 13.2h6M9 16.3h6" /></>,
  bike: <><circle cx="6.2" cy="16.2" r="3.5" /><circle cx="17.8" cy="16.2" r="3.5" /><path d="m6.2 16.2 4.3-7.4h4.9l2.4 7.4M9.3 8.8h4.5M13.8 8.8l-2.6 7.4" /></>,
  swim: <><circle cx="8.8" cy="8.2" r="1.8" /><path d="m10.9 10 4.6-2.2 3.3 3.4" /><path d="M3.5 15.6c1.6-1.3 3.1-1.3 4.7 0s3.1 1.3 4.7 0 3.1-1.3 4.7 0c.9.7 1.7.9 2.6.5" /></>,
  boxing: <><path d="M7.6 8.6A4.6 4.6 0 0 1 12.2 4h1.6a5.4 5.4 0 0 1 5.4 5.4v2.4a3 3 0 0 1-3 3H7.6Z" /><path d="M7.6 14.8v2.3a2.6 2.6 0 0 0 2.6 2.6h5.2a2.6 2.6 0 0 0 2.6-2.6v-2.3" /><path d="M7.6 9.8H6.3a1.8 1.8 0 0 0 0 3.6h1.3" /></>,
  stretch: <><circle cx="15.6" cy="4.9" r="1.8" /><path d="M13.8 8.1 10.6 10l-2.1 4.3 4.2 1.1 2.8-4.1" /><path d="m10.6 10-3.1-.7-1.6-2.5M13.8 8.1l2.7 2 2.8-.5" /><path d="m8.5 14.3-2.1 4.9H3.9m8.8-3.8 2.6 3.8h3.1" /></>,
  chest: <><path d="M4.2 8.2c2.2-1.8 4.8-2.4 7.8-2.4s5.6.6 7.8 2.4l-1.4 6.2a4.6 4.6 0 0 1-4.5 3.6h-3.8a4.6 4.6 0 0 1-4.5-3.6Z" /><path d="M12 6.8v7.6M6.8 11.4c1.6 1.2 3.3 1.8 5.2 1.8s3.6-.6 5.2-1.8" /></>,
  back: <><path d="M4.8 7.8 9.2 5.4h5.6l4.4 2.4-2.2 6.8-2 5H9l-2-5Z" /><path d="M12 5.8v13.4M8.4 9.6l3.6 2.2 3.6-2.2" /></>,
  shoulders: <><path d="M9.5 6.8V5h5v1.8" /><path d="M3.6 14.2a4.4 4.4 0 0 1 4.4-4.6l1.5-2.8h5l1.5 2.8a4.4 4.4 0 0 1 4.4 4.6v2.2H3.6Z" /><path d="M8.6 10.6v5.8M15.4 10.6v5.8" /></>,
  triceps: <><path d="M6.4 5.8c2.6-.6 5.2.8 6.4 3.4l4.6 7.6a1.8 1.8 0 0 1-2.8 2.2l-5.2-5.4" /><path d="M11.6 9.8c-.8 1.4-2.2 2.4-3.8 2.8" /></>,
  forearms: <><path d="M6.8 18.8v-4.2l5.4-5.2 1.8-2.6a2.1 2.1 0 0 1 3.5 2.3l-1.5 2.4 2.6-1.2" /><path d="M12 19.2 17.8 12" /><circle cx="16.4" cy="7.2" r="2.6" /></>,
  glutes: <><path d="M6.2 5.4h11.6l1.4 6.2a4.8 4.8 0 0 1-7.2 4.8 4.8 4.8 0 0 1-7.2-4.8Z" /><path d="M12 9.6v6.8" /></>,
  quads: <><path d="M6.6 4.4h10.8v3.8H6.6Z" /><path d="M7.8 8.2v6.2a2.6 2.6 0 0 0 2.6 2.6h.2V8.2M16.2 8.2v6.2a2.6 2.6 0 0 1-2.6 2.6h-.2V8.2" /><path d="M9.6 11.4v3.2M14.4 11.4v3.2" /></>,
  hamstrings: <><path d="M7.4 4.2h9.2v3.2H7.4Z" /><path d="M8.8 7.4 7.6 14l1.2 5.8M15.2 7.4 16.4 14l-1.2 5.8" /><path d="M6.8 19.8h3.4M13.8 19.8h3.4M9.4 10.6l.6 4M14.6 10.6l-.6 4" /></>,
  calves: <><path d="M8.2 4.2 7.4 10c0 2 .9 3.6 1.4 5.4l-.6 4.2h3.4l.2-4.2M15.8 4.2l.8 5.8c0 2-.9 3.6-1.4 5.4l.6 4.2h-3.4l-.2-4.2" /><path d="M6.4 19.6h4.2M13.4 19.6h4.2" /></>,
  traps: <><path d="M9.8 5.6V4.2h4.4v1.4" /><path d="M9.8 5.6 4.2 11.4v5.8h15.6v-5.8l-5.6-5.8" /><path d="M8.2 12.6c1.2 1.2 2.5 1.8 3.8 1.8s2.6-.6 3.8-1.8" /></>,
  pushup: <><circle cx="17.8" cy="10.2" r="1.7" /><path d="M16.2 11.8 6.4 15.8M6.4 15.8 4 19.2M15.2 12.4v6.8M4 19.2h16" /></>,
  squat: <><path d="M4.2 8.2h15.6M6 6.4v3.6M18 6.4v3.6" /><circle cx="12" cy="5.8" r="1.8" /><path d="M12 8.2v4.6l-3.6 2.8.8 4.2M12 12.8l3.6 2.8-.8 4.2" /></>,
  deadlift: <><path d="M4 18.2h16M6.4 16v4.4M17.6 16v4.4" /><circle cx="12" cy="6.2" r="1.8" /><path d="M12 8l-3.2 4.4V18M12 8l3.2 4.4V18M9.4 14.2 12 11.6l2.6 2.6" /></>,
  benchPress: <><path d="M4.6 7.4h14.8M6.6 5.6v3.6M17.4 5.6v3.6" /><circle cx="9.2" cy="11.2" r="1.6" /><path d="M9 12.8V7.4M15 12.8V7.4M4.8 15.2h14.4M7.2 15.2v4M16.8 15.2v4" /></>,
  core: <><circle cx="18.2" cy="11.2" r="1.7" /><path d="M4.2 15.6h12.2M15.6 13.2v5.4M15.6 18.6h2.6M4.2 15.6l-1.4 3M17.2 12.6l-1.6 1.2" /></>,

  /* ---- actions ---- */
  utensils: <path d="M12 2v20M17 5v6a3 3 0 0 1-3 3v8M7 2v6a3 3 0 0 0 3 3v11M7 2h6" />,
  coffee: <><path d="M17 8h1a3 3 0 0 1 0 6h-1M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" /><path d="M7 3v2M11 3v2M15 3v2" /></>,
  cookie: <><circle cx="12" cy="12" r="8.2" /><circle cx="9" cy="9" r="1" fill="currentColor" stroke="none" /><circle cx="14" cy="10" r="1.2" fill="currentColor" stroke="none" /><circle cx="10" cy="14" r="1.1" fill="currentColor" stroke="none" /><circle cx="15" cy="15" r="1" fill="currentColor" stroke="none" /></>,
  plus: <path d="M12 5.2v13.6M5.2 12h13.6" />,
  minus: <path d="M5.2 12h13.6" />,
  check: <path d="m4.8 12.6 4.8 4.8L19.2 6.8" />,
  checkCircle: <><circle cx="12" cy="12" r="8.2" /><path d="m8.2 12.2 2.7 2.7 5.1-5.4" /></>,
  xmark: <path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8" />,
  pencil: <><path d="M17.1 3.9a2.1 2.1 0 0 1 3 3l-9.9 9.9-4 1 1-4Z" /><path d="m15.1 5.9 3 3" /></>,
  trash: <><path d="M4.8 6.6h14.4M9.4 6.6V4.8a1.2 1.2 0 0 1 1.2-1.2h2.8a1.2 1.2 0 0 1 1.2 1.2v1.8" /><path d="M6.6 6.6 7.4 19a1.6 1.6 0 0 0 1.6 1.4h6a1.6 1.6 0 0 0 1.6-1.4l.8-12.4" /><path d="M10.4 10.2v6.4M13.6 10.2v6.4" /></>,
  link: <><path d="M10.2 13.8a3.6 3.6 0 0 0 5.4.4l2.6-2.6a3.6 3.6 0 0 0-5.1-5.1l-1.5 1.5" /><path d="M13.8 10.2a3.6 3.6 0 0 0-5.4-.4l-2.6 2.6a3.6 3.6 0 0 0 5.1 5.1l1.5-1.5" /></>,
  play: <path d="M8.4 5.6 18 12l-9.6 6.4Z" />,
  pause: <path d="M9.4 5.8v12.4M14.6 5.8v12.4" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" />,
  skipForward: <><path d="M6.4 5.8 15.2 12l-8.8 6.2Z" /><path d="M18.2 5.8v12.4" /></>,
  skipBack: <><path d="M17.6 5.8 8.8 12l8.8 6.2Z" /><path d="M5.8 5.8v12.4" /></>,
  reset: <><path d="M4.4 12a7.6 7.6 0 1 0 2.3-5.4" /><path d="M4 4.4v4.4h4.4" /></>,
  repeat: <><path d="m17 2 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>,
  // undo: an arrow curling back to the start
  undo: <><path d="M8.6 14.4 4.2 10l4.4-4.4" /><path d="M4.6 10h9.6a5.4 5.4 0 0 1 0 10.8h-3" /></>,
  bell: <><path d="M6.6 10.4a5.4 5.4 0 0 1 10.8 0c0 4 1.4 5.6 1.4 5.6H5.2s1.4-1.6 1.4-5.6Z" /><path d="M10.1 19.2a2.1 2.1 0 0 0 3.8 0" /></>,
  bellSlash: <><path d="M8.1 6.6a5.4 5.4 0 0 1 9.3 3.8c0 4 1.4 5.6 1.4 5.6H9.4M6.6 16H5.2s1.4-1.6 1.4-5.6v-.6" /><path d="M10.1 19.2a2.1 2.1 0 0 0 3.8 0M4 3.6l16 16.8" /></>,
  chevronRight: <path d="m9.6 5.6 6.6 6.4-6.6 6.4" />,
  chevronLeft: <path d="m14.4 5.6-6.6 6.4 6.6 6.4" />,
  chevronDown: <path d="m5.6 9.4 6.4 6.2 6.4-6.2" />,
  chevronUp: <path d="m5.6 14.6 6.4-6.2 6.4 6.2" />,
  arrowUp: <path d="M12 19.6V4.4M6.2 10.6 12 4.4l5.8 6.2" />,
  arrowUpRight: <path d="M7 17L17 7M7 7h10v10" />,
  arrowDown: <path d="M12 4.4v15.2M6.2 13.4 12 19.6l5.8-6.2" />,
  arrowRight: <path d="M4.4 12h15.2M13.4 6.2l6.2 5.8-6.2 5.8" />,
  arrowLeft: <path d="M19.6 12H4.4M10.6 6.2l-6.2 5.8 6.2 5.8" />,
  trendingUp: <path d="m21.5 7.5-8 8-5-5-6 6M16.5 7.5h5v5" />,
  trendingDown: <path d="m21.5 16.5-8-8-5 5-6-6M16.5 16.5h5v-5" />,
  trendingFlat: <path d="M4.4 12h14.8M13.6 6.8l5.6 5.2-5.6 5.2" />,
  expand: <path d="M14.4 4.4h5.2v5.2M9.6 19.6H4.4v-5.2M19.6 4.4 13.8 10.2M4.4 19.6l5.8-5.8" />,
  minimize: <path d="M19.6 9.6h-5.2V4.4M4.4 14.4h5.2v5.2M14.4 9.6l5.2-5.2M9.6 14.4l-5.2 5.2" />,
  thumbUp: <><path d="M7 10v10M7 14h8.8a2 2 0 0 0 1.9-2.5l-1.1-5.5a2 2 0 0 0-2-1.6H11V3.2a1.2 1.2 0 0 0-2.4 0v3.6L6.5 10" /><rect x="3" y="10" width="4" height="10" rx="1.2" /></>,
  thumbDown: <><path d="M7 14V4M7 10h8.8a2 2 0 0 1 1.9 2.5l-1.1 5.5a2 2 0 0 1-2 1.6H11v1.2a1.2 1.2 0 0 1-2.4 0V17.2L6.5 14" /><rect x="3" y="4" width="4" height="10" rx="1.2" /></>,

  /* ---- objects ---- */
  person: <><circle cx="12" cy="8" r="3.8" /><path d="M4.8 20.4a7.2 7.2 0 0 1 14.4 0" /></>,
  personCircle: <><circle cx="12" cy="12" r="8.4" /><circle cx="12" cy="10" r="2.9" /><path d="M6.6 18.4a5.8 5.8 0 0 1 10.8 0" /></>,
  clipboard: <><rect x="5.4" y="4.8" width="13.2" height="15.8" rx="2.6" /><path d="M9 4.8a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 4.8v1.4H9Z" /><path d="M9.2 11.6h5.6M9.2 15.2h4" /></>,
  list: <path d="M8.4 6.6h11.2M8.4 12h11.2M8.4 17.4h11.2M4.6 6.6h.01M4.6 12h.01M4.6 17.4h.01" />,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" /></>,
  folder: <path d="M3.6 7.4a2 2 0 0 1 2-2h3.1l2 2.4h6.7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2Z" />,
  globe: <><circle cx="12" cy="12" r="8.2" /><path d="M3.8 12h16.4M12 3.8c2.1 2.2 3.2 5.1 3.2 8.2s-1.1 6-3.2 8.2c-2.1-2.2-3.2-5.1-3.2-8.2s1.1-6 3.2-8.2Z" /></>,
  moon: <path d="M19.4 14.2A7.8 7.8 0 0 1 9.8 4.6a8.2 8.2 0 1 0 9.6 9.6Z" />,
  bed: <><path d="M3.6 7.4v12M20.4 10.4v9M3.6 15.6h16.8" /><rect x="6.2" y="9.2" width="4.4" height="3.6" rx="1.1" /><rect x="13.4" y="9.2" width="4.4" height="3.6" rx="1.1" /></>,
  sun: <><circle cx="12" cy="12" r="4.4" /><path d="M12 3.6v2M12 18.4v2M20.4 12h-2M5.6 12h-2M17.94 6.06l-1.42 1.42M7.48 16.52l-1.42 1.42M17.94 17.94l-1.42-1.42M7.48 7.48 6.06 6.06" /></>,
  // a streak freeze: the ❄ the streak copy talks about, drawn as six arms rather than
  // the platform emoji (which every device renders differently)
  snowflake: <><path d="M3.4 12h17.2M12 3.4v17.2" /><path d="m19.4 15.4-3.4-3.4 3.4-3.4M4.6 8.6 8 12l-3.4 3.4M15.4 4.6 12 8l-3.4-3.4M8.6 19.4 12 16l3.4 3.4" /></>,
  key: <><circle cx="8.2" cy="15.8" r="3.8" /><path d="m10.9 13.1 8-8M16.6 7.4l2 2M14.6 9.4l2 2" /></>,
  lock: <><rect x="5" y="10.4" width="14" height="10" rx="2.8" /><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" /></>,
  envelope: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="m4.5 7 7.5 6 7.5-6" /></>,
  keyboard: <><rect x="3" y="5.5" width="18" height="13" rx="2.4" /><path d="M6.8 9.8h.01M10.2 9.8h.01M13.8 9.8h.01M17.2 9.8h.01M6.8 12.6h.01M10.2 12.6h.01M13.8 12.6h.01M17.2 12.6h.01M8.2 15.4h7.6" /></>,
  // the connection to the server (components/sync/SyncBanner.jsx): there, and not there
  cloud: <path d="M7 18.2h10.2a3.6 3.6 0 0 0 .1-7.2 5.4 5.4 0 0 0-10.4.6A3.3 3.3 0 0 0 7 18.2Z" />,
  cloudSlash: <><path d="M7 18.2h10.2a3.6 3.6 0 0 0 .1-7.2 5.4 5.4 0 0 0-10.4.6A3.3 3.3 0 0 0 7 18.2Z" /><path d="M4 3.6l16 16.8" /></>,
  download: <path d="M12 3.8v11.4M7.6 11.2 12 15.6l4.4-4.4M4.6 19.4h14.8" />,
  wrench: <path d="M15.2 3.9a5 5 0 0 0-4.8 6.6l-6 6a2.1 2.1 0 0 0 3 3l6-6a5 5 0 0 0 6.1-6.3l-2.9 2.9-2.8-.7-.7-2.8Z" />,
  // checkered, not a pennant — this marks "finish workout", and a 2×2 grid is
  // what reads as a finish line at 16px
  flag: <><path d="M6 20.4V4.2" /><path d="M6.4 5.2h13v9.2h-13" /><path d="M12.9 5.2v9.2M6.4 9.8h13" /></>,
  chartLine: <path d="M3.6 20.2V4.4M3.6 20.2h16.8M6.4 16.4l3.9-4.8 3.1 2.7 5.2-6.6" />,
  // progression: a clear rising trend with its own forward arrow
  chartLineUp: <><path d="M3.8 19.8V4.4M3.8 19.8h16.4" /><path d="m6.4 15.8 3.6-4.2 3.2 2.3 5.4-6.4" /><path d="M15.5 7.5h3.1v3.1" /></>,
  dot: <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />,
  more: <><circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none" /></>,
  // the drag handle: two columns of three dots, the grip a pointer-device user looks for
  grip: <>{[6.2, 12, 17.8].map(y => [9.2, 14.8].map(x => <circle key={x + '-' + y} cx={x} cy={y} r="1.5" fill="currentColor" stroke="none" />))}</>,
  // reorder by dragging: up and down chevrons stacked, where the grip above is for a mouse
  chevronsUpDown: <path d="m7.6 9.4 4.4-4.4 4.4 4.4M7.6 14.6l4.4 4.4 4.4-4.4" />,
  // a rotation: the routines go round in a loop (shuffle stays for freestyle)
  repeat: <><path d="m17.6 4.4 2.4 2.4-2.4 2.4" /><path d="M4.4 11.6V10a3.2 3.2 0 0 1 3.2-3.2H20" /><path d="m6.4 19.6-2.4-2.4 2.4-2.4" /><path d="M19.6 12.4V14a3.2 3.2 0 0 1-3.2 3.2H4" /></>,
  // share or export: out of the box (download is the way in)
  share: <><path d="M12 14.4V3.8M8.4 7.4 12 3.8l3.6 3.6" /><path d="M8 10.2H6.6a2 2 0 0 0-2 2v6.2a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-6.2a2 2 0 0 0-2-2H16" /></>,
  note: <><rect x="4.6" y="3.6" width="14.8" height="16.8" rx="2.6" /><path d="M8.4 8.6h7.2M8.4 12h7.2M8.4 15.4h4" /></>,
  history: <><path d="M4.5 12.2a7.6 7.6 0 1 0 2.5-5.6" /><path d="M4.1 4.4v4.3h4.3" /><path d="M12 8.3v4.2l3.1 1.9" /></>,
  signOut: <><path d="M14.2 4.6H7a1.9 1.9 0 0 0-1.9 1.9v11a1.9 1.9 0 0 0 1.9 1.9h7.2" /><path d="m16.8 8.4 3.6 3.6-3.6 3.6M20.4 12H10.2" /></>,
  shuffle: <><path d="M3.6 7.2h2.9c1.6 0 2.8.9 3.8 2.4l3 4.8c1 1.5 2.2 2.4 3.8 2.4h2.9M3.6 16.8h2.9c1.6 0 2.8-.9 3.8-2.4l.7-1.1M15.6 9.9l.7-1.1c1-1.5 2.2-2.4 3.8-2.4h1.9" /><path d="m17.9 4.3 2.8 2.1-2.8 2.1M17.9 14.7l2.8 2.1-2.8 2.1" /></>,
  info: <><circle cx="12" cy="12" r="8.2" /><path d="M12 11v5.4" /><circle cx="12" cy="7.9" r=".9" fill="currentColor" stroke="none" /></>,
  // Three position-detection squares plus a scatter of modules — reads as "QR / scan this"
  // at tab-bar size without trying to draw a real (unscannable) code.
  qr: <><rect x="3.6" y="3.6" width="6" height="6" rx="1.2" /><rect x="14.4" y="3.6" width="6" height="6" rx="1.2" /><rect x="3.6" y="14.4" width="6" height="6" rx="1.2" /><path d="M14.4 14.4h2.4v2.4M20.4 14.4v.01M14.4 20.4h.01M17.4 17.4h3M17.4 20.4h3" /></>,
  camera: <><path d="M3.6 8.8a2 2 0 0 1 2-2h1.9l1.3-2.1h6.4l1.3 2.1h1.9a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2Z" /><circle cx="12" cy="12.8" r="3.3" /></>,
  cameraSwitch: <><path d="M3.6 8.8a2 2 0 0 1 2-2h1.9l1.3-2.1h6.4l1.3 2.1h1.9a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2Z" /><path d="M8.2 12.2a3.9 3.9 0 0 1 6.7-2.4l.9 1.1M15.8 8.7v2.2h-2.2M15.8 13.4a3.9 3.9 0 0 1-6.7 2.4l-.9-1.1M8.2 16.9v-2.2h2.2" /></>,
  video: <><rect x="3.4" y="6.4" width="12.2" height="11.2" rx="2.4" /><path d="m15.6 10 5-3.4v10.8l-5-3.4" /></>,
  image: <><rect x="3.6" y="4.8" width="16.8" height="14.4" rx="2.6" /><circle cx="8.6" cy="9.6" r="1.7" /><path d="m4.4 17.4 4.8-4.6 3.3 3 3-2.6 4.1 4" /></>,
  warning: <><path d="M12 3.4 21.2 19.4H2.8Z" /><path d="M12 9.6v4.4" /><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none" /></>,

  /* ---- v1.3.11: one icon per concept (the Settings redesign names them) ---- */
  // sound, not "notification": a speaker with two waves
  speaker: <><path d="M4.6 9.4h3.2l4.6-3.8v12.8l-4.6-3.8H4.6Z" /><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" /></>,
  mic: <><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v4M8.5 21h7" /></>,
  volume2: <><path d="M4.6 9.4h3.2l4.6-3.8v12.8l-4.6-3.8H4.6Z" /><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.8a7.4 7.4 0 0 1 0 10.4" /></>,
  volume: <><path d="M4.6 9.4h3.2l4.6-3.8v12.8l-4.6-3.8H4.6Z" /><path d="M15.6 9.2a4 4 0 0 1 0 5.6" /></>,
  volumeX: <><path d="M4.6 9.4h3.2l4.6-3.8v12.8l-4.6-3.8H4.6Z" /><path d="m15.5 9.5 5 5M20.5 9.5l-5 5" /></>,
  volumeMute: <><path d="M4.6 9.4h3.2l4.6-3.8v12.8l-4.6-3.8H4.6Z" /><path d="m15.5 9.5 5 5M20.5 9.5l-5 5" /></>,
  // a phone with buzz marks on both sides
  vibrate: <><rect x="8" y="4.2" width="8" height="15.6" rx="2" /><path d="M4.8 9v6M19.2 9v6M2.6 10.6v2.8M21.4 10.6v2.8" /></>,
  // keep the screen on (sun stays flash and the light theme)
  phoneScreen: <><rect x="6.6" y="3.4" width="10.8" height="17.2" rx="2.4" /><path d="M10.6 5.8h2.8" /></>,
  mobile: <><rect x="6.6" y="3.4" width="10.8" height="17.2" rx="2.4" /><path d="M10.6 5.8h2.8" /><path d="M10.6 17.8h2.8" /></>,
  device: <><rect x="6.6" y="3.4" width="10.8" height="17.2" rx="2.4" /><path d="M10.6 5.8h2.8" /><path d="M10.6 17.8h2.8" /></>,
  ruler: <><rect x="3.4" y="8" width="17.2" height="8" rx="1.6" /><path d="M7 8v3M10.4 8v2M13.8 8v3M17.2 8v2" /></>,
  palette: <><path d="M12 3.6a8.4 8.4 0 0 0 0 16.8c1.2 0 1.8-.7 1.8-1.6 0-1.1-.9-1.4-.9-2.4 0-.9.7-1.5 1.6-1.5h2.2a3.6 3.6 0 0 0 3.6-3.6c0-4.3-3.8-7.7-8.3-7.7Z" /><circle cx="8" cy="11.2" r="1.1" /><circle cx="11" cy="7.6" r="1.1" /><circle cx="15.2" cy="8.4" r="1.1" /></>,
  // swap or replace: two opposed arrows
  swap: <path d="M4.4 8.2h14.4M15.2 4.6l3.6 3.6-3.6 3.6M19.6 15.8H5.2M8.8 12.2l-3.6 3.6 3.6 3.6" />,
  // the workout layout, and its Cards option: two stacked cards
  layout: <><rect x="4" y="4" width="16" height="7" rx="2" /><rect x="4" y="13" width="16" height="7" rx="2" /></>,
  layers: <><path d="m12 3 8.5 4.5L12 12 3.5 7.5Z" /><path d="m3.5 12 8.5 4.5 8.5-4.5" /><path d="m3.5 16.5 8.5 4.5 8.5-4.5" /></>,
  // per side: one line down the middle, an arrow out to each side
  sides: <><path d="M12 3.6v16.8" /><path d="M8.6 8.4 5.2 12l3.4 3.6M15.4 8.4l3.4 3.6-3.4 3.6" /></>,
  hourglass: <path d="M6.8 3.8h10.4M6.8 20.2h10.4M8 3.8v2.6c0 2.2 4 3.6 4 5.6s-4 3.4-4 5.6v2.6M16 3.8v2.6c0 2.2-4 3.6-4 5.6s4 3.4 4 5.6v2.6" />,
  // effort per set (RIR / RPE)
  gauge: <><path d="M4.2 16.6a8 8 0 1 1 15.6 0" /><path d="m12 14.4 3.6-4.6" /><circle cx="12" cy="14.6" r="1.2" /></>,
  // don't count for progression, and a deload routine (pause is only for pausing)
  chartLineSlash: <><path d="M3.6 20.2V4.4M3.6 20.2h16.8M6.4 16.4l3.9-4.8 3.1 2.7 5.2-6.6" /><path d="M4.6 4.6 19.8 19.8" /></>,
  // deload: the training trend is intentionally paused for recovery
  chartLinePause: <><path d="M3.8 19.8V4.4M3.8 19.8h16.4M6.4 15.8l3.6-4.2 2.4 1.7" /><path d="M15.7 7.4v5.2M19 7.4v5.2" /></>,
  // warm-up (flame is the streak only)
  sunrise: <path d="M3.6 17.4h16.8M7.6 17.4a4.4 4.4 0 0 1 8.8 0M12 6.4v2.4M5.4 10.2 7 11.8M18.6 10.2 17 11.8M8.4 20.4h7.2" />,
  plusCircle: <><circle cx="12" cy="12" r="8.2" /><path d="M12 8.2v7.6M8.2 12h7.6" /></>,
  // a timed set's clock (timer stays the rest timer)
  stopwatch: <><circle cx="12" cy="13.4" r="7.2" /><path d="M12 9.6v3.8M9.6 3.4h4.8M18 7.2l1.4-1.4" /></>,
  // exercise settings: two sliders
  slider: <><path d="M4.4 7.4h9.2M17.8 7.4h1.8M4.4 16.6h1.8M10.4 16.6h9.2" /><circle cx="15.7" cy="7.4" r="2.1" /><circle cx="8.3" cy="16.6" r="2.1" /></>,
  filter: <><path d="M3.5 5.5h17M6.5 12h11M9.5 18.5h5" /></>,
  menu: <path d="M4.5 7h15M4.5 12h15M4.5 17h15" />,

  /* ---- v1.3.11 icon sweep: the meanings shuffle, pause and friends used to share ---- */
  // the Compact layout: four tight rows, where `list` has three with bullets
  compact: <path d="M4.4 6.4h15.2M4.4 10.1h15.2M4.4 13.9h15.2M4.4 17.6h15.2" />,
  // convert the numbers to the other unit
  calculator: <><rect x="5.4" y="3.4" width="13.2" height="17.2" rx="2.6" /><path d="M8.6 7.6h6.8M9 12h.01M12 12h.01M15 12h.01M9 16.2h.01M12 16.2h.01M15 16.2h.01" /></>,
  // merge an import into what is already here: two lines that become one
  merge: <><path d="M6.4 3.8v3.4c0 3 5.6 4.6 5.6 8.2v4.8M17.6 3.8v3.4c0 3-5.6 4.6-5.6 8.2" /><path d="m8.8 17 3.2 3.2 3.2-3.2" /></>,
  // pyramid sets: the weight steps up set by set
  steps: <path d="M3.6 19.8h4.6v-4.6h4.6v-4.6h4.6V6h3" />,
  // a note pinned to show next time (flag is Finish workout)
  pin: <path d="M9.2 3.8h5.6M10.2 3.8v5.4l-3.4 3.8h10.4l-3.4-3.8V3.8M12 13v7.2" />,
  // copy to the clipboard: two overlapping sheets
  copy: <><rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.4" /><path d="M15.6 8.4v-2A2.4 2.4 0 0 0 13.2 4H6.4A2.4 2.4 0 0 0 4 6.4v6.8a2.4 2.4 0 0 0 2.4 2.4h2" /></>,
  // a passkey (key is the password, lock is "stays on this device")
  fingerprint: <><path d="M5.2 9.2a7.8 7.8 0 0 1 13.6 0" /><path d="M4.8 14.4v-1.2a7.2 7.2 0 0 1 .4-2.4M18.8 9.2a7.6 7.6 0 0 1 .4 2.6v3" /><path d="M8.6 20a9.6 9.6 0 0 1-1.2-4.6v-2.2a4.6 4.6 0 0 1 9.2 0v1.6" /><path d="M12 13v2.6a9.4 9.4 0 0 0 1.6 5" /><path d="M16.6 18.2v.6c0 .6.1 1.2.2 1.6" /></>,
  // how a message sounds (the nudge tone)
  chat: <path d="M5.6 4.8h12.8a2.2 2.2 0 0 1 2.2 2.2v8a2.2 2.2 0 0 1-2.2 2.2H11l-4.4 3.4v-3.4h-1a2.2 2.2 0 0 1-2.2-2.2V7a2.2 2.2 0 0 1 2.2-2.2Z" />,
  // hydration drop & cup & coffee
  drop: <path d="M12 2.8c-3.8 4.6-6.4 8.2-6.4 11.6a6.4 6.4 0 0 0 12.8 0c0-3.4-2.6-7-6.4-11.6Z" />,
  cup: <><path d="M5.2 6.8h11.6v8.4a3.8 3.8 0 0 1-3.8 3.8H9a3.8 3.8 0 0 1-3.8-3.8V6.8Z" /><path d="M16.8 9.2h2.2a2 2 0 0 1 2 2v1.2a2 2 0 0 1-2 2h-2.2" /></>,
  coffee: <><path d="M4.5 7.5h12v7a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4v-7Z" /><path d="M16.5 9.5h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-2M8 3.6v1.8M11 3.2v2.2M14 3.6v1.8M3.6 20.4h15.2" /></>,
  tag: <><path d="M12.5 3.5H6a2 2 0 0 0-2 2V12l9.5 9.5a2.1 2.1 0 0 0 3 0l5-5a2.1 2.1 0 0 0 0-3L14 3.5Z" /><circle cx="8" cy="7.5" r="1.2" fill="currentColor" stroke="none" /></>,
  arrowPath: <><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 21h5v-5" /></>,
  cross: <path d="M9 3.5h6v5.5h5.5v6H15v5.5H9V15H3.5V9H9Z" />,

  /* ---- mobility, route & activity ---- */
  distance: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18h3.5a4 4 0 0 0 4-4V8.5" /></>,
  briefcase: <><rect x="3.5" y="7.5" width="17" height="13" rx="2.5" /><path d="M9 7.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2.5M3.5 12.5h17M10.5 12.5v2h3v-2" /></>,
  shoppingBag: <><path d="M5.5 8.5h13l-1.2 11.5a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8L5.5 8.5Z" /><path d="M9 11V6a3 3 0 0 1 6 0v5" /></>,
  tree: <><path d="M12 21v-5M12 3a6 6 0 0 0-5.3 8.8 4.5 4.5 0 0 0 1.8 7.2h7a4.5 4.5 0 0 0 1.8-7.2A6 6 0 0 0 12 3Z" /></>,
  circleDot: <><circle cx="12" cy="12" r="8.2" /><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" /></>,
  walk: <><circle cx="13" cy="4" r="2" /><path d="m13 6-2 5 3 3-1 6M9 13l2-2 2-2M11 11 8 16" /></>,

  /* ---- womens health & wellness extras ---- */
  rotateCcw: <><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></>,
  xCircle: <><circle cx="12" cy="12" r="8.2" /><path d="m9 9 6 6M15 9l-6 6" /></>,
  checkSquare: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8.5 12 2.5 2.5 5-5" /></>,
  package: <><path d="m16.5 9.4-4.5 2.6-4.5-2.6m9 0-4.5-2.6-4.5 2.6m9 0v5.2l-4.5 2.6m-4.5-7.8v5.2l4.5 2.6" /><path d="m3.3 7 8.7-5 8.7 5v10l-8.7 5-8.7-5Z" /></>,
  smile: <><circle cx="12" cy="12" r="8.2" /><path d="M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5" /><circle cx="9" cy="9.5" r="1" fill="currentColor" stroke="none" /><circle cx="15" cy="9.5" r="1" fill="currentColor" stroke="none" /></>,
  frown: <><circle cx="12" cy="12" r="8.2" /><path d="M16 16s-1.5-2-4-2-4 2-4 2" /><circle cx="9" cy="9.5" r="1" fill="currentColor" stroke="none" /><circle cx="15" cy="9.5" r="1" fill="currentColor" stroke="none" /></>,
  navigation: <path d="m3 11 19-9-9 19-2-8-8-2Z" />,
  pill: <><path d="m10.5 20.5 7-7a4.95 4.95 0 1 0-7-7l-7 7a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></>,
  supplementBottle: <><rect x="7.5" y="3.5" width="9" height="3.5" rx="1" /><rect x="6" y="7" width="12" height="13.5" rx="2.5" /><path d="M10 13.75h4m-2-2v4" /></>,
  book: <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />,
}

// Aliases for common synonyms
P.sound = P.speaker
P.home = P.house
P.clockRotate = P.history
P.x = P.xmark
P.close = P.xmark
P.search = P.magnifier
P.sliderVertical = P.slider
P.resume = P.play
P.droplets = P.drop
P.droplet = P.drop
P.hamburger = P.menu
P.sliders = P.slider
P.edit = P.pencil
P.editNote = P.pencil
P.refresh = P.arrowPath
P.sync = P.arrowPath
P['arrow-path'] = P.arrowPath
P['arrow-right'] = P.arrowRight
P['arrow-left'] = P.arrowLeft
P['chevron-right'] = P.chevronRight
P['chevron-left'] = P.chevronLeft
P['chevron-down'] = P.chevronDown
P['chevron-up'] = P.chevronUp
P['share-2'] = P.share
P['trending-up'] = P.trendingUp
P['trending-down'] = P.trendingDown
P['message-square'] = P.chat
P['check-circle'] = P.checkCircle
P.award = P.trophy
P.settings = P.gear
P.building = <><rect x="4" y="3.5" width="16" height="17" rx="2" /><path d="M8 7.5h1.5M14.5 7.5h1.5M8 11.5h1.5M14.5 11.5h1.5M10.5 20.5v-4.5h3v4.5" /></>
P['bar-chart-2'] = P.chart
P['bar-chart'] = P.chart
P.speed = <><path d="M4.2 16.6a8 8 0 1 1 15.6 0" /><path d="m12 14.4 3.6-4.6" /><circle cx="12" cy="14.6" r="1.2" /></>
P.speedometer = P.speed
P.gauge = P.speed
P.activity = P.chartLine
P.water = P.drop
P.zap = P.bolt
P.flames = P.flame
P.utensils = P.plate
P.food = P.apple
P.users = <><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" /><circle cx="16.5" cy="8" r="2.4" /><path d="M15 13.5a4.5 4.5 0 0 1 5.5 6" /></>
P.creditCard = <><rect x="3.4" y="5.4" width="17.2" height="13.2" rx="2.4" /><path d="M3.4 9.8h17.2M7.2 14.6h3.4" /></>
P.fileText = <><rect x="4.8" y="3.6" width="14.4" height="16.8" rx="2.4" /><path d="M8.4 8.2h7.2M8.4 12h7.2M8.4 15.8h4.4" /></>
P.alertCircle = P.warning
P['alert-circle'] = P.warning
P.alertTriangle = P.warning
P['alert-triangle'] = P.warning
P.documentText = P.fileText
P['document-text'] = P.fileText
P.arrowRotate = P.arrowPath
P['arrow-rotate'] = P.arrowPath
P.checkCircle2 = P.checkCircle
P['check-circle-2'] = P.checkCircle
P.batteryCharging = <><rect x="3.4" y="6.4" width="15" height="11.2" rx="2.2" /><path d="M18.4 10.2h1.6v3.6h-1.6M11.2 9.2 8.8 12.4h3.6l-1.6 3.4" /></>
P.battery = P.batteryCharging
P['battery-charging'] = P.batteryCharging
P.rest = P.batteryCharging
P.mapPin = <><path d="M12 21.5s-7-5.5-7-11.5a7 7 0 1 1 14 0c0 6-7 11.5-7 11.5Z" /><circle cx="12" cy="10" r="2.5" /></>
P.phone = <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
P.thermometer = <><path d="M14 14.8V3.5a2 2 0 0 0-4 0v11.3a4 4 0 1 0 4 0Z" /><path d="M12 9v4" /></>
P.sensors = <><path d="M5 19a10 10 0 0 1 0-14M8 16a6 6 0 0 1 0-8M12 12h.01" /><path d="M19 5a10 10 0 0 1 0 14M16 8a6 6 0 0 1 0 8" /></>
P.flower = <><circle cx="12" cy="12" r="3" /><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5Z" /></>
P.ghost = <><path d="M12 3a7 7 0 0 0-7 7v10l2.5-2 2.5 2 2-2 2 2 2.5-2 2.5 2V10a7 7 0 0 0-7-7Z" /><circle cx="9.5" cy="10" r="1.2" fill="currentColor" stroke="none" /><circle cx="14.5" cy="10" r="1.2" fill="currentColor" stroke="none" /></>
P.eye = <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>
P.eyeOff = <><path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c6.5 0 10 8 10 8a17.6 17.6 0 0 1-2.8 4.1M6.6 6.6A17.7 17.7 0 0 0 2 12s3.5 8 10 8a10.4 10.4 0 0 0 5.4-1.5" /><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2M3 3l18 18" /></>
P.instagram = <><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeWidth="2" strokeLinecap="round" /></>
P.telegram = <path d="M21.5 2 2 9.5l7 3 2.5 7.5L15 15l6.5-13z" />
P.whatsapp = <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
P.bale = <><path d="M12 2C6.48 2 2 6.48 2 12c0 2.17.7 4.18 1.9 5.82L2.5 21.5l3.86-1.32C7.94 21.24 9.89 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" /><path d="M8 12.5l2.5 2.5 5.5-5.5" /></>
P.tiktok = <><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" /></>

  /* ---- documents, export & administrative ---- */
  P.file = <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" /></>
  P.pdf = <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M7.5 12h2.2a1.3 1.3 0 0 1 0 2.6H7.5V17M7.5 14.6h2.2M12 12v5m0-5h1.8a1.6 1.6 0 0 1 0 3.2H12m0-3.2v5M16.5 12h2.5M16.5 14.5h1.8M16.5 12v5" strokeWidth="1.3" /></>
  P.filePdf = P.pdf
  P.fileDown = <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M12 11v6M9.5 14.5 12 17l2.5-2.5" /></>
  P.printer = <><path d="M6 9V3.5h12V9M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="13.5" width="12" height="7.5" rx="1.2" /><circle cx="18" cy="11.5" r=".9" fill="currentColor" stroke="none" /></>
  P['shield-check'] = <><path d="M12 3.6 5 6.2v5.5c0 4 2.9 7.5 7 8.7 4.1-1.2 7-4.7 7-8.7V6.2Z" /><path d="m9 11.8 2.2 2.2 4.2-4.4" /></>
  P.shieldCheck = P['shield-check']
  P['shield-exclamation'] = <><path d="M12 3.6 5 6.2v5.5c0 4 2.9 7.5 7 8.7 4.1-1.2 7-4.7 7-8.7V6.2Z" /><path d="M12 8.8v4.2" /><circle cx="12" cy="15.8" r=".9" fill="currentColor" stroke="none" /></>
  P.shieldExclamation = P['shield-exclamation']
  P['badge-check'] = <><circle cx="12" cy="12" r="8.2" /><path d="m8.5 12 2.4 2.4 4.6-4.8" /></>
  P.badgeCheck = P['badge-check']
  P.adjustments = P.slider
  P.user = P.person
  P['chart-bar'] = P.chart
  P.chartBar = P.chart
  P['volume-2'] = P.volume2
  P['volume-x'] = P.volumeX
  P.volume1 = P.volume
  P['volume-mute'] = P.volumeMute
  P.sound = P.volume2
  P.audio = P.volume2
  P.speakerWave = P.volume2
  P['speaker-wave'] = P.volume2
  P.speakerMute = P.volumeX
  P['speaker-mute'] = P.volumeX
  P.meal = P.plate
  P['shopping-bag'] = P.shoppingBag
  P.work = P.briefcase
  P.commute = P.briefcase
  P.park = P.tree
  P.route = P.distance
  P.location = P.mapPin
  P.alert = P.warning
  P.footprints = P.walk
  P.barChart2 = P.chart
  P.barChart = P.chart
  P['bar-chart-2'] = P.chart
  P['bar-chart'] = P.chart
  P['rotate-ccw'] = P.rotateCcw
  P['x-circle'] = P.xCircle
  P['check-square'] = P.checkSquare
  P.tune = P.slider
  P.edit_note = P.pencil
  P.editNote = P.pencil
  P['edit-note'] = P.pencil
  P.menu_book = P.book
  P.menuBook = P.book
  P['menu-book'] = P.book
  P.track_changes = P.target
  P.trackChanges = P.target
  P['track-changes'] = P.target
  P['trending-flat'] = P.trendingFlat
  P.trending_flat = P.trendingFlat
  P.verified = P.badgeCheck
  P.hourglassBottom = P.hourglass
  P['hourglass-bottom'] = P.hourglass
  P.leaf = <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>
  P.wine = <><path d="M8 22h8M12 15v7M7 2h10v6a5 5 0 0 1-10 0V2Z" /></>
  P.linkOff = <><path d="m9 15-6 6M15 9l6-6M9 6a5 5 0 0 1 5-5M15 18a5 5 0 0 1-5 5" /><path d="m2 2 20 20" /></>
  P['link-off'] = P.linkOff
  P.personAdd = <><circle cx="9" cy="8" r="3.8" /><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M19 8v6M16 11h6" /></>
  P['person-add'] = P.personAdd
  P.timerOff = <><path d="M10 2h4M12 14v-4M4 4l16 16" /><circle cx="12" cy="14" r="8" /></>
  P['timer-off'] = P.timerOff
  P.wind = <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2" />
  P.heartHandshake = <><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></>
  P.volunteerActivism = P.heartHandshake
  P['volunteer-activism'] = P.heartHandshake
  // heart rate telemetry (heart is the organ, this is the beat trace across it)
  P.heartPulse = <><path d="M12 20c-.4 0-.8-.1-1-.4l-6.2-6a4.6 4.6 0 0 1 0-6.6 4.4 4.4 0 0 1 6.2 0l1 1 1-1a4.4 4.4 0 0 1 6.2 0 4.6 4.6 0 0 1 0 6.6l-6.2 6c-.2.3-.6.4-1 .4Z" /><path d="M7 12h2.4l1.2-2.2 1.8 4.4 1-2.2h2.4" /></>
  P.bellOff = P.bellSlash
  P['bell-off'] = P.bellSlash
  P.notifications_off = P.bellSlash
  P['notifications-off'] = P.bellSlash
  P.autorenew = P.arrowPath
  P.refreshCw = P.arrowPath
  P['refresh-cw'] = P.arrowPath
  P.arrowClockwise = P.arrowPath
  P.send = P.arrowUpRight
  P.pieChart = P.chart
  P.visibility = P.eye
  P.bedtime = P.moon
  P.monitor_heart = P.activity
  P.monitorHeart = P.activity
  P['monitor-heart'] = P.activity
  P.plane = <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z" />
  P.bandage = <><rect x="8.8" y="3.6" width="6.4" height="16.8" rx="3.2" transform="rotate(45 12 12)" /><rect x="8.8" y="3.6" width="6.4" height="16.8" rx="3.2" transform="rotate(-45 12 12)" /><circle cx="12" cy="12" r=".8" fill="currentColor" stroke="none" /></>


export const ICON_NAMES = Object.keys(P)

/**
 * <Icon name="flame" />           — inherits font-size via `1em` sizing
 * <Icon name="flame" size={28} /> — explicit pixel size
 */
function Icon({ name, size, className = '', style, ...rest }) {
  const d = P[name]
  if (!d) return null
  const s = size ? { width: size, height: size } : null
  return (
    <svg
      className={'icn ' + className}
      data-icon={name}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={s ? { ...s, ...style } : style}
      {...rest}
    >
      {d}
    </svg>
  )
}

export default memo(Icon)
