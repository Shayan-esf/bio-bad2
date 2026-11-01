// Static pieces of the gym profile sheet, published from one path so GymProfileModal and the
// domain barrel keep their imports. Each section lives in ./gym-profile/ and the session
// helpers live in ../lib/; this file only names the surface.
export { Section } from './gym-profile/Section.jsx'
export { GymCapacityCard } from './gym-profile/GymCapacityCard.jsx'
export { GymSchedule } from './gym-profile/GymSchedule.jsx'
export { GymMembershipSteps } from './gym-profile/GymMembershipSteps.jsx'
export { GymFaq } from './gym-profile/GymFaq.jsx'
export { GymAboutSection } from './gym-profile/GymAboutSection.jsx'
export { GymEquipmentAccordion } from './gym-profile/GymEquipmentAccordion.jsx'

export { normalizeGymSessions, gymAudience } from '../lib/gym-profile-sessions.js'

export { BioPadGymServicesSection, GymPromotionsCard, GymSocialChannelsSection, GymTuitionAndPlansSection } from './GymBioPadServices.jsx'
