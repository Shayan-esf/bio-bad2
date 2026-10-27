import { describe, expect, it } from 'vitest'
import {
  parseGpx,
  parseTcx,
  parseFit,
  parseSportsWatchFile,
  sportsWatchSessionToWorkout,
  detectManufacturer
} from './sports-watch-parser.js'

describe('Sports Watch Parser - GPX', () => {
  const sampleGpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx creator="Garmin Connect" version="1.1" xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1">
  <trk>
    <name>Morning Run - Tehran</name>
    <type>running</type>
    <trkseg>
      <trkpt lat="35.6892" lon="51.3890">
        <ele>1200.0</ele>
        <time>2026-10-28T06:00:00Z</time>
        <extensions>
          <gpxtpx:TrackPointExtension>
            <gpxtpx:hr>142</gpxtpx:hr>
            <gpxtpx:cad>82</gpxtpx:cad>
          </gpxtpx:TrackPointExtension>
        </extensions>
      </trkpt>
      <trkpt lat="35.6895" lon="51.3895">
        <ele>1203.5</ele>
        <time>2026-10-28T06:00:30Z</time>
        <extensions>
          <gpxtpx:TrackPointExtension>
            <gpxtpx:hr>156</gpxtpx:hr>
            <gpxtpx:cad>86</gpxtpx:cad>
          </gpxtpx:TrackPointExtension>
          <power>240</power>
        </extensions>
      </trkpt>
      <trkpt lat="35.6900" lon="51.3900">
        <ele>1207.0</ele>
        <time>2026-10-28T06:01:00Z</time>
        <extensions>
          <gpxtpx:TrackPointExtension>
            <gpxtpx:hr>165</gpxtpx:hr>
            <gpxtpx:cad>88</gpxtpx:cad>
          </gpxtpx:TrackPointExtension>
          <power>280</power>
        </extensions>
      </trkpt>
    </trkseg>
  </trk>
</gpx>`

  it('parses GPX trackpoints, heart rate extensions, and power', () => {
    const session = parseGpx(sampleGpx, { fileName: 'activity_garmin.gpx' })
    expect(session.manufacturer).toBe('Garmin')
    expect(session.sport).toBe('running')
    expect(session.durationSeconds).toBe(60)
    expect(session.samplesCount).toBe(3)
    expect(session.hasHeartRate).toBe(true)
    expect(session.avgHeartRate).toBe(154) // (142 + 156 + 165) / 3 = 154.33
    expect(session.maxHeartRate).toBe(165)
    expect(session.hasPower).toBe(true)
    expect(session.avgPower).toBe(260) // (240 + 280) / 2
    expect(session.maxPower).toBe(280)
    expect(session.elevationGainMeters).toBe(7) // (1203.5-1200) + (1207-1203.5) = 7
    expect(session.distanceMeters).toBeGreaterThan(50)
  })

  it('throws error for invalid GPX XML', () => {
    expect(() => parseGpx('<invalid>xml</invalid>')).toThrow('Not a valid GPX file')
  })
})

describe('Sports Watch Parser - TCX', () => {
  const sampleTcx = `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
  <Activities>
    <Activity Sport="Biking">
      <Id>2026-10-28T08:00:00Z</Id>
      <Lap StartTime="2026-10-28T08:00:00Z">
        <TotalTimeSeconds>1200.0</TotalTimeSeconds>
        <DistanceMeters>8500.0</DistanceMeters>
        <Calories>340</Calories>
        <AverageHeartRateBpm><Value>148</Value></AverageHeartRateBpm>
        <MaximumHeartRateBpm><Value>172</Value></MaximumHeartRateBpm>
        <Track>
          <Trackpoint>
            <Time>2026-10-28T08:00:00Z</Time>
            <HeartRateBpm><Value>135</Value></HeartRateBpm>
            <Extensions>
              <TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2">
                <Watts>195</Watts>
                <Speed>7.1</Speed>
              </TPX>
            </Extensions>
          </Trackpoint>
          <Trackpoint>
            <Time>2026-10-28T08:10:00Z</Time>
            <HeartRateBpm><Value>155</Value></HeartRateBpm>
            <Extensions>
              <TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2">
                <Watts>235</Watts>
                <Speed>7.5</Speed>
              </TPX>
            </Extensions>
          </Trackpoint>
        </Track>
      </Lap>
      <Creator xsi:type="Device_t">
        <Name>Polar Vantage V3</Name>
      </Creator>
    </Activity>
  </Activities>
</TrainingCenterDatabase>`

  it('parses TCX activity, laps, power, and manufacturer', () => {
    const session = parseTcx(sampleTcx, { fileName: 'polar_session.tcx' })
    expect(session.manufacturer).toBe('Polar')
    expect(session.sport).toBe('cycling')
    expect(session.durationSeconds).toBe(1200)
    expect(session.distanceMeters).toBe(8500)
    expect(session.calories).toBe(340)
    expect(session.hasHeartRate).toBe(true)
    expect(session.avgHeartRate).toBe(145) // (135 + 155) / 2
    expect(session.maxHeartRate).toBe(155)
    expect(session.hasPower).toBe(true)
    expect(session.avgPower).toBe(215) // (195 + 235) / 2
    expect(session.maxPower).toBe(235)
  })

  it('throws error for invalid TCX', () => {
    expect(() => parseTcx('<data>not tcx</data>')).toThrow('Not a valid TCX file')
  })
})

describe('Sports Watch Parser - FIT Binary Format', () => {
  // Helper to construct a minimal valid FIT file buffer
  function buildTestFitBuffer({ manufacturerId = 1, sportId = 1, durationSec = 1800, distanceM = 5000, avgHr = 150, avgPower = 220 }) {
    const buffer = new ArrayBuffer(512)
    const view = new DataView(buffer)
    const bytes = new Uint8Array(buffer)

    // 14-byte Header
    bytes[0] = 14 // header size
    bytes[1] = 0x20 // protocol version
    view.setUint16(2, 2100, true) // profile version
    // Bytes 8-11: ".FIT"
    bytes[8] = 0x2E
    bytes[9] = 0x46
    bytes[10] = 0x49
    bytes[11] = 0x54

    let pos = 14

    // Message 0 Definition: file_id (global message 0)
    // Record header: 0x40 = definition, local message 0
    bytes[pos++] = 0x40
    pos++ // reserved
    bytes[pos++] = 0 // arch: 0 = Little Endian
    view.setUint16(pos, 0, true); pos += 2 // global msg 0
    bytes[pos++] = 1 // 1 field
    bytes[pos++] = 1 // fieldDefNum: 1 (manufacturer)
    bytes[pos++] = 2 // size: 2 bytes
    bytes[pos++] = 0x84 // baseType: uint16

    // Message 0 Data: file_id
    bytes[pos++] = 0x00 // normal data msg, local msg 0
    view.setUint16(pos, manufacturerId, true); pos += 2

    // Message 18 Definition: session (global message 18)
    // Record header: 0x41 = definition, local message 1
    bytes[pos++] = 0x41
    pos++ // reserved
    bytes[pos++] = 0 // Little Endian
    view.setUint16(pos, 18, true); pos += 2 // global msg 18 (session)
    bytes[pos++] = 6 // 6 fields: sport(1), timer_time(4), distance(4), calories(2), avg_hr(1), avg_power(2)

    bytes[pos++] = 5; bytes[pos++] = 1; bytes[pos++] = 0x00 // sport (uint8)
    bytes[pos++] = 8; bytes[pos++] = 4; bytes[pos++] = 0x86 // timer_time (uint32)
    bytes[pos++] = 9; bytes[pos++] = 4; bytes[pos++] = 0x86 // distance (uint32)
    bytes[pos++] = 11; bytes[pos++] = 2; bytes[pos++] = 0x84 // calories (uint16)
    bytes[pos++] = 17; bytes[pos++] = 1; bytes[pos++] = 0x02 // avg_hr (uint8)
    bytes[pos++] = 20; bytes[pos++] = 2; bytes[pos++] = 0x84 // avg_power (uint16)

    // Message 18 Data: session
    bytes[pos++] = 0x01 // data msg, local msg 1
    bytes[pos++] = sportId
    view.setUint32(pos, durationSec * 1000, true); pos += 4
    view.setUint32(pos, distanceM * 100, true); pos += 4
    view.setUint16(pos, 420, true); pos += 2
    bytes[pos++] = avgHr
    view.setUint16(pos, avgPower, true); pos += 2

    // Set data size in header (bytes 4-7)
    const dataSize = pos - 14
    view.setUint32(4, dataSize, true)

    return buffer.slice(0, pos)
  }

  it('parses Garmin FIT file with session metrics and power', () => {
    const buf = buildTestFitBuffer({ manufacturerId: 1, sportId: 1, durationSec: 2400, distanceM: 6200, avgHr: 158, avgPower: 245 })
    const session = parseFit(buf)

    expect(session.manufacturer).toBe('Garmin')
    expect(session.sport).toBe('running')
    expect(session.durationSeconds).toBe(2400)
    expect(session.distanceMeters).toBe(6200)
    expect(session.calories).toBe(420)
    expect(session.avgHeartRate).toBe(158)
    expect(session.avgPower).toBe(245)
    expect(session.hasPower).toBe(true)
    expect(session.hasHeartRate).toBe(true)
  })

  it('identifies Coros and Suunto manufacturer codes', () => {
    const corosBuf = buildTestFitBuffer({ manufacturerId: 298, sportId: 2 })
    expect(parseFit(corosBuf).manufacturer).toBe('Coros')
    expect(parseFit(corosBuf).sport).toBe('cycling')

    const suuntoBuf = buildTestFitBuffer({ manufacturerId: 294, sportId: 1 })
    expect(parseFit(suuntoBuf).manufacturer).toBe('Suunto')
  })

  it('throws for invalid buffer or header', () => {
    expect(() => parseFit(new ArrayBuffer(10))).toThrow('FIT file too short')
    const badMagic = new Uint8Array(20)
    badMagic[0] = 14
    expect(() => parseFit(badMagic.buffer)).toThrow('missing .FIT signature')
  })
})

describe('sportsWatchSessionToWorkout Mapping', () => {
  it('maps session into BioPad workout format with cardio entries and telemetry', () => {
    const session = {
      manufacturer: 'Garmin',
      sport: 'running',
      sportLabelFa: 'دویدن',
      startTime: 1730000000000,
      endTime: 1730001800000,
      dateIso: '2026-10-27',
      durationSeconds: 1800,
      distanceMeters: 5000,
      calories: 380,
      avgHeartRate: 152,
      maxHeartRate: 174,
      avgPower: 230,
      maxPower: 310,
      samplesCount: 1800,
      hasPower: true,
      hasHeartRate: true,
      hasGps: true,
      samples: [{ t: 1730000000000, hr: 140, p: 210 }]
    }

    const workout = sportsWatchSessionToWorkout(session)
    expect(workout.id).toBeDefined()
    expect(workout.d).toBe('2026-10-27')
    expect(workout.name).toBe('Garmin دویدن')
    expect(workout.entries).toHaveLength(1)

    const entry = workout.entries[0]
    expect(entry.target.mode).toBe('cardio')
    expect(entry.sets[0].min).toBe(30)
    expect(entry.sets[0].distance).toBe(5)
    expect(entry.sets[0].power).toBe(230)
    expect(entry.sets[0].hr).toBe(152)

    expect(workout.telemetry.avgHeartRate).toBe(152)
    expect(workout.telemetry.avgPower).toBe(230)
    expect(workout.telemetry.manufacturer).toBe('Garmin')
  })
})

describe('Manufacturer and File Dispatcher', () => {
  it('detects manufacturers from filenames', () => {
    expect(detectManufacturer('garmin_run_2026.fit')).toBe('Garmin')
    expect(detectManufacturer('polar_vantage.tcx')).toBe('Polar')
    expect(detectManufacturer('coros_pace3.fit')).toBe('Coros')
    expect(detectManufacturer('suunto_9_peak.gpx')).toBe('Suunto')
  })

  it('parses files using parseSportsWatchFile dispatcher', () => {
    const gpxString = `<?xml version="1.0"?><gpx creator="Garmin"><trk><name>Run</name><trkseg><trkpt lat="35.7" lon="51.4"><time>2026-10-28T07:00:00Z</time></trkpt><trkpt lat="35.8" lon="51.5"><time>2026-10-28T07:05:00Z</time></trkpt></trkseg></trk></gpx>`
    const session = parseSportsWatchFile(gpxString, { fileName: 'track.gpx' })
    expect(session.sport).toBe('running')
    expect(session.durationSeconds).toBe(300)
  })
})
