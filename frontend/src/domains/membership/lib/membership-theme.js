// Membership visual tier configurations (Gold, VIP, Silver, Standard)
// Pure theme tokens: gradients, glows, colors, borders, and localized labels.

export const MEMBERSHIP_TIERS = {
  gold: {
    nameFa: 'اشتراک طلایی',
    nameEn: 'Gold Pass',
    gradient: 'linear-gradient(135deg, #1E1B18 0%, #2A2318 50%, #151412 100%)',
    accentGlow: 'rgba(234, 179, 8, 0.25)',
    badgeBg: 'linear-gradient(90deg, #F59E0B, #D97706)',
    chipColor: '#FBBF24',
    border: 'rgba(234, 179, 8, 0.35)',
  },
  vip: {
    nameFa: 'اشتراک VIP',
    nameEn: 'VIP Platinum',
    gradient: 'linear-gradient(135deg, #181524 0%, #221733 50%, #12101A 100%)',
    accentGlow: 'rgba(168, 85, 247, 0.3)',
    badgeBg: 'linear-gradient(90deg, #A855F7, #7C3AED)',
    chipColor: '#C084FC',
    border: 'rgba(168, 85, 247, 0.4)',
  },
  silver: {
    nameFa: 'اشتراک نقره‌ای',
    nameEn: 'Silver Pass',
    gradient: 'linear-gradient(135deg, #1A1F26 0%, #202936 50%, #13171F 100%)',
    accentGlow: 'rgba(59, 130, 246, 0.25)',
    badgeBg: 'linear-gradient(90deg, #3B82F6, #2563EB)',
    chipColor: '#93C5FD',
    border: 'rgba(59, 130, 246, 0.35)',
  },
  standard: {
    nameFa: 'اشتراک استاندارد',
    nameEn: 'Standard Pass',
    gradient: 'linear-gradient(135deg, #18181B 0%, #27272A 50%, #09090B 100%)',
    accentGlow: 'rgba(113, 113, 122, 0.25)',
    badgeBg: 'linear-gradient(90deg, #71717A, #52525B)',
    chipColor: '#A1A1AA',
    border: 'rgba(113, 113, 122, 0.35)',
  },
}

export function getTierConfig(tier) {
  return MEMBERSHIP_TIERS[tier] || MEMBERSHIP_TIERS.gold
}
