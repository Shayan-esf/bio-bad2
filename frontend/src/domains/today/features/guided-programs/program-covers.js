const PAIN_COVERS = {
  'back-relief': 'lower-back-blue',
  'shoulder-relief': 'shoulder',
  'neck-relief': 'neck',
  'hip-relief': 'sciatica-arad-blue',
  'knee-relief': 'knee',
  'wrist-relief': 'wrist',
}

export function getProgramCover(program) {
  const painCover = PAIN_COVERS[program.visualVariant]
  return painCover
    ? `/img/pain-relief-banners-v2/${painCover}.webp`
    : `/img/home-program-banners-v2/${program.id}.webp`
}
