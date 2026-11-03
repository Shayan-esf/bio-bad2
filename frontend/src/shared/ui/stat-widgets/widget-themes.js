/**
 * Shared color and lighting themes for 3D stat action widgets.
 * 3 reactive states based on user performance:
 * - optimal: Peak performance, high energy, vibrant emerald & cyan
 * - moderate: Balanced, steady consistency, cyber blue & electric indigo
 * - attention: Adjustment needed, warning/recovery, radiant amber & crimson
 */

export const WIDGET_THEMES = {
  optimal: {
    id: 'optimal',
    labelFa: 'وضعیت ایده‌آل',
    primary: '#10B981',
    primaryLight: '#34D399',
    secondary: '#06B6D4',
    secondaryLight: '#67E8F9',
    glow: 'rgba(16, 185, 129, 0.45)',
    glowSoft: 'rgba(6, 182, 212, 0.2)',
    surfaceDark: '#0B1329',
    surfaceMid: '#162238',
    surfaceGlass: 'rgba(16, 185, 129, 0.12)',
    specular: '#FFFFFF',
    rim: '#A7F3D0',
    accent: '#34D399',
  },
  moderate: {
    id: 'moderate',
    labelFa: 'پایدار و استاندارد',
    primary: '#3B82F6',
    primaryLight: '#60A5FA',
    secondary: '#8B5CF6',
    secondaryLight: '#A78BFA',
    glow: 'rgba(59, 130, 246, 0.45)',
    glowSoft: 'rgba(139, 92, 246, 0.2)',
    surfaceDark: '#0B1329',
    surfaceMid: '#1E293B',
    surfaceGlass: 'rgba(59, 130, 246, 0.12)',
    specular: '#FFFFFF',
    rim: '#BFDBFE',
    accent: '#60A5FA',
  },
  attention: {
    id: 'attention',
    labelFa: 'نیاز به تنظیم',
    primary: '#F59E0B',
    primaryLight: '#FBBF24',
    secondary: '#EF4444',
    secondaryLight: '#F87171',
    glow: 'rgba(245, 158, 11, 0.45)',
    glowSoft: 'rgba(239, 68, 68, 0.2)',
    surfaceDark: '#1C130B',
    surfaceMid: '#2D1F17',
    surfaceGlass: 'rgba(245, 158, 11, 0.12)',
    specular: '#FFFFFF',
    rim: '#FDE68A',
    accent: '#FBBF24',
  },
}

export const WIDGET_STATES = [
  { id: 'optimal', labelFa: 'ایده‌آل', color: 'emerald' },
  { id: 'moderate', labelFa: 'پایدار', color: 'blue' },
  { id: 'attention', labelFa: 'تنظیم', color: 'amber' },
]
