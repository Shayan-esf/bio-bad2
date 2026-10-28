import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendRoot = path.resolve(__dirname, '..')
const svgPath = path.resolve(frontendRoot, 'public', 'biopod_mark.svg')

const BG_COLOR = '#0c0e12'

async function generateAppIcon({ size, targetPath, markRatio = 0.58, withBackground = true }) {
  const markSize = Math.round(size * markRatio)
  const svgBuffer = fs.readFileSync(svgPath)

  const markPng = await sharp(svgBuffer)
    .resize(markSize, markSize)
    .toBuffer()

  const dir = path.dirname(targetPath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  if (withBackground) {
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: BG_COLOR,
      },
    })
      .composite([{ input: markPng, gravity: 'center' }])
      .png()
      .toFile(targetPath)
  } else {
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: markPng, gravity: 'center' }])
      .png()
      .toFile(targetPath)
  }
}

async function generateSolidBg({ size, targetPath }) {
  const dir = path.dirname(targetPath)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BG_COLOR,
    },
  })
    .png()
    .toFile(targetPath)
}

async function main() {
  console.log('Generating BioPod PNG and Android/PWA icon assets from biopod_mark.svg...')

  // 1. PWA & Web icons
  const pwaTargets = [
    { size: 512, file: 'public/icon-512.png' },
    { size: 192, file: 'public/icon-192.png' },
    { size: 180, file: 'public/icon-180.png' },
  ]

  for (const { size, file } of pwaTargets) {
    const out = path.join(frontendRoot, file)
    await generateAppIcon({ size, targetPath: out, markRatio: 0.58, withBackground: true })
    console.log(` Created ${file} (${size}x${size})`)

    // Also mirror to dist and android assets if they exist
    const distTarget = path.join(frontendRoot, 'dist', path.basename(file))
    if (fs.existsSync(path.dirname(distTarget))) {
      fs.copyFileSync(out, distTarget)
    }
    const androidAssetTarget = path.join(frontendRoot, 'android/app/src/main/assets/public', path.basename(file))
    if (fs.existsSync(path.dirname(androidAssetTarget))) {
      fs.copyFileSync(out, androidAssetTarget)
    }
  }

  // 2. Android Mipmap densities
  const densities = [
    { name: 'mipmap-mdpi', size: 48, adaptiveSize: 108 },
    { name: 'mipmap-hdpi', size: 72, adaptiveSize: 162 },
    { name: 'mipmap-xhdpi', size: 96, adaptiveSize: 216 },
    { name: 'mipmap-xxhdpi', size: 144, adaptiveSize: 324 },
    { name: 'mipmap-xxxhdpi', size: 192, adaptiveSize: 432 },
  ]

  const resDir = path.join(frontendRoot, 'android/app/src/main/res')
  for (const { name, size, adaptiveSize } of densities) {
    const dir = path.join(resDir, name)
    // Legacy square and round icons
    await generateAppIcon({ size, targetPath: path.join(dir, 'ic_launcher.png'), markRatio: 0.6, withBackground: true })
    await generateAppIcon({ size, targetPath: path.join(dir, 'ic_launcher_round.png'), markRatio: 0.6, withBackground: true })

    // Adaptive icon layers (foreground transparent, background solid)
    await generateAppIcon({ size: adaptiveSize, targetPath: path.join(dir, 'ic_launcher_foreground.png'), markRatio: 0.54, withBackground: false })
    await generateSolidBg({ size: adaptiveSize, targetPath: path.join(dir, 'ic_launcher_background.png') })

    console.log(` Created Android ${name} icons`)
  }

  // 3. iOS icon
  const iosIcon = path.join(frontendRoot, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
  if (fs.existsSync(path.dirname(iosIcon))) {
    await generateAppIcon({ size: 1024, targetPath: iosIcon, markRatio: 0.58, withBackground: true })
    console.log(' Created iOS AppIcon-512@2x.png (1024x1024)')
  }

  console.log('All icons successfully generated with BioPod mark!')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
