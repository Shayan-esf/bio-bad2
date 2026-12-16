// Each cell is a square of light. Keep the text layer at native resolution.
export function pixels(c, x, y, rows, pitch, shade = '#fff') {
  c.fillStyle = shade
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '1') c.fillRect(x + i*pitch, y + j*pitch, pitch-1.5, pitch-1.5)
    }
  })
}

const digits = [
  '111/101/101/101/111','010/110/010/010/111','111/001/111/100/111',
  '111/001/111/001/111','101/101/111/001/001','111/100/111/001/111',
  '111/100/111/101/111','111/001/010/010/010','111/101/111/101/111','111/101/111/001/111',
]

export function pixelClock(c, value, edge, y, rtl) {
  const glyphs = [...value].map(ch => ch === ':' ? '0/1/0/1/0' : digits[Number(ch)])
  const width = glyphs.reduce((n,g) => n + g.indexOf('/') + 1, -1)
  const pitch = Math.min(15, Math.floor(370/width))
  let x = rtl ? edge-width*pitch : edge
  for (const glyph of glyphs) {
    pixels(c,x,y-2.5*pitch,glyph.split('/'),pitch)
    x += (glyph.indexOf('/')+1)*pitch
  }
}

export function pixelGlass(c,x,ratio) {
  const fill = Math.round(13*Math.min(1,ratio))
  for(let row=0; row<16; row++) {
    const inset = Math.floor(row/6)
    for(let col=inset; col<13-inset; col++) {
      const rim = col===inset || col===12-inset || row===15 || row===0
      c.fillStyle = rim || row>=15-fill ? '#fff' : '#ffffff21'
      c.fillRect(x-77+col*12,38+row*12,10,10)
    }
  }
}

export function pixelRing(c,x,y,r,ratio) {
  const pitch = 11
  for(let i=-12;i<=12;i++) {
    for(let j=-12;j<=12;j++) {
      if(Math.abs(Math.hypot(i,j)*pitch-r)>14) continue
      const phase = (Math.atan2(i,-j)/(2*Math.PI)+1)%1
      c.fillStyle = phase < ratio ? '#fff' : '#ffffff30'
      c.fillRect(x+i*pitch-4,y+j*pitch-4,9,9)
    }
  }
}

const meals = [
  '00010100000/00101000000/00010100000/00000000000/11111111110/11111111001/11111111110/01111110000/00000000000/11111111100',
  '00001110000/00000100000/00011111000/00111111100/01011111110/10111111111/11111111111/11111111111/00000000000/11111111111',
  '00011100000/00111000010/01110000111/11110000010/11110000000/11111000000/11111100001/01111111110/00111111100/00011111000',
  '00000001100/00000111000/00000100000/00111011100/01111111110/11011111111/10111111111/11111111111/01111111110/00111011100',
]
export function pixelMeal(c,x,i,logged) {
  pixels(c,x-49,106,meals[i].split('/'),9,logged ? '#fff' : '#ffffff85')
}

// Sample the same cropped muscle paths as the workout hero. Alpha encodes emphasis.
export function stampAnatomy(c, layer) {
  const small = document.createElement('canvas')
  small.width = 52
  small.height = 39
  const ctx = small.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(layer,0,0,260,195,0,0,52,39)
  const data = ctx.getImageData(0,0,52,39).data
  for(let i=0;i<data.length/4;i++) {
    const alpha = data[i*4+3]
    if(alpha < 25) continue
    c.fillStyle = alpha > 155 ? '#fff' : '#ffffff65'
    c.fillRect((i%52)*5,Math.floor(i/52)*5,4,4)
  }
}
