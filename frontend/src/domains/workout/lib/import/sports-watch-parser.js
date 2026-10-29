/**
 * Sports Watch File Parser (FIT / GPX / TCX)
 * Supports Garmin, Polar, Coros, and Suunto files.
 * Extracts per-second heart rate, power (Watts), trackpoints, cadence, and workout metrics.
 */

import { uid } from '@shared/lib/i18n/format.js'
import { canonicalExId } from '../../../exercises/lib/exercises.js'

// FIT epoch starts at 1989-12-31 00:00:00 UTC (631065600 seconds after Unix epoch)
const FIT_EPOCH_MS = 631065600000

// Common manufacturer IDs in FIT files
export const FIT_MANUFACTURERS = {
  1: 'Garmin',
  15: 'Magellan',
  32: 'Wahoo',
  123: 'Polar',
  260: 'Bryton',
  294: 'Suunto',
  298: 'Coros',
  255: 'Development'
}

// Common FIT Sport IDs
export const FIT_SPORTS = {
  0: 'generic',
  1: 'running',
  2: 'cycling',
  3: 'transition',
  4: 'fitness_equipment',
  5: 'swimming',
  6: 'basketball',
  7: 'soccer',
  8: 'tennis',
  11: 'walking',
  12: 'cross_country_skiing',
  13: 'alpine_skiing',
  14: 'snowboarding',
  15: 'rowing',
  16: 'mountaineering',
  17: 'hiking',
  18: 'multisport',
  19: 'paddling'
}

export const SPORT_LABELS_FA = {
  running: 'دویدن',
  cycling: 'دوچرخه‌سواری',
  walking: 'پیاده‌روی',
  swimming: 'شنا',
  rowing: 'روئینگ',
  hiking: 'کوه‌نوردی',
  cardio: 'تمرین هوازی',
  generic: 'فعالیت ورزشی'
}

/**
 * Calculates Haversine distance in meters between two lat/lon coordinates.
 */
function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000 // Earth radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Semicircles to degrees converter for Garmin FIT format.
 */
function semicirclesToDegrees(semicircles) {
  return semicircles * (180 / 2147483648)
}

/**
 * Normalizes manufacturer name from text or metadata.
 */
export function detectManufacturer(hint = '') {
  const s = String(hint).toLowerCase()
  if (s.includes('garmin')) return 'Garmin'
  if (s.includes('polar')) return 'Polar'
  if (s.includes('coros')) return 'Coros'
  if (s.includes('suunto')) return 'Suunto'
  if (s.includes('wahoo')) return 'Wahoo'
  return 'Sports Watch'
}

/**
 * Parses a GPX (GPS Exchange Format) XML string.
 * Extracts tracks, trackpoints, heart rate (Garmin TrackPointExtension), and power.
 */
export function parseGpx(xmlString, opts = {}) {
  const str = String(xmlString)
  if (!str.includes('<gpx')) {
    throw new Error('Not a valid GPX file')
  }

  let doc
  if (typeof DOMParser !== 'undefined') {
    doc = new DOMParser().parseFromString(str, 'text/xml')
    if (doc.getElementsByTagName('parsererror').length > 0) {
      throw new Error('GPX XML parsing error')
    }
  }

  let trackName = ''
  let sportType = 'running'
  let manufacturer = detectManufacturer(opts.fileName || str.slice(0, 500))

  const samples = []
  let prevLat = null
  let prevLon = null
  let totalDistanceMeters = 0
  let elevationGainMeters = 0
  let prevEle = null

  if (doc) {
    const trkEl = doc.querySelector('trk')
    if (trkEl) {
      const nameEl = trkEl.querySelector('name')
      if (nameEl) trackName = nameEl.textContent.trim()
      const typeEl = trkEl.querySelector('type')
      if (typeEl) {
        const rawType = typeEl.textContent.toLowerCase().trim()
        if (rawType.includes('bike') || rawType.includes('cycl')) sportType = 'cycling'
        else if (rawType.includes('walk') || rawType.includes('hike')) sportType = 'walking'
        else if (rawType.includes('swim')) sportType = 'swimming'
      }
    }

    const trkpts = doc.querySelectorAll('trkpt')
    trkpts.forEach(pt => {
      const lat = parseFloat(pt.getAttribute('lat'))
      const lon = parseFloat(pt.getAttribute('lon'))
      const timeEl = pt.querySelector('time')
      const eleEl = pt.querySelector('ele')

      let hr = null
      let power = null
      let cad = null

      // Look for Garmin TrackPointExtension or generic hr/power
      const hrEl = pt.querySelector('hr, TrackPointExtension > hr')
      if (hrEl) hr = parseInt(hrEl.textContent, 10)

      const powerEl = pt.querySelector('power, Watts')
      if (powerEl) power = parseFloat(powerEl.textContent)

      const cadEl = pt.querySelector('cad, TrackPointExtension > cad')
      if (cadEl) cad = parseInt(cadEl.textContent, 10)

      const ele = eleEl ? parseFloat(eleEl.textContent) : null
      const t = timeEl ? new Date(timeEl.textContent).getTime() : null

      if (!isNaN(lat) && !isNaN(lon)) {
        if (prevLat !== null && prevLon !== null) {
          totalDistanceMeters += haversineMeters(prevLat, prevLon, lat, lon)
        }
        prevLat = lat
        prevLon = lon
      }

      if (ele !== null && !isNaN(ele)) {
        if (prevEle !== null && ele > prevEle) {
          elevationGainMeters += (ele - prevEle)
        }
        prevEle = ele
      }

      samples.push({
        t: t || Date.now(),
        lat: isNaN(lat) ? undefined : lat,
        lon: isNaN(lon) ? undefined : lon,
        ele: isNaN(ele) ? undefined : ele,
        hr: hr && !isNaN(hr) ? hr : undefined,
        p: power && !isNaN(power) ? power : undefined,
        cad: cad && !isNaN(cad) ? cad : undefined
      })
    })
  } else {
    // Fast regex scanner fallback for environments without DOMParser
    const nameMatch = str.match(/<name>([^<]+)<\/name>/i)
    if (nameMatch) trackName = nameMatch[1].trim()

    const trkptRegex = /<trkpt\s+lat="([^"]+)"\s+lon="([^"]+)"[\s\S]*?<\/trkpt>/gi
    let match
    while ((match = trkptRegex.exec(str)) !== null) {
      const chunk = match[0]
      const lat = parseFloat(match[1])
      const lon = parseFloat(match[2])
      const timeMatch = chunk.match(/<time>([^<]+)<\/time>/i)
      const eleMatch = chunk.match(/<ele>([^<]+)<\/ele>/i)
      const hrMatch = chunk.match(/<(?:gpxtpx:)?hr>([^<]+)<\/(?:gpxtpx:)?hr>/i)
      const pMatch = chunk.match(/<power>([^<]+)<\/power>/i)
      const cadMatch = chunk.match(/<(?:gpxtpx:)?cad>([^<]+)<\/(?:gpxtpx:)?cad>/i)

      const t = timeMatch ? new Date(timeMatch[1]).getTime() : Date.now()
      const ele = eleMatch ? parseFloat(eleMatch[1]) : undefined
      const hr = hrMatch ? parseInt(hrMatch[1], 10) : undefined
      const p = pMatch ? parseFloat(pMatch[1]) : undefined
      const cad = cadMatch ? parseInt(cadMatch[1], 10) : undefined

      if (!isNaN(lat) && !isNaN(lon)) {
        if (prevLat !== null && prevLon !== null) {
          totalDistanceMeters += haversineMeters(prevLat, prevLon, lat, lon)
        }
        prevLat = lat
        prevLon = lon
      }

      if (ele !== undefined && !isNaN(ele)) {
        if (prevEle !== null && ele > prevEle) elevationGainMeters += (ele - prevEle)
        prevEle = ele
      }

      samples.push({ t, lat, lon, ele, hr, p, cad })
    }
  }

  if (samples.length === 0) {
    throw new Error('No GPS or workout points found in GPX file')
  }

  const startTime = samples[0].t
  const endTime = samples[samples.length - 1].t
  const durationSeconds = Math.max(1, Math.round((endTime - startTime) / 1000))

  const hrSamples = samples.map(s => s.hr).filter(h => typeof h === 'number' && h > 0)
  const powerSamples = samples.map(s => s.p).filter(p => typeof p === 'number' && p >= 0)

  const avgHeartRate = hrSamples.length ? Math.round(hrSamples.reduce((a, b) => a + b, 0) / hrSamples.length) : undefined
  const maxHeartRate = hrSamples.length ? Math.max(...hrSamples) : undefined
  const avgPower = powerSamples.length ? Math.round(powerSamples.reduce((a, b) => a + b, 0) / powerSamples.length) : undefined
  const maxPower = powerSamples.length ? Math.round(Math.max(...powerSamples)) : undefined

  // Estimate calories if not present: ~1 kcal per kg per km for running, or MET calculation
  const distanceKm = totalDistanceMeters / 1000
  const estimatedCalories = Math.round(
    avgHeartRate
      ? (durationSeconds / 60) * ((avgHeartRate * 0.2) - 10)
      : (distanceKm > 0 ? distanceKm * 65 : (durationSeconds / 60) * 8)
  )

  const dateIso = new Date(startTime).toISOString().slice(0, 10)

  return {
    manufacturer,
    trackName: trackName || `${manufacturer} ${sportType}`,
    sport: sportType,
    sportLabelFa: SPORT_LABELS_FA[sportType] || 'فعالیت ورزشی',
    startTime,
    endTime,
    dateIso,
    durationSeconds,
    distanceMeters: Math.round(totalDistanceMeters),
    calories: Math.max(0, estimatedCalories),
    avgHeartRate,
    maxHeartRate,
    avgPower,
    maxPower,
    elevationGainMeters: Math.round(elevationGainMeters),
    samplesCount: samples.length,
    hasPower: powerSamples.length > 0,
    hasHeartRate: hrSamples.length > 0,
    hasGps: samples.some(s => s.lat !== undefined),
    samples
  }
}

/**
 * Parses a TCX (Training Center XML) string.
 * Native format for Garmin, Polar, and Coros lap and per-second trackpoint data.
 */
export function parseTcx(xmlString, opts = {}) {
  const str = String(xmlString)
  if (!str.includes('<TrainingCenterDatabase') && !str.includes('<Activity')) {
    throw new Error('Not a valid TCX file')
  }

  let doc
  if (typeof DOMParser !== 'undefined') {
    doc = new DOMParser().parseFromString(str, 'text/xml')
    if (doc.getElementsByTagName('parsererror').length > 0) {
      throw new Error('TCX XML parsing error')
    }
  }

  let sportType = 'running'
  let manufacturer = detectManufacturer(opts.fileName || str.slice(0, 600))
  let totalDistanceMeters = 0
  let totalTimeSeconds = 0
  let totalCalories = 0
  let startTime = null
  let endTime = null

  const samples = []

  if (doc) {
    const actEl = doc.querySelector('Activity')
    if (actEl) {
      const rawSport = actEl.getAttribute('Sport')?.toLowerCase() || ''
      if (rawSport.includes('biking') || rawSport.includes('cycl')) sportType = 'cycling'
      else if (rawSport.includes('walk') || rawSport.includes('hike')) sportType = 'walking'
      else if (rawSport.includes('swim')) sportType = 'swimming'
      else if (rawSport.includes('other')) sportType = 'cardio'
    }

    const creatorEl = doc.querySelector('Creator > Name')
    if (creatorEl) manufacturer = detectManufacturer(creatorEl.textContent)

    const laps = doc.querySelectorAll('Lap')
    laps.forEach(lap => {
      const timeSec = parseFloat(lap.querySelector('TotalTimeSeconds')?.textContent || '0')
      const distM = parseFloat(lap.querySelector('DistanceMeters')?.textContent || '0')
      const cal = parseInt(lap.querySelector('Calories')?.textContent || '0', 10)
      totalTimeSeconds += timeSec
      totalDistanceMeters += distM
      totalCalories += cal
    })

    const trackpoints = doc.querySelectorAll('Trackpoint')
    trackpoints.forEach(tp => {
      const timeStr = tp.querySelector('Time')?.textContent
      const t = timeStr ? new Date(timeStr).getTime() : null
      if (t) {
        if (!startTime || t < startTime) startTime = t
        if (!endTime || t > endTime) endTime = t
      }

      const lat = parseFloat(tp.querySelector('Position > LatitudeDegrees')?.textContent)
      const lon = parseFloat(tp.querySelector('Position > LongitudeDegrees')?.textContent)
      const ele = parseFloat(tp.querySelector('AltitudeMeters')?.textContent)
      const hr = parseInt(tp.querySelector('HeartRateBpm > Value')?.textContent, 10)
      const cad = parseInt(tp.querySelector('Cadence')?.textContent, 10)
      const p = parseFloat(tp.querySelector('Extensions Watts, TPX Watts, Watts')?.textContent)
      const spd = parseFloat(tp.querySelector('Extensions Speed, TPX Speed, Speed')?.textContent)

      samples.push({
        t: t || Date.now(),
        lat: isNaN(lat) ? undefined : lat,
        lon: isNaN(lon) ? undefined : lon,
        ele: isNaN(ele) ? undefined : ele,
        hr: isNaN(hr) ? undefined : hr,
        p: isNaN(p) ? undefined : p,
        cad: isNaN(cad) ? undefined : cad,
        spd: isNaN(spd) ? undefined : spd
      })
    })
  } else {
    // Regex fallback
    const sportMatch = str.match(/<Activity\s+Sport="([^"]+)"/i)
    if (sportMatch) {
      const s = sportMatch[1].toLowerCase()
      if (s.includes('bike') || s.includes('cycl')) sportType = 'cycling'
      else if (s.includes('walk')) sportType = 'walking'
      else if (s.includes('swim')) sportType = 'swimming'
    }

    const tpRegex = /<Trackpoint>([\s\S]*?)<\/Trackpoint>/gi
    let match
    while ((match = tpRegex.exec(str)) !== null) {
      const chunk = match[1]
      const timeMatch = chunk.match(/<Time>([^<]+)<\/Time>/i)
      const latMatch = chunk.match(/<LatitudeDegrees>([^<]+)<\/LatitudeDegrees>/i)
      const lonMatch = chunk.match(/<LongitudeDegrees>([^<]+)<\/LongitudeDegrees>/i)
      const eleMatch = chunk.match(/<AltitudeMeters>([^<]+)<\/AltitudeMeters>/i)
      const hrMatch = chunk.match(/<HeartRateBpm>[\s\S]*?<Value>([^<]+)<\/Value>[\s\S]*?<\/HeartRateBpm>/i)
      const wattsMatch = chunk.match(/<Watts>([^<]+)<\/Watts>/i)
      const cadMatch = chunk.match(/<Cadence>([^<]+)<\/Cadence>/i)

      const t = timeMatch ? new Date(timeMatch[1]).getTime() : Date.now()
      if (!startTime || t < startTime) startTime = t
      if (!endTime || t > endTime) endTime = t

      samples.push({
        t,
        lat: latMatch ? parseFloat(latMatch[1]) : undefined,
        lon: lonMatch ? parseFloat(lonMatch[1]) : undefined,
        ele: eleMatch ? parseFloat(eleMatch[1]) : undefined,
        hr: hrMatch ? parseInt(hrMatch[1], 10) : undefined,
        p: wattsMatch ? parseFloat(wattsMatch[1]) : undefined,
        cad: cadMatch ? parseInt(cadMatch[1], 10) : undefined
      })
    }
  }

  if (samples.length === 0 && totalTimeSeconds === 0) {
    throw new Error('No workout data found in TCX file')
  }

  startTime = startTime || (samples[0]?.t ?? Date.now())
  endTime = endTime || (samples[samples.length - 1]?.t ?? (startTime + (totalTimeSeconds * 1000)))

  const durationSeconds = totalTimeSeconds > 0
    ? Math.round(totalTimeSeconds)
    : Math.max(1, Math.round((endTime - startTime) / 1000))

  const hrSamples = samples.map(s => s.hr).filter(h => typeof h === 'number' && h > 0)
  const powerSamples = samples.map(s => s.p).filter(p => typeof p === 'number' && p >= 0)

  const avgHeartRate = hrSamples.length ? Math.round(hrSamples.reduce((a, b) => a + b, 0) / hrSamples.length) : undefined
  const maxHeartRate = hrSamples.length ? Math.max(...hrSamples) : undefined
  const avgPower = powerSamples.length ? Math.round(powerSamples.reduce((a, b) => a + b, 0) / powerSamples.length) : undefined
  const maxPower = powerSamples.length ? Math.round(Math.max(...powerSamples)) : undefined

  const dateIso = new Date(startTime).toISOString().slice(0, 10)

  return {
    manufacturer,
    trackName: `${manufacturer} ${sportType}`,
    sport: sportType,
    sportLabelFa: SPORT_LABELS_FA[sportType] || 'فعالیت ورزشی',
    startTime,
    endTime,
    dateIso,
    durationSeconds,
    distanceMeters: Math.round(totalDistanceMeters),
    calories: totalCalories || Math.round((durationSeconds / 60) * 8),
    avgHeartRate,
    maxHeartRate,
    avgPower,
    maxPower,
    elevationGainMeters: 0,
    samplesCount: samples.length,
    hasPower: powerSamples.length > 0,
    hasHeartRate: hrSamples.length > 0,
    hasGps: samples.some(s => s.lat !== undefined),
    samples
  }
}

/**
 * Parses binary FIT format (Garmin Flexible & Interoperable Data Transfer).
 * Supported by Garmin, Polar, Coros, and Suunto sports watches.
 */
export function parseFit(buffer, opts = {}) {
  const bytes = new Uint8Array(buffer)
  if (bytes.length < 14) {
    throw new Error('FIT file too short')
  }

  const headerSize = bytes[0]
  if (headerSize !== 14 && headerSize !== 12) {
    throw new Error('Invalid FIT header size: ' + headerSize)
  }

  // Check magic string ".FIT" at bytes 8-11
  const magic = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
  if (magic !== '.FIT') {
    throw new Error('Not a valid FIT file (missing .FIT signature)')
  }

  const view = new DataView(buffer)
  const dataSize = view.getUint32(4, true)
  const dataEnd = Math.min(bytes.length, headerSize + dataSize)

  let pos = headerSize
  const definitions = {} // localMessageType -> definition

  let manufacturer = 'Garmin'
  let sportType = 'running'
  let sessionStartTime = null
  let sessionElapsedTime = null
  let sessionTimerTime = null
  let sessionDistance = null
  let sessionCalories = null
  let sessionAvgHr = null
  let sessionMaxHr = null
  let sessionAvgPower = null
  let sessionMaxPower = null

  const samples = []
  let lastTimestamp = 0

  while (pos < dataEnd) {
    const recordHeader = bytes[pos++]
    const isCompressedTimestamp = (recordHeader & 0x80) !== 0

    if (isCompressedTimestamp) {
      const localMsgType = (recordHeader >> 5) & 0x03
      const timeOffset = recordHeader & 0x1F
      lastTimestamp = (lastTimestamp & 0xFFFFFFE0) + timeOffset

      const def = definitions[localMsgType]
      if (!def) {
        // Unknown definition, skip safely
        break
      }
      pos = readDataMessage(def, pos)
      continue
    }

    const isDefinition = (recordHeader & 0x40) !== 0
    const localMsgType = recordHeader & 0x0F

    if (isDefinition) {
      if (pos + 5 > dataEnd) break
      pos++ // reserved byte
      const arch = bytes[pos++] // 0 = Little Endian, 1 = Big Endian
      const isLittleEndian = arch === 0
      const globalMsgNum = view.getUint16(pos, isLittleEndian)
      pos += 2
      const numFields = bytes[pos++]

      const fields = []
      for (let i = 0; i < numFields; i++) {
        if (pos + 3 > dataEnd) break
        const fieldDefNum = bytes[pos++]
        const size = bytes[pos++]
        const baseType = bytes[pos++]
        fields.push({ fieldDefNum, size, baseType })
      }

      definitions[localMsgType] = {
        globalMsgNum,
        isLittleEndian,
        fields
      }
    } else {
      // Data message
      const def = definitions[localMsgType]
      if (!def) {
        break
      }
      pos = readDataMessage(def, pos)
    }
  }

  function readDataMessage(def, currentPos) {
    const isLE = def.isLittleEndian
    const msg = {}

    for (const field of def.fields) {
      if (currentPos + field.size > dataEnd) {
        currentPos += field.size
        continue
      }

      let val = null
      try {
        if (field.size === 1) {
          val = view.getUint8(currentPos)
        } else if (field.size === 2) {
          val = view.getUint16(currentPos, isLE)
        } else if (field.size === 4) {
          if (field.baseType === 0x85) {
            val = view.getInt32(currentPos, isLE) // signed lat/long
          } else {
            val = view.getUint32(currentPos, isLE)
          }
        }
      } catch (e) {}

      msg[field.fieldDefNum] = val
      currentPos += field.size
    }

    // Process parsed global message
    if (def.globalMsgNum === 0) {
      // file_id message
      const mfgId = msg[1]
      if (mfgId && FIT_MANUFACTURERS[mfgId]) {
        manufacturer = FIT_MANUFACTURERS[mfgId]
      }
    } else if (def.globalMsgNum === 18) {
      // session message
      const sportId = msg[5]
      if (sportId !== undefined && FIT_SPORTS[sportId]) {
        sportType = FIT_SPORTS[sportId]
      }
      if (msg[7] !== undefined && msg[7] !== 0xFFFFFFFF) sessionElapsedTime = msg[7] / 1000
      if (msg[8] !== undefined && msg[8] !== 0xFFFFFFFF) sessionTimerTime = msg[8] / 1000
      if (msg[9] !== undefined && msg[9] !== 0xFFFFFFFF) sessionDistance = msg[9] / 100
      if (msg[11] !== undefined && msg[11] !== 0xFFFF) sessionCalories = msg[11]
      if (msg[17] !== undefined && msg[17] !== 0xFF) sessionAvgHr = msg[17]
      if (msg[18] !== undefined && msg[18] !== 0xFF) sessionMaxHr = msg[18]
      if (msg[20] !== undefined && msg[20] !== 0xFFFF) sessionAvgPower = msg[20]
      if (msg[21] !== undefined && msg[21] !== 0xFFFF) sessionMaxPower = msg[21]
      if (msg[2] !== undefined && msg[2] !== 0xFFFFFFFF) {
        sessionStartTime = FIT_EPOCH_MS + (msg[2] * 1000)
      }
    } else if (def.globalMsgNum === 20) {
      // record message (per-second / trackpoint)
      const fitTs = msg[253]
      if (fitTs !== undefined && fitTs !== 0xFFFFFFFF) {
        lastTimestamp = fitTs
      }
      const t = lastTimestamp ? FIT_EPOCH_MS + (lastTimestamp * 1000) : Date.now()

      const latRaw = msg[0]
      const lonRaw = msg[1]
      const altRaw = msg[2]
      const hr = msg[3] !== 0xFF ? msg[3] : undefined
      const cad = msg[4] !== 0xFF ? msg[4] : undefined
      const distRaw = msg[5]
      const spdRaw = msg[6]
      const power = msg[7] !== 0xFFFF ? msg[7] : undefined

      const lat = (latRaw !== undefined && latRaw !== 0x7FFFFFFF) ? semicirclesToDegrees(latRaw) : undefined
      const lon = (lonRaw !== undefined && lonRaw !== 0x7FFFFFFF) ? semicirclesToDegrees(lonRaw) : undefined
      const ele = (altRaw !== undefined && altRaw !== 0xFFFF) ? (altRaw / 5) - 500 : undefined
      const spd = (spdRaw !== undefined && spdRaw !== 0xFFFF) ? spdRaw / 1000 : undefined
      const dist = (distRaw !== undefined && distRaw !== 0xFFFFFFFF) ? distRaw / 100 : undefined

      samples.push({ t, lat, lon, ele, hr, p: power, cad, spd, dist })
    }

    return currentPos
  }

  // Detect manufacturer from filename hint if generic
  if (manufacturer === 'Garmin' && opts.fileName) {
    const hintMfg = detectManufacturer(opts.fileName)
    if (hintMfg !== 'Sports Watch') manufacturer = hintMfg
  }

  const startTime = sessionStartTime || (samples[0]?.t ?? Date.now())
  const durationSeconds = sessionTimerTime || sessionElapsedTime || Math.max(1, Math.round(((samples[samples.length - 1]?.t ?? startTime) - startTime) / 1000))
  const endTime = startTime + (durationSeconds * 1000)

  const hrSamples = samples.map(s => s.hr).filter(h => typeof h === 'number' && h > 0)
  const powerSamples = samples.map(s => s.p).filter(p => typeof p === 'number' && p >= 0)

  const avgHeartRate = sessionAvgHr || (hrSamples.length ? Math.round(hrSamples.reduce((a, b) => a + b, 0) / hrSamples.length) : undefined)
  const maxHeartRate = sessionMaxHr || (hrSamples.length ? Math.max(...hrSamples) : undefined)
  const avgPower = sessionAvgPower || (powerSamples.length ? Math.round(powerSamples.reduce((a, b) => a + b, 0) / powerSamples.length) : undefined)
  const maxPower = sessionMaxPower || (powerSamples.length ? Math.round(Math.max(...powerSamples)) : undefined)

  const totalDistanceMeters = sessionDistance !== null
    ? Math.round(sessionDistance)
    : Math.round(samples[samples.length - 1]?.dist || 0)

  const dateIso = new Date(startTime).toISOString().slice(0, 10)

  return {
    manufacturer,
    trackName: `${manufacturer} ${sportType}`,
    sport: sportType,
    sportLabelFa: SPORT_LABELS_FA[sportType] || 'فعالیت ورزشی',
    startTime,
    endTime,
    dateIso,
    durationSeconds: Math.round(durationSeconds),
    distanceMeters: totalDistanceMeters,
    calories: sessionCalories || Math.round((durationSeconds / 60) * 8),
    avgHeartRate,
    maxHeartRate,
    avgPower,
    maxPower,
    elevationGainMeters: 0,
    samplesCount: samples.length,
    hasPower: powerSamples.length > 0 || avgPower !== undefined,
    hasHeartRate: hrSamples.length > 0 || avgHeartRate !== undefined,
    hasGps: samples.some(s => s.lat !== undefined),
    samples
  }
}

/**
 * Unified entry point: parses FIT, GPX, or TCX data and returns normalized session.
 */
export function parseSportsWatchFile(data, opts = {}) {
  const fileName = (opts.fileName || '').toLowerCase()

  if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
    const buf = data instanceof ArrayBuffer ? data : data.buffer
    // Check if buffer starts with text XML (<gpx or <TrainingCenterDatabase)
    const headStr = String.fromCharCode(...new Uint8Array(buf).slice(0, 100))
    if (headStr.includes('<gpx')) {
      const text = new TextDecoder().decode(buf)
      return parseGpx(text, opts)
    }
    if (headStr.includes('<TrainingCenterDatabase') || headStr.includes('<Activity')) {
      const text = new TextDecoder().decode(buf)
      return parseTcx(text, opts)
    }
    return parseFit(buf, opts)
  }

  const str = String(data)
  if (fileName.endsWith('.gpx') || str.includes('<gpx')) {
    return parseGpx(str, opts)
  }
  if (fileName.endsWith('.tcx') || str.includes('<TrainingCenterDatabase') || str.includes('<Activity')) {
    return parseTcx(str, opts)
  }

  throw new Error('Unsupported sports watch file format. Please provide a .FIT, .GPX, or .TCX file.')
}

/**
 * Maps a normalized SportsWatchSession into a BioPad workout object for S.workouts.
 */
export function sportsWatchSessionToWorkout(session, userUnit = 'kg') {
  const durationMin = Math.max(1, Math.round(session.durationSeconds / 60))
  const distanceKm = +(session.distanceMeters / 1000).toFixed(2)
  const avgSpeedKmh = session.durationSeconds > 0
    ? +((session.distanceMeters / 1000) / (session.durationSeconds / 3600)).toFixed(1)
    : 0

  // Find exercise ID for the sport
  let exId = null
  let exName = 'Running'

  if (session.sport === 'cycling') {
    exId = canonicalExId('Stationary Bike') || '2138'
    exName = 'Outdoor Cycling'
  } else if (session.sport === 'walking') {
    exId = canonicalExId('Walking') || '3666'
    exName = 'Walking'
  } else {
    exId = canonicalExId('Treadmill') || '3666'
    exName = 'Running'
  }

  const setItem = {
    min: durationMin,
    speed: avgSpeedKmh > 0 ? avgSpeedKmh : undefined,
    distance: distanceKm > 0 ? distanceKm : undefined,
    power: session.avgPower || undefined,
    hr: session.avgHeartRate || undefined,
    done: true
  }

  const entry = {
    id: exId,
    name: exName,
    target: { mode: 'cardio' },
    sets: [setItem]
  }

  const workout = {
    id: uid(),
    d: session.dateIso,
    start: session.startTime,
    end: session.endTime,
    name: `${session.manufacturer} ${session.sportLabelFa || session.sport}`,
    source: session.manufacturer.toLowerCase(),
    entries: [entry],
    telemetry: {
      sport: session.sport,
      manufacturer: session.manufacturer,
      durationSeconds: session.durationSeconds,
      distanceMeters: session.distanceMeters,
      calories: session.calories,
      avgHeartRate: session.avgHeartRate,
      maxHeartRate: session.maxHeartRate,
      avgPower: session.avgPower,
      maxPower: session.maxPower,
      elevationGainMeters: session.elevationGainMeters,
      samplesCount: session.samplesCount,
      hasPower: session.hasPower,
      hasHeartRate: session.hasHeartRate,
      hasGps: session.hasGps,
      // Downsample trackpoints if more than 500 to keep state performant
      samples: session.samples.length > 500
        ? downsample(session.samples, 500)
        : session.samples
    }
  }

  return workout
}

function downsample(arr, maxPoints) {
  if (arr.length <= maxPoints) return arr
  const step = Math.ceil(arr.length / maxPoints)
  const result = []
  for (let i = 0; i < arr.length; i += step) {
    result.push(arr[i])
  }
  return result
}
