// Injury hotspot geometry for the coach body map. A zone owns two lists: the aura shapes painted
// underneath a selected zone, and the hit shapes that carry the ring and the tap target. The ids
// are the contract — they are the same ids the pill grid and the profile sheet use.
export const INJURY_BODY_ZONES = [
  {
    // 1. Neck (گردن)
    id: 'neck',
    label: 'گردن',
    aura: [
      { type: 'ellipse', cx: 170, cy: 106, rx: 22, ry: 12 },
    ],
    hits: [
      { type: 'ellipse', cx: 170, cy: 106, rx: 20, ry: 10 },
    ],
  },
  {
    // 2. Shoulders (شانه - Left & Right)
    id: 'shoulder',
    label: 'شانه',
    aura: [
      { type: 'circle', cx: 112, cy: 154, r: 24 },
      { type: 'circle', cx: 228, cy: 154, r: 24 },
    ],
    hits: [
      { type: 'circle', cx: 112, cy: 154, r: 15 },
      { type: 'circle', cx: 228, cy: 154, r: 15 },
    ],
  },
  {
    // 3. Elbows (آرنج - Left & Right)
    id: 'elbow',
    label: 'آرنج',
    aura: [
      { type: 'circle', cx: 102, cy: 226, r: 22 },
      { type: 'circle', cx: 238, cy: 226, r: 22 },
    ],
    hits: [
      { type: 'circle', cx: 102, cy: 226, r: 14 },
      { type: 'circle', cx: 238, cy: 226, r: 14 },
    ],
  },
  {
    // 4. Wrists (مچ دست - Left & Right)
    id: 'wrist',
    label: 'مچ دست',
    aura: [
      { type: 'circle', cx: 96, cy: 296, r: 20 },
      { type: 'circle', cx: 244, cy: 296, r: 20 },
    ],
    hits: [
      { type: 'circle', cx: 96, cy: 296, r: 13 },
      { type: 'circle', cx: 244, cy: 296, r: 13 },
    ],
  },
  {
    // 5. Lower Back / Waist (کمر - Lumbar Pill Matching Image Exactly)
    id: 'lower_back',
    label: 'کمر',
    aura: [
      { type: 'rect', x: 124, y: 172, width: 92, height: 28, rx: 14 },
    ],
    hits: [
      { type: 'rect', x: 136, y: 176, width: 68, height: 20, rx: 10 },
    ],
  },
  {
    // 6. Pelvis / Hips (لگن)
    id: 'pelvis',
    label: 'لگن',
    aura: [
      { type: 'rect', x: 130, y: 226, width: 80, height: 28, rx: 14 },
    ],
    hits: [
      { type: 'rect', x: 142, y: 230, width: 56, height: 20, rx: 10 },
    ],
  },
  {
    // 7. Knees (زانو - Left & Right)
    id: 'knee',
    label: 'زانو',
    aura: [
      { type: 'circle', cx: 144, cy: 326, r: 22 },
      { type: 'circle', cx: 196, cy: 326, r: 22 },
    ],
    hits: [
      { type: 'circle', cx: 144, cy: 326, r: 14 },
      { type: 'circle', cx: 196, cy: 326, r: 14 },
    ],
  },
  {
    // 8. Ankles (مچ پا - Left & Right)
    id: 'ankle',
    label: 'مچ پا',
    aura: [
      { type: 'circle', cx: 140, cy: 392, r: 22 },
      { type: 'circle', cx: 200, cy: 392, r: 22 },
    ],
    hits: [
      { type: 'circle', cx: 140, cy: 392, r: 14 },
      { type: 'circle', cx: 200, cy: 392, r: 14 },
    ],
  },
]
