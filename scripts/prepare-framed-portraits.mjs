import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC = 'C:/Users/Евгения/.cursor/projects/e-Projects-React-Red-stone-game/assets'
const DEST = 'E:/Projects-React/Red-stone-game/public/assets/heroes'

const MAP = {
  'hero-astra.png': 'hero-astra-frame.jpg',
  'hero-astra-win.png': 'hero-astra-win-frame.jpg',
  'hero-astra-lose.png': 'hero-astra-lose-frame.jpg',
  'hero-mira.png': 'hero-mira-frame.jpg',
  'hero-mira-win.png': 'hero-mira-win-frame.jpg',
  'hero-mira-lose.png': 'hero-mira-lose-frame.jpg',
  'hero-kai.png': 'hero-kai-frame-2.jpg',
  'hero-kai-win.png': 'hero-kai-win-frame.jpg',
  'hero-kai-lose.png': 'hero-kai-lose-frame.jpg',
  'hero-bran.png': 'hero-bran-frame.jpg',
  'hero-bran-win.png': 'hero-bran-win-frame.jpg',
  'hero-bran-lose.png': 'hero-bran-lose-frame.jpg',
  'opponent-intern.png': 'opponent-goblin-idle.jpg',
  'opponent-intern-win.png': 'opponent-goblin-win.jpg',
  'opponent-intern-lose.png': 'opponent-goblin-lose.jpg',
  'opponent-devops.png': 'opponent-devops-goblin-idle.jpg',
  'opponent-devops-win.png': 'opponent-devops-goblin-win.jpg',
  'opponent-devops-lose.png': 'opponent-devops-goblin-lose.jpg',
  'opponent-pm.png': 'opponent-pm-ghoul-idle.jpg',
  'opponent-pm-win.png': 'opponent-pm-ghoul-win.jpg',
  'opponent-pm-lose.png': 'opponent-pm-ghoul-lose.jpg',
  'opponent-lead.png': 'opponent-flower-idle-2.jpg',
  'opponent-lead-win.png': 'opponent-flower-win-3.jpg',
  'opponent-lead-lose.png': 'opponent-flower-lose.jpg',
  'opponent-training.png': 'opponent-training-round.jpg',
  'opponent-training-win.png': 'opponent-training-round-win.jpg',
  'opponent-training-lose.png': 'opponent-training-round-lose.jpg',
  'opponent-junior.png': 'opponent-junior-round.jpg',
  'opponent-junior-win.png': 'opponent-junior-round-win.jpg',
  'opponent-junior-lose.png': 'opponent-junior-round-lose.jpg',
  'opponent-middle.png': 'opponent-middle-gremlin-idle.jpg',
  'opponent-middle-win.png': 'opponent-middle-gremlin-win.jpg',
  'opponent-middle-lose.png': 'opponent-middle-gremlin-lose.jpg',
  'opponent-senior.png': 'opponent-senior-frame.jpg',
  'opponent-senior-win.png': 'opponent-senior-win-frame.jpg',
  'opponent-senior-lose.png': 'opponent-senior-lose-frame.jpg',
  'opponent-architect.png': 'opponent-architect-frame.jpg',
  'opponent-architect-win.png': 'opponent-architect-win-frame.jpg',
  'opponent-architect-lose.png': 'opponent-architect-lose-frame.jpg',
  'opponent-support.png': 'opponent-support-ghoul-idle.jpg',
  'opponent-support-win.png': 'opponent-support-ghoul-win.jpg',
  'opponent-support-lose.png': 'opponent-support-ghoul-lose.jpg',
  'opponent-online.png': 'opponent-online-frame.jpg',
  'opponent-online-win.png': 'opponent-online-win-frame.jpg',
  'opponent-online-lose.png': 'opponent-online-lose-frame.jpg',
}

function knockOutBlack(data, width, height, threshold = 22) {
  const visited = new Uint8Array(width * height)
  const stack = []

  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const idx = y * width + x
    if (visited[idx]) return
    const i = idx * 4
    if (data[i] <= threshold && data[i + 1] <= threshold && data[i + 2] <= threshold) {
      visited[idx] = 1
      stack.push(idx)
    }
  }

  for (let x = 0; x < width; x += 1) {
    tryPush(x, 0)
    tryPush(x, height - 1)
  }
  for (let y = 0; y < height; y += 1) {
    tryPush(0, y)
    tryPush(width - 1, y)
  }

  while (stack.length) {
    const idx = stack.pop()
    const x = idx % width
    const y = (idx / width) | 0
    data[idx * 4 + 3] = 0
    tryPush(x + 1, y)
    tryPush(x - 1, y)
    tryPush(x, y + 1)
    tryPush(x, y - 1)
  }
}

async function convert(destName, srcName) {
  const srcPath = path.join(SRC, srcName)
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source: ${srcPath}`)
  }

  const { data, info } = await sharp(srcPath)
    .resize(512, 512, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  knockOutBlack(data, info.width, info.height)

  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toFile(path.join(DEST, destName))
}

for (const [destName, srcName] of Object.entries(MAP)) {
  await convert(destName, srcName)
  console.log(`wrote ${destName}`)
}

await fs.promises.copyFile(path.join(DEST, 'hero-astra.png'), path.join(DEST, 'player.png'))
await fs.promises.copyFile(path.join(DEST, 'hero-astra-win.png'), path.join(DEST, 'playerWin.png'))
await fs.promises.copyFile(path.join(DEST, 'hero-astra-lose.png'), path.join(DEST, 'playerLose.png'))
await fs.promises.copyFile(path.join(DEST, 'opponent-training.png'), path.join(DEST, 'opponent.png'))
await fs.promises.copyFile(path.join(DEST, 'opponent-training-lose.png'), path.join(DEST, 'opponentLose.png'))
console.log('copied fallbacks')
