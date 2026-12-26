import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Usage: node scripts/prepare-title-art.mjs
// Builds the light PNG set of the title screen from the full-size game art.
const assets = fileURLToPath(new URL('../public/assets/', import.meta.url))
const output = path.join(assets, 'title')
await mkdir(output, { recursive: true })

const PNG = { palette: true, quality: 92, effort: 9 }
const VILLAINS = ['intern', 'devops', 'junior', 'middle', 'pm', 'senior', 'lead', 'architect', 'support', 'boss']
const CARDS = ['ts', 'js', 'react', 'svelte', 'node']

for (const name of VILLAINS) {
  for (const mood of ['', '-win']) {
    await sharp(path.join(assets, 'opponents', `opponent-${name}${mood}.png`))
      .resize(360, 360)
      .png(PNG)
      .toFile(path.join(output, `villain-${name}${mood}.png`))
  }
}

for (const name of CARDS) {
  await sharp(path.join(assets, 'cards', `${name}.png`))
    .resize(300)
    .png(PNG)
    .toFile(path.join(output, `card-${name}.png`))
}

// The crystal is cut out of the start scene so it can glow and move on its own.
const scale = 3
const crop = { left: 143, top: 211, width: 236, height: 352 }
const width = crop.width * scale
const height = crop.height * scale
const { data } = await sharp(path.join(assets, 'start-red-stone.png'))
  .extract(crop)
  .resize(width, height, { kernel: 'lanczos3' })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })

const shape = (points, blur) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><polygon points="${points}" fill="#fff"/></svg>`))
    .blur(blur)
    .extractChannel(0)
    .raw()
    .toBuffer()

const crystal = await shape('379,28 545,257 570,350 572,510 545,640 415,775 300,735 190,540 157,470 164,316 265,162', 1.6)
const setting = await shape('130,325 70,420 25,520 45,690 140,820 70,890 100,1010 400,1040 640,1000 670,890 545,810 660,660 672,520 600,330 560,330 540,640 415,775 300,735 190,540', 9)
const smooth = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

const pixels = Buffer.alloc(width * height * 4)
for (let i = 0; i < width * height; i += 1) {
  const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]
  // Gold and red are warm, the haze behind them is violet: warmth is the matte.
  const warm = smooth(14, 46, r - b)
  pixels[i * 4] = r
  pixels[i * 4 + 1] = g
  pixels[i * 4 + 2] = b
  // The base of the setting melts away: the logo stands in front of it.
  const fade = 1 - smooth(640, 860, Math.floor(i / width))
  pixels[i * 4 + 3] = Math.max(crystal[i], Math.round(setting[i] * warm * fade))
}
const cutout = await sharp(pixels, { raw: { width, height, channels: 4 } })
  .extract({ left: 0, top: 0, width, height: 870 })
  .png()
  .toBuffer()
await sharp(cutout)
  .resize(560)
  .png({ compressionLevel: 9 })
  .toFile(path.join(output, 'stone.png'))

console.log('Title art is ready:', output)
