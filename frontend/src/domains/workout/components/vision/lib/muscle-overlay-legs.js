/**
 * Lower-body muscle group renderer (quadriceps, hamstring, gluteal, adductors, hip-flexors, calves, tibialis).
 */
export function drawLegMuscleGroup({
  key,
  offset,
  point,
  bodyInfo,
  profile,
  outSign,
  facingSign,
  head,
  segmentPoint,
  limbGirthBasis,
  limbNormal,
  shinPosteriorNormal,
  BONE_RATIO,
  BODY_PROFILES,
}) {
  if (key === 'quadriceps' || key === 'hamstring' || key === 'adductors' || key === 'hip-flexors' || key === 'gluteal') {
    const hip = point(23 + offset)
    const knee = point(25 + offset)
    if (!hip || !knee) return true
    const ankle = point(27 + offset)
    const farHip = point(24 - offset)
    const boneLen = Math.hypot(knee.x - hip.x, knee.y - hip.y)
    if (boneLen < 8) return true
    const girth = limbGirthBasis(boneLen, bodyInfo.scale, BONE_RATIO.thigh)
    let outX = -(knee.y - hip.y) / boneLen * outSign
    let outY = (knee.x - hip.x) / boneLen * outSign
    if (farHip) {
      const ox = hip.x - farHip.x
      const oy = hip.y - farHip.y
      const oLen = Math.hypot(ox, oy)
      if (oLen > 8) { outX = ox / oLen; outY = oy / oLen }
    }
    const ant = limbNormal(hip, knee, ankle, true, facingSign ?? outSign, bodyInfo.torsoTurn)
    const aw = ant.weight

    if (key === 'quadriceps') {
      head(
        segmentPoint(hip, knee, .04, ant.x, ant.y, girth * .045 * aw),
        segmentPoint(hip, knee, .90, ant.x, ant.y, girth * .025 * aw),
        girth * .092,
        { shape: 'fusiform' },
      )
      head(
        segmentPoint(hip, knee, .08, outX * .82 + ant.x * .35 * aw, outY * .82 + ant.y * .35 * aw, girth * .095),
        segmentPoint(hip, knee, .86, outX * .55 + ant.x * .25 * aw, outY * .55 + ant.y * .25 * aw, girth * .055),
        girth * .108,
        { shape: 'teardrop' },
      )
      head(
        segmentPoint(hip, knee, .36, -outX * .78 + ant.x * .35 * aw, -outY * .78 + ant.y * .35 * aw, girth * .078),
        segmentPoint(hip, knee, .93, -outX * .48 + ant.x * .25 * aw, -outY * .48 + ant.y * .25 * aw, girth * .045),
        girth * .090,
        { shape: 'teardrop' },
      )
      return true
    }

    if (key === 'hamstring') {
      const postShift = girth * .065 * Math.max(.35, aw)
      const latShift = girth * .036 * (1 - aw * .4)
      head(
        segmentPoint(hip, knee, .08, -ant.x * postShift + outX * latShift, -ant.y * postShift + outY * latShift, 1),
        segmentPoint(hip, knee, .88, -ant.x * postShift * .55 + outX * latShift * .5, -ant.y * postShift * .55 + outY * latShift * .5, 1),
        girth * .095,
        { shape: 'fusiform' },
      )
      head(
        segmentPoint(hip, knee, .10, -ant.x * postShift - outX * latShift, -ant.y * postShift - outY * latShift, 1),
        segmentPoint(hip, knee, .86, -ant.x * postShift * .55 - outX * latShift * .5, -ant.y * postShift * .55 - outY * latShift * .5, 1),
        girth * .088,
        { shape: 'fusiform' },
      )
      return true
    }

    if (key === 'gluteal') {
      const isFemale = profile === BODY_PROFILES.female
      head(
        segmentPoint(hip, knee, isFemale ? -.18 : -.16, -outX * .35 - ant.x * .55, -outY * .35 - ant.y * .55, girth * .085),
        segmentPoint(hip, knee, isFemale ? .26 : .22, outX * .45 - ant.x * .48, outY * .45 - ant.y * .48, girth * .075),
        girth * (isFemale ? .165 : .145),
        { shape: 'fan', taper: isFemale ? .68 : .56, tendonStart: false },
      )
      head(
        segmentPoint(hip, knee, -.20, outX * .55, outY * .55, girth * .065),
        segmentPoint(hip, knee, .08, outX * .72, outY * .72, girth * .085),
        girth * (isFemale ? .110 : .092),
        { shape: 'teardrop', tendonStart: false },
      )
      return true
    }

    if (key === 'adductors') {
      head(
        segmentPoint(hip, knee, .02, -outX, -outY, girth * .095),
        segmentPoint(hip, knee, .68, -outX, -outY, girth * .045),
        girth * .095,
        { shape: 'fan', taper: .42 },
      )
      return true
    }

    head(
      segmentPoint(hip, knee, -.10, ant.x * .45 - outX * .25, ant.y * .45 - outY * .25, girth * .05),
      segmentPoint(hip, knee, .32, ant.x * .35 + outX * .15, ant.y * .35 + outY * .15, girth * .03),
      girth * .100,
      { shape: 'teardrop' },
    )
    return true
  }

  if (key === 'calves' || key === 'tibialis') {
    const knee = point(25 + offset)
    const ankle = point(27 + offset)
    if (!knee || !ankle) return true
    const hip = point(23 + offset)
    const heel = point(29 + offset)
    const foot = point(31 + offset)
    const boneLen = Math.hypot(ankle.x - knee.x, ankle.y - knee.y)
    if (boneLen < 8) return true
    const girth = limbGirthBasis(boneLen, bodyInfo.scale, BONE_RATIO.shin)
    const px = -(ankle.y - knee.y) / boneLen * outSign
    const py = (ankle.x - knee.x) / boneLen * outSign
    const post = shinPosteriorNormal(knee, ankle, hip, heel, foot, -(facingSign ?? outSign), bodyInfo.torsoTurn)
    const pw = post.weight

    if (key === 'calves') {
      const postShift = girth * .06 * Math.max(.35, pw)
      const latShift = girth * .038 * (1 - pw * .4)
      head(
        segmentPoint(knee, ankle, .08, -px * latShift + post.x * postShift, -py * latShift + post.y * postShift, 1),
        segmentPoint(knee, ankle, .64, -px * latShift * .25 + post.x * postShift * .5, -py * latShift * .25 + post.y * postShift * .5, 1),
        girth * .086,
        { shape: 'teardrop' },
      )
      head(
        segmentPoint(knee, ankle, .05, px * latShift + post.x * postShift, py * latShift + post.y * postShift, 1),
        segmentPoint(knee, ankle, .58, px * latShift * .25 + post.x * postShift * .5, py * latShift * .25 + post.y * postShift * .5, 1),
        girth * .080,
        { shape: 'teardrop' },
      )
      return true
    }

    const antShift = girth * .045 * Math.max(.3, pw)
    head(
      segmentPoint(knee, ankle, .10, px * girth * .018 - post.x * antShift, py * girth * .018 - post.y * antShift, 1),
      segmentPoint(knee, ankle, .86, px * girth * .008 - post.x * antShift * .6, py * girth * .008 - post.y * antShift * .6, 1),
      girth * .078,
      { shape: 'ribbon' },
    )
    return true
  }

  return false
}
