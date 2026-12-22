import { normalizeCertificates, normalizeGallery } from '@domains/coaching/lib/coach-media.js'

export function buildCoachProfileChanges({
  coach,
  name,
  category,
  location,
  maxCapacity,
  phone,
  email,
  tiktok,
  photoUrl,
  cardPhotoUrl,
  experienceYears,
  classesCount,
  onlineTrainees,
  virtualUsersCount,
  bio,
  aboutStructured,
  specialty,
  servicesText,
  galleryPreview,
  certificatesPreview,
  instagram,
  telegram,
  whatsapp,
  bale,
  showInDedicatedSheet,
  packages,
  honors,
  caseStudies,
  careerTimeline,
}) {
  const sessionPkg = packages.find(p => p.id === 'single_session' || p.category === 'private_session')
  const monthlyPkg = packages.find(p => p.id === 'monthly_plan' || p.category === 'combo')
  const vipPkg = packages.find(p => p.id === 'vip_coaching' || p.category === 'vip')

  const parsedServices = servicesText
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)

  return {
    name: name.trim(),
    category,
    location: location.trim(),
    maxCapacity: Number(maxCapacity) || 20,
    phone: phone.trim(),
    email: email.trim(),
    tiktok: tiktok.trim(),
    photoUrl: photoUrl.trim(),
    cardPhotoUrl: cardPhotoUrl.trim(),
    experienceYears: experienceYears === '' ? undefined : Number(experienceYears) || 0,
    classesCount: classesCount === '' ? undefined : Number(classesCount) || 0,
    onlineTrainees: onlineTrainees === '' ? undefined : Number(onlineTrainees) || 0,
    virtualUsersCount: virtualUsersCount === '' ? undefined : Number(virtualUsersCount) || 0,
    bio: bio.trim(),
    aboutStructured: aboutStructured || undefined,
    specialty: specialty.trim(),
    gallery: normalizeGallery(galleryPreview),
    certificates: normalizeCertificates(certificatesPreview),
    instagram: instagram.trim(),
    telegram: telegram.trim(),
    whatsapp: whatsapp.trim(),
    bale: bale.trim(),
    sessionPrice: sessionPkg ? sessionPkg.price : (Number(coach.sessionPrice) || 400000),
    monthlyPackagePrice: monthlyPkg ? monthlyPkg.price : (Number(coach.monthlyPackagePrice) || 1400000),
    vipPackagePrice: vipPkg ? vipPkg.price : (Number(coach.vipPackagePrice) || 2800000),
    showInDedicatedSheet,
    packages,
    honors,
    caseStudies,
    careerTimeline,
    gymClasses: Array.isArray(coach.gymClasses) ? coach.gymClasses : [],
    services: parsedServices.length ? parsedServices : (coach.services || []),
  }
}

export function buildUpdatedCoachPreview(baseCoach, fields) {
  const {
    name, category, location, maxCapacity, phone, email, tiktok,
    careerTimeline, packages, honors, caseStudies, bio, specialty,
    photoUrl, cardPhotoUrl, experienceYears, classesCount, onlineTrainees, virtualUsersCount,
  } = fields
  return {
    ...baseCoach,
    name: name.trim() || baseCoach.name,
    category,
    location: location.trim(),
    maxCapacity: Number(maxCapacity) || 20,
    phone: phone.trim(),
    email: email.trim(),
    tiktok: tiktok.trim(),
    careerTimeline,
    packages,
    honors,
    caseStudies,
    bio: bio.trim(),
    specialty: specialty.trim(),
    photoUrl: photoUrl.trim(),
    cardPhotoUrl: cardPhotoUrl.trim(),
    experienceYears: experienceYears === '' ? baseCoach.experienceYears : Number(experienceYears) || 0,
    classesCount: classesCount === '' ? baseCoach.classesCount : Number(classesCount) || 0,
    onlineTrainees: onlineTrainees === '' ? baseCoach.onlineTrainees : Number(onlineTrainees) || 0,
    virtualUsersCount: virtualUsersCount === '' ? baseCoach.virtualUsersCount : Number(virtualUsersCount) || 0,
    hasPendingUpdate: true,
  }
}
