/* Athlete body-profile geometry presets and color palettes for muscle overlay rendering. */
export const BODY_PROFILES = {
  male: {
    waistPinch: .03,
    striationDepth: .34,
    baseAlpha: .48,
    palette: {
      deep: [76, 12, 30],
      edge: [118, 18, 42],
      mid: [188, 34, 54],
      active: [242, 86, 46],
      hot: [255, 198, 126],
      glow: [239, 68, 68],
      glowActive: [251, 146, 60],
      groove: 'rgba(54,6,20,',
    },
    limbScale: {
      deltoids: 1.12,
      biceps: 1.10,
      triceps: 1.10,
      forearm: 1.08,
      quadriceps: 1.06,
      hamstring: 1.04,
      adductors: 1.00,
      'hip-flexors': 1.00,
      gluteal: .96,
      calves: 1.06,
      tibialis: 1.00,
    },
    trunk: {
      // Male pectoralis major: 3 converging fan heads (clavicular, sternocostal, abdominal)
      chest: [
        { x: .09, y: .06, u: .93, v: .11, r: .058, shape: 'fan', taper: .48 },
        { x: .06, y: .19, u: .94, v: .14, r: .072, shape: 'fan', taper: .42 },
        { x: .09, y: .32, u: .91, v: .18, r: .064, shape: 'fan', taper: .38 },
      ],
      trapezius: [
        { x: .08, y: -.15, u: .91, v: .05, r: .088, shape: 'fan', taper: .45 },
        { x: .06, y: .04, u: .68, v: .22, r: .066, shape: 'fan', taper: .55 },
      ],
      'upper-back': [
        { x: .24, y: .62, u: .90, v: .12, r: .125, shape: 'fan', taper: .52 },
        { x: .30, y: .36, u: .88, v: .07, r: .095, shape: 'fan', taper: .50 },
      ],
      'lower-back': [
        { x: .22, y: .48, u: .24, v: .95, r: .085, shape: 'fusiform' },
      ],
      obliques: [
        { x: .91, y: .37, u: .76, v: .88, r: .082, shape: 'ribbon' },
        { x: .78, y: .45, u: .64, v: .85, r: .058, shape: 'ribbon' },
      ],
      serratus: [
        { x: .91, y: .25, u: .67, v: .34, r: .038, shape: 'teardrop' },
        { x: .92, y: .34, u: .67, v: .43, r: .038, shape: 'teardrop' },
        { x: .89, y: .43, u: .68, v: .52, r: .036, shape: 'teardrop' },
      ],
      // Sculpted 4-tier rectus abdominis blocks tapering slightly toward the pelvis
      abs: [
        { x: .24, y: .35, u: .24, v: .48, r: .072, shape: 'block' },
        { x: .23, y: .49, u: .22, v: .62, r: .070, shape: 'block' },
        { x: .21, y: .63, u: .20, v: .76, r: .066, shape: 'block' },
        { x: .19, y: .77, u: .16, v: .92, r: .058, shape: 'teardrop' },
      ],
    },
  },
  female: {
    waistPinch: .14,
    striationDepth: .24,
    baseAlpha: .44,
    palette: {
      deep: [82, 14, 38],
      edge: [130, 24, 56],
      mid: [198, 42, 74],
      active: [246, 98, 76],
      hot: [255, 208, 156],
      glow: [244, 63, 94],
      glowActive: [251, 146, 92],
      groove: 'rgba(64,10,28,',
    },
    limbScale: {
      deltoids: .85,
      biceps: .83,
      triceps: .83,
      forearm: .82,
      quadriceps: .97,
      hamstring: .98,
      adductors: .96,
      'hip-flexors': .95,
      gluteal: 1.16,
      calves: .92,
      tibialis: .90,
    },
    trunk: {
      // Female upper-pectoral / clavicular fan seated naturally above the bust line
      chest: [
        { x: .10, y: .06, u: .90, v: .10, r: .048, shape: 'fan', taper: .46 },
        { x: .12, y: .16, u: .88, v: .14, r: .052, shape: 'fan', taper: .40 },
      ],
      trapezius: [
        { x: .10, y: -.10, u: .88, v: .05, r: .066, shape: 'fan', taper: .42 },
        { x: .08, y: .05, u: .62, v: .20, r: .052, shape: 'fan', taper: .52 },
      ],
      'upper-back': [
        { x: .28, y: .58, u: .86, v: .13, r: .102, shape: 'fan', taper: .48 },
        { x: .34, y: .36, u: .84, v: .09, r: .078, shape: 'fan', taper: .46 },
      ],
      'lower-back': [
        { x: .21, y: .50, u: .23, v: .94, r: .072, shape: 'fusiform' },
      ],
      obliques: [
        { x: .86, y: .39, u: .78, v: .86, r: .068, shape: 'ribbon' },
      ],
      serratus: [
        { x: .87, y: .27, u: .65, v: .36, r: .030, shape: 'teardrop' },
        { x: .87, y: .36, u: .65, v: .45, r: .030, shape: 'teardrop' },
      ],
      // Sleek elongated athletic rectus abdominis lines following an hourglass waist
      abs: [
        { x: .21, y: .34, u: .19, v: .61, r: .060, shape: 'ribbon' },
        { x: .19, y: .62, u: .16, v: .89, r: .056, shape: 'teardrop' },
      ],
    },
  },
}

// Cool anatomical cyan-teal palette for secondary / stabilizer muscles so they clearly
// complement primary crimson target muscles without competing for visual focus.
export const SECONDARY_PALETTE = {
  deep: [10, 52, 74],
  edge: [14, 92, 124],
  mid: [34, 168, 206],
  active: [56, 208, 238],
  hot: [186, 244, 255],
  glow: [34, 211, 238],
  glowActive: [103, 232, 249],
  groove: 'rgba(8,40,62,',
}

// Nominal anatomical limb-to-torso ratios so foreshortened limbs keep true girth.
export const BONE_RATIO = {
  arm: .58,
  forearm: .50,
  thigh: .82,
  shin: .78,
}

