import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = resolve(__dirname, '..', 'public')

// Minimal pure-Node RGBA PNG encoder (CRC32 + zlib)
const CRC_TABLE = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE[n] = c >>> 0
}

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // filter none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function drawIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4)
  const cx = size / 2
  const cy = size / 2
  const pad = maskable ? size * 0.1 : 0
  const rCorner = size * 0.22

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4
      const t = (x + y) / (2 * size)
      // Background gradient #0d0f1a -> #1a1e35
      let r = Math.round(13 + t * 18)
      let g = Math.round(15 + t * 20)
      let b = Math.round(26 + t * 34)
      let a = 255

      if (!maskable) {
        const dx = Math.max(0, Math.abs(x - cx) - (cx - rCorner))
        const dy = Math.max(0, Math.abs(y - cy) - (cy - rCorner))
        if (dx * dx + dy * dy > rCorner * rCorner) a = 0
      }

      // Inner accent badge + stylized "L" / upward arrow chevron
      const nx = (x - pad) / (size - 2 * pad)
      const ny = (y - pad) / (size - 2 * pad)
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        const dist = Math.hypot(nx - 0.5, ny - 0.5)
        if (dist < 0.36 && dist > 0.31) {
          r = 99; g = 120; b = 255
        }
        // Upward chevron / level-up arrow
        const inArrowStem = Math.abs(nx - 0.5) < 0.055 && ny >= 0.32 && ny <= 0.68
        const inArrowHead = ny >= 0.26 && ny <= 0.48 && Math.abs(nx - 0.5) <= (ny - 0.24) * 1.1 && Math.abs(nx - 0.5) >= (ny - 0.33) * 1.1
        if (inArrowStem || inArrowHead) {
          r = 56; g = 189; b = 248
        }
      }

      buf[idx] = r
      buf[idx + 1] = g
      buf[idx + 2] = b
      buf[idx + 3] = a
    }
  }
  return encodePng(size, size, buf)
}

writeFileSync(resolve(PUBLIC_DIR, 'pwa-192x192.png'), drawIcon(192, false))
writeFileSync(resolve(PUBLIC_DIR, 'pwa-512x512.png'), drawIcon(512, false))
writeFileSync(resolve(PUBLIC_DIR, 'pwa-maskable-512x512.png'), drawIcon(512, true))
writeFileSync(resolve(PUBLIC_DIR, 'apple-touch-icon.png'), drawIcon(180, true))

console.log('[generate-pwa-icons] Generated 4 PNG icons in public/')
