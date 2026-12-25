import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Usage: node scripts/prepare-opponent-portraits.mjs <directory with the source JPEGs>
const source = process.argv[2]
if (!source) throw new Error('Provide the directory containing the portrait source JPEGs')
const destination = fileURLToPath(new URL('../public/assets/opponents/', import.meta.url))
const size = 384
const circle = (r, attributes = '') => `<circle cx="192" cy="192" r="${r}" ${attributes}/>`
const svg = (content) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${content}</svg>`)
const mask = svg(circle(160, 'fill="white"'))

// Each set shares one frame across all three expressions. The crest and edge
// treatment, not just the color, identify the character at hand-card scale.
const roses = '<path d="M0-15C-10-24-21-9-13 0c-8 9 3 19 13 14 10 5 21-5 13-14 8-9-3-24-13-15Z"/><path d="M-8 1Q-9-9 1-8Q10-6 7 3Q4 9-3 6Q-8 3-3-1" fill="none"/>'
const frames = {
  training: {
    file: 'red-stone-training-acting.jpg', y: 99, palette: ['#f1bc7f', '#7a4931', '#291e19'], dash: '4 12',
    crest: '<path d="M-16-9h32v9H5v17H-5V0h-11Z"/><path d="M-12-5h24" fill="none"/>',
  },
  pm: {
    file: 'red-stone-project-acting.jpg', y: 65, palette: ['#ffe3a2', '#987043', '#361e22'], dash: '18 6',
    crest: '<path d="M-12-13h24L4 0l8 13h-24L-4 0Z"/><path d="M-7 9 0 3l7 6Z" fill="#341e29"/>',
  },
  senior: {
    file: 'red-stone-senior-acting.jpg', y: 109, palette: ['#edfaff', '#6ca2ce', '#1d3658'], dash: '2 16',
    crest: '<path d="M0-21 12-6 8 8 0 17-8 8-12-6Z"/><path d="M0-15V12M-8-5h16" fill="none"/>',
  },
  lead: {
    palette: ['#ffe1b8', '#b86e75', '#471e2e'], dash: '23 7',
    crest: roses,
  },
  architect: {
    file: 'red-stone-architect-acting.jpg', y: 85, palette: ['#ffe2a2', '#da7044', '#452226'], dash: '9 4',
    crest: '<path d="M-16 12v-23h7v7h6v-10h6v10h6v-7h7v23h-9V4H-7v8Z"/>',
  },
  support: {
    file: 'red-stone-support-acting.jpg', y: 108, palette: ['#c5fff2', '#4b9d91', '#193034'], dash: '10 5 2 5',
    crest: '<path d="M-16-11h32v6a5 5 0 0 0 0 10v6h-32V5a5 5 0 0 0 0-10Z"/><path d="M-6-4H6M-6 3H4" fill="none"/>',
  },
}

for (const [name, { file, y, palette: [light, metal, shadow], dash, crest }] of Object.entries(frames)) {
  const frame = svg(`
    <defs>
      <linearGradient id="metal" x2="0.8" y2="1">
        <stop stop-color="${light}"/><stop offset=".45" stop-color="${metal}"/>
        <stop offset=".6" stop-color="${shadow}"/><stop offset=".82" stop-color="${metal}"/>
        <stop offset="1" stop-color="${light}"/>
      </linearGradient>
    </defs>
    ${circle(168, `fill="none" stroke="${shadow}" stroke-width="24"`)}
    ${circle(169, 'fill="none" stroke="url(#metal)" stroke-width="17"')}
    ${circle(159, `fill="none" stroke="${light}" stroke-opacity=".65" stroke-width="2"`)}
    ${circle(170, `fill="none" stroke="${light}" stroke-opacity=".77" stroke-dasharray="${dash}" stroke-width="2"`)}
    ${circle(180, `fill="none" stroke="${metal}" stroke-width="1.5"`)}
    <path d="m17 192 11-7 11 7-11 7Zm328 0 11-7 11 7-11 7Z" fill="${light}" stroke="${shadow}" stroke-width="2"/>
    <g transform="translate(192 27)" fill="${metal}" stroke="${shadow}" stroke-width="2">${crest}</g>
    <path d="m182 359 10-7 10 7-10 9Z" fill="${light}" stroke="${shadow}" stroke-width="2"/>
  `)

  for (const [index, mood] of ['', '-win', '-lose'].entries()) {
    const portrait = sharp(path.join(source, file ?? `lead-portrait-redesign${mood}.jpg`))
    const { width, height } = await portrait.metadata()
    const crop = file
      ? { left: Math.floor((width * index) / 3), top: y, width: Math.floor(width / 3), height: Math.floor(width / 3) }
      : { left: Math.round(width / 2 - 320), top: Math.round(height * 0.073), width: 640, height: 640 }
    const cutout = await portrait.extract(crop).resize(size, size).ensureAlpha()
      .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
    await sharp(cutout).composite([{ input: frame }]).png()
      .toFile(path.join(destination, `duelist-${name}${mood}.png`))
  }
}
