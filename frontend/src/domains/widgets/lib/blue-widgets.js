import { fmtWidgetNum, fmtWidgetDecimal } from './widget-snapshot.js'
import { formatClock, fmtHMS } from '@domains/nutrition/lib/fasting/fasting.js'

import { pixelRing, pixelClock, pixelGlass, pixelMeal, stampAnatomy } from './pixel-art.js'

import paths from '@domains/exercises/lib/body-paths.js'
import { INERT, MUSCLES } from '@domains/exercises/lib/muscles.js'
import { detectMusclesFromTitle, pickFocusRegions } from '@domains/today/features/workout-hero/lib/focus-regions.js'

export function workoutFigures(day) {
  const focused = day.rest && !day.active ? [] :
    pickFocusRegions(day.muscleLoad, 2, detectMusclesFromTitle(day.title || ''))
  if (focused.length === 2) return focused
  // Keep the real focus crop, then show the opposite view for context.
  const views = focused.length ? [focused[0].view === 'front' ? 'back' : 'front'] : ['front','back']
  return [...focused, ...views.map(view => ({ view, crop: [0.13,0.02,0.74,0.96], highlight: [] }))]
}

export const dailyIds = ['today', 'water', 'fasting', 'kcal', 'meals']

export function drawDaily(c, id, s, dark) {
  const fa = s.isFa
  const pick = (a, b) => (fa ? a : b)
  const n = value => fmtWidgetNum(value, fa)
  const w = c.canvas.width
  const hero = id === 'today'
  const pixel = s.appearance.style === 'pixel'
  const ink = pixel ? '#fff' : dark ? '#f5fbff' : '#082457'
  const sub = pixel ? '#e2ecfa' : dark ? '#c1d9fa' : '#334f72'
  const blue = pixel ? '#fff' : dark ? '#70ccff' : '#1059df'
  const track = pixel ? '#ffffff30' : dark ? '#213d64' : '#dbeaff'
  const pos = x => fa ? w-x : x
  const gradient = (x,y,x2,y2,...colors) => {
    const g = c.createLinearGradient(x,y,x2,y2)
    colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function box(x,y,width,height,r,color) {
    c.beginPath()
    c.roundRect(x,y,width,height,r)
    c.fillStyle = color
    c.fill()
  }
  function label(value,x,y,size,color=ink,max=w-48,align='center') {
    c.font = (size >= 28 ? '900 ' : '700 ') + size + 'px IRANYekanXFaNum, system-ui'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(value,x,y,max)
  }
  c.direction = fa ? 'rtl' : 'ltr'
  const line = (value,y,size,color,max) => label(value,pos(32),y,size,color,max,fa?'right':'left')
  function dial(x,y,r,fraction) {
    if (pixel) return pixelRing(c,x,y,r,fraction)
    c.lineCap = 'round'
    c.lineWidth = 19
    for (const [part,color] of [[1,track],[Math.min(1,fraction),gradient(x-r,y-r,x+r,y+r,'#31dafe','#1689ff','#243ee7')]]) {
      if (!part) continue
      c.beginPath()
      c.arc(x,y,r,-Math.PI/2,Math.PI*(2*part-.5))
      c.strokeStyle = color
      c.stroke()
    }
  }
  // Put the translucency under the content so the glyphs keep their contrast.
  const opacity = s.appearance.glass ? s.appearance.opacity : 1
  const colors = pixel
    ? (dark ? ['#263549','#071021','#141d30'] : ['#344e69','#10233d','#263956'])
    : dark ? ['#173967','#091b39','#0a2144'] : ['#effbff','#e1efff','#fff']
  c.globalAlpha = opacity
  box(0,0,w,340,50,gradient(0,0,w,340,...colors))
  c.globalAlpha = 1
  c.clip()
  if (s.appearance.glass && pixel) {
    c.fillStyle = gradient(0,0,w*.55,340,'#ffffff29','#ffffff00','#aecfff0d')
    c.fillRect(0,0,w,340)
  } else if (s.appearance.glass) {
    const sheen = gradient(0,0,w*.7,340,dark?'#91dcff36':'#ffffffae','#ffffff06','#66baff1f')
    c.fillStyle = sheen
    c.fillRect(0,0,w,340)
    const glow = c.createRadialGradient(w*.84,0,0,w*.84,0,260)
    glow.addColorStop(0,dark?'#2581fa3d':'#ffffffc0')
    glow.addColorStop(1,'#ffffff00')
    c.fillStyle = glow
    c.fillRect(0,0,w,340)
  }
  if (hero) {
    const d = s.today
    const figures = workoutFigures(d)
    if (pixel) {
      const layer = document.createElement('canvas')
      layer.width = 260
      layer.height = 195
      drawArtwork(layer.getContext('2d'))
      stampAnatomy(c,layer)
    } else drawArtwork(c)

    function drawArtwork(c) {
      const body = paths[d.body] || paths.male
      figures.forEach((fig, index) => {
        const view = body[fig.view]
        if (!view) return
        const [vx, vy, vw, vh] = view.vb.split(/\s+/).map(Number)
        const [fx, fy, fw, fh] = fig.crop
        const cropX = vx + vw * fx, cropY = vy + vh * fy
        const cropW = vw * fw, cropH = vh * fh
        const width = 116, height = 176
        const scale = Math.min(width / cropW, height / cropH)
        c.save()
        c.beginPath()
        c.rect(23 + index * 112, 16, width, height)
        c.clip()
        c.translate(23 + index * 112 + (width - cropW * scale) / 2, 16 + (height - cropH * scale) / 2)
        c.scale(scale, scale)
        c.translate(-cropX, -cropY)
        const target = pixel ? "#fff" : gradient(cropX,cropY,cropX+cropW,cropY+cropH,
          ...(dark ? ['#95faff','#399aff'] : ['#108efb','#1245d9']))
        const base = pixel ? "#ffffff66" : gradient(0,cropY,0,cropY+cropH,
          dark?'#d8efff99':'#517ca568',dark?'#badcff66':'#5a7ba850','#84a9ce00')
        for (const slug of [...INERT, ...MUSCLES]) {
          c.fillStyle = fig.highlight.includes(slug) ? target : base
          for (const path of view.p[slug] || []) c.fill(new Path2D(path))
        }
        c.restore()
      })
    }
    const title = d.title || pick('تمرین امروز','Today’s workout')
    const lines = ['']
    const limit = w - 56
    c.font = '900 35px IRANYekanXFaNum, system-ui'
    for (const word of title.split(/\s+/)) {
      const current = lines.at(-1)
      const next = current ? current + ' ' + word : word
      if (current && c.measureText(next).width > limit && lines.length === 1) lines.push(word)
      else lines[lines.length-1] = next
    }
    const firstY = 284 - (lines.length-1)*42
    const subtitle = d.active ? pick('در حال تمرین','In progress') : d.done ? pick('انجام شد','Completed') : d.sessionLabel
    if (subtitle) line(subtitle, firstY-43, 26, blue, limit)
    lines.forEach((text,i) => {
      c.font = '900 35px IRANYekanXFaNum, system-ui'
      let fit = text
      while (fit && c.measureText(fit+'…').width > limit) fit = fit.slice(0,-1)
      line(c.measureText(text).width > limit ? fit.trimEnd()+'…' : text,firstY+i*42,35,ink,limit)
    })
  }
  if (id === 'water') {
    const {valueMl:v,goalMl:g} = s.water
    const x = pos(410)
    if (pixel) pixelGlass(c,x,v/g)
    else {
      c.save()
      c.beginPath()
      c.moveTo(x-58,44)
      c.lineTo(x+58,44)
      c.lineTo(x+40,218)
      c.quadraticCurveTo(x+38,234,x+22,234)
      c.lineTo(x-22,234)
      c.quadraticCurveTo(x-38,234,x-40,218)
      c.closePath()
      c.fillStyle = track
      c.fill()
      c.strokeStyle = '#72bcff'
      c.lineWidth = 6
      c.stroke()
      c.clip()
      const level = 234-190*Math.min(1,v/g)
      c.beginPath()
      c.moveTo(x-60,level)
      c.bezierCurveTo(x-10,level-22,x+9,level+22,x+60,level)
      c.lineTo(x+60,245)
      c.lineTo(x-60,245)
      c.fillStyle = gradient(0,level,0,245,'#22ccff','#154ef5')
      c.fill()
      box(x-33,65,9,133,5,'#ffffff90')
      for(let i=0;i<5;i++) box(x+18,100+i*26,20,4,2,'#ffffffcd')
      c.restore()
    }
    line(pick('آب امروز','Hydration'),50,26,ink,160)
    line(fmtWidgetDecimal(v/1000,fa,2),110,52,blue,280)
    line(pick('از '+fmtWidgetDecimal(g/1000,fa,2)+' لیتر','of '+g/1000+' L'),157,23,sub,280)
    line(v>=g?pick('هدف تکمیل شد','Goal met'):pick(n(Math.ceil((g-v)/250))+' لیوان مانده',Math.ceil((g-v)/250)+' to go'),208,22,ink,280)
    box(20,250,200,73,30,track)
    box(230,250,260,73,30,blue)
    const primary = pixel ? '#172b45' : dark ? '#082457' : '#fff'
    label(pick('لیوان','Glass'),340,273,22,primary,91)
    label(pick('۲۵۰','250 ml'),340,301,22,primary,95)
    label(pick('بطری','Bottle'),100,273,21,blue,76)
    label(pick('۵۰۰','500 ml'),100,301,21,blue,76)
    box(164,264,16,8,3,blue)
    box(167,271,10,9,2,blue)
    box(159,277,26,32,8,blue)
    box(159,288,26,10,2,track)
    c.fillStyle = primary
    c.fill(new Path2D('M420 268 H452 L448 305 H424 Z'))
    c.fillStyle = blue
    c.fill(new Path2D('M425 283 Q431 287 447 282 L444 300 H428 Z'))
  }
  if (id === 'fasting') {
    const f = s.fasting
    const eat = f.phase === 'eat'
    const idle = !f.startMs
    const x = pos(w-163)
    dial(x,170,111,f.pct/100)
    for(let i=0;!pixel && i<48;i++) {
      const angle = i*Math.PI/24
      const r = i%4===0 ? 4 : 2
      box(x+88*Math.cos(angle)-r,170+88*Math.sin(angle)-r,r*2,r*2,r,blue)
    }
    label(n(f.pct)+pick('٪','%'),x,154,43,ink,145)
    label(pick(f.protocol.shortFa,f.protocol.id.replace('_',':')),x,202,25,blue)
    const end = formatClock(f.endMs ?? f.nowMs+f.protocol.fastHours*3600000,{isFa:fa,nowMs:f.nowMs})
    line(eat?pick('پنجره تغذیه','Eating window'):pick('فستینگ متناوب','Intermittent fasting'),58,31,ink,372)
    const fixed = !s.livePreview && !idle
    const caption = f.isStale ? pick('زمان شروع را بررسی کن','Check start time')
      : f.goalReached ? (eat?pick('پنجره تمام شد','Window ended'):pick('هدف تکمیل شد','Goal reached'))
      : idle ? pick('مدت ناشتایی','Fast length')
      : fixed ? pick('زمان پایان','Ends at') : pick('زمان باقی‌مانده','Remaining')
    line(caption,128,24,sub,370)
    const clock = idle ? pick(n(f.protocol.fastHours)+' ساعت',f.protocol.fastHours+' hours')
      : fixed || f.goalReached ? end.time : fmtHMS(f.remainingMs,fa)
    const numeric = idle ? '' : fixed || f.goalReached ? formatClock(f.endMs,{isFa:false,nowMs:f.nowMs}).time : fmtHMS(f.remainingMs,false)
    if(pixel && /^\d{1,2}(:\d{2}){1,2}$/.test(numeric)) pixelClock(c,numeric,pos(32),198,fa)
    else line(clock,195,58,blue,365)
    const start = formatClock(f.startMs,{isFa:fa,nowMs:f.nowMs})
    const detail = idle ? pick('آماده شروع','Ready to start')
      : fixed || f.goalReached ? pick('شروع  ·  ','Started  ·  ')+start.text : pick('پایان  ·  ','Ends  ·  ')+end.text
    line(detail,272,24,sub,365)
  }
  if (id === 'kcal') {
    const k = s.kcal
    const x = pos(w-166)
    dial(x, 177, 115, k.value / k.goal)
    label(n(Math.abs(k.goal-k.value)), x, 161, 52, ink, 180)
    label(k.value > k.goal ? pick('بیش از هدف','over goal') : pick('کالری باقی‌مانده','kcal remaining'), x, 211, 21, sub, 195)
    line(pick('کالری امروز','Today’s calories'), 42, 27, ink, 355)
    line(pick(n(k.value)+' مصرف‌شده از '+n(k.goal), n(k.value)+' of '+n(k.goal)+' eaten'), 87, 21, sub, 355)
    const rows = [[pick('پروتئین','Protein'),k.protein,k.proteinGoal,'#2563eb'],[pick('کربوهیدرات','Carbs'),k.carbs,k.carbsGoal,'#38a6ed'],[pick('چربی','Fat'),k.fat,k.fatGoal,'#7c83d9']]
    rows.forEach(([name,val,goal,color],i) => {
      const y = 133 + i * 67
      line(name, y, 22, ink, 180)
      label(n(val)+' / '+n(goal)+pick(' گرم',' g'), pos(374), y, 20, sub, 155, fa?'left':'right')
      if (pixel) {
        const amount = Math.min(30,Math.round(30*val/Math.max(1,goal)))
        for (let j=0;j<30;j++) box(pos(38+j*11.4)-4,y+21,9,9,1,j<amount?ink:track)
        return
      }
      box(fa?w-374:32,y+21,342,10,5,track)
      const width = Math.min(1,val/Math.max(1,goal))*342
      if (width > 0) box(fa?w-32-width:32,y+21,width,10,5,color)
    })
  }
  if (id === 'meals') {
    line(pick('وعده‌های امروز','Today’s meals'),50,31)
    const count = s.meals.filter(meal => meal.count).length
    label(pick(n(count)+' از ۴ ثبت شده',count+' of 4 logged'),pos(w-32),50,23,sub,250,fa?'left':'right')
    const names = fa?['صبحانه','ناهار','شام','میان‌وعده']:['Breakfast','Lunch','Dinner','Snack']
    s.meals.forEach(({count,kcal},i)=>{
      const x = pos(103+i*171)
      if (pixel) pixelMeal(c,x,i,count)
      else {
        box(x-79,104,158,210,29,count ? (dark?'#65b4ff22':'#7cbaff27') : (dark?'#ffffff0d':'#ffffff72'))
        c.save()
        c.translate(x,159)
        c.lineWidth = 6
        c.lineCap = 'round'
        c.strokeStyle = blue
        c.fillStyle = blue
        const paths = [
          'M-29 21H29 M-25 5H25Q25 23 0 23Q-25 23-25 5 M25 6Q45 6 26 17 M-12 -6Q-20 -13-12 -22 M5 -6Q-3 -13 5 -22',
          'M-30 17H30 M-25 6A25 25 0 0 1 25 6Z M0 -25V-20',
          'M4 -28A28 28 0 1 0 28 8Q-6 10 4 -28Z M19 -18V-6 M13 -12H25',
          'M0 -9C-36 -29-30 33-6 25Q0 22 6 25C30 33 36 -29 0 -9 M0 -15Q1 -29 16 -28Q14 -16 0 -15'
        ]
        c.stroke(new Path2D(paths[i]))
        c.restore()
      }
      label(names[i],x,220,25,ink,142)
      label(count?n(kcal)+pick(' کالری',' kcal'):pick('ثبت نشده','No entry'),x,271,21,count?blue:sub,139)
    })
  }
}
