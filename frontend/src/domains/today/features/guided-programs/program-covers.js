const PAIN_COVERS = {
  'back-relief': 'lower-back',
  'shoulder-relief': 'shoulder',
  'neck-relief': 'neck',
  'hip-relief': 'sciatica-arad',
  'knee-relief': 'knee',
  'wrist-relief': 'wrist',
}

export function getProgramCover(program) {
  const painCover = PAIN_COVERS[program.visualVariant]
  return painCover
    ? `/img/pain-relief-banners/${painCover}.webp`
    : `/img/home-program-banners/${program.id}.webp`
}
