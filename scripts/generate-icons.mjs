import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const svgPath = path.join(root, 'public/icons/icon.svg')
const svg = await fs.readFile(svgPath)

async function gen(out, size, opts = {}) {
  await sharp(svg, { density: 512 })
    .resize(size, size, { fit: 'contain', background: { r: 17, g: 19, b: 35, alpha: 1 } })
    .png()
    .toFile(out)
  console.log('wrote', path.relative(root, out))
}

// regular icons
await gen(path.join(root, 'public/icons/icon-192.png'), 192)
await gen(path.join(root, 'public/icons/icon-512.png'), 512)
await gen(path.join(root, 'public/icons/apple-touch-icon.png'), 180)

// maskable with 20% safe margin (content 60% centered on 100% canvas)
const maskSize = 512
const inner = Math.round(maskSize * 0.6)
const innerPng = await sharp(svg, { density: 512 })
  .resize(inner, inner, { fit: 'contain', background: { r: 17, g: 19, b: 35, alpha: 1 } })
  .png()
  .toBuffer()
await sharp({
  create: { width: maskSize, height: maskSize, channels: 4, background: { r: 17, g: 19, b: 35, alpha: 1 } },
})
  .composite([{ input: innerPng, gravity: 'center' }])
  .png()
  .toFile(path.join(root, 'public/icons/icon-maskable-512.png'))
console.log('wrote public/icons/icon-maskable-512.png')
