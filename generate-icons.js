// generate-icons.js
// Flavor-specific launcher ikonkalarini yaratish
// User: Ko'k rang (hukumat ko'ki) + "XM" harf
// Admin: Qizil rang (admin qizili) + "A" harf

const zlib = require('zlib')
const fs   = require('fs')
const path = require('path')

// ── CRC32 ──────────────────────────────────────────────────────────────────
const T = new Uint32Array(256)
for (let i = 0; i < 256; i++) {
  let c = i
  for (let j = 0; j < 8; j++) c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
  T[i] = c
}
function crc32(buf) {
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) crc = T[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8)
  return (crc ^ 0xFFFFFFFF) >>> 0
}
function chunk(type, data) {
  const tb = Buffer.from(type, 'ascii')
  const lb = Buffer.alloc(4); lb.writeUInt32BE(data.length, 0)
  const cb = Buffer.alloc(4); cb.writeUInt32BE(crc32(Buffer.concat([tb, data])), 0)
  return Buffer.concat([lb, tb, data, cb])
}

// ── PNG generator (RGBA) ───────────────────────────────────────────────────
function makePNG(size, drawFn) {
  const px = new Uint8Array(size * size * 4)

  // Transparent fill
  for (let i = 0; i < px.length; i += 4) px[i + 3] = 0

  drawFn(px, size)

  // Raw PNG scanlines
  const raw = Buffer.alloc(size * (1 + size * 4))
  for (let y = 0; y < size; y++) {
    raw[y * (1 + size * 4)] = 0
    Buffer.from(px.buffer, y * size * 4, size * 4).copy(raw, y * (1 + size * 4) + 1)
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 6 // RGBA

  const sig = Buffer.from([137,80,78,71,13,10,26,10])
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

// ── Drawing helpers ────────────────────────────────────────────────────────
function setPixel(px, size, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= size || y >= size) return
  const i = (y * size + x) * 4
  px[i] = r; px[i+1] = g; px[i+2] = b; px[i+3] = a
}

function fillCircle(px, size, cx, cy, radius, r, g, b, a = 255) {
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy
      if (dx*dx + dy*dy <= radius*radius) setPixel(px, size, x, y, r, g, b, a)
    }
}

// ── Bitmap font for big text ───────────────────────────────────────────────
// 5×7 pixel glyphs
const GLYPHS = {
  'X': [
    0b10001,0b01010,0b00100,0b00100,0b01010,0b10001,0b00000,
  ],
  'M': [
    0b10001,0b11011,0b10101,0b10001,0b10001,0b10001,0b00000,
  ],
  'A': [
    0b01110,0b10001,0b10001,0b11111,0b10001,0b10001,0b00000,
  ],
  'D': [
    0b11110,0b10001,0b10001,0b10001,0b10001,0b11110,0b00000,
  ],
  'M2': [ // second M same as M
    0b10001,0b11011,0b10101,0b10001,0b10001,0b10001,0b00000,
  ],
  'I': [
    0b11111,0b00100,0b00100,0b00100,0b00100,0b11111,0b00000,
  ],
  'N': [
    0b10001,0b11001,0b10101,0b10011,0b10001,0b10001,0b00000,
  ],
}

function drawGlyph(px, size, glyph, startX, startY, scale, r, g, b) {
  const rows = GLYPHS[glyph]
  if (!rows) return
  for (let row = 0; row < 6; row++) {
    const bits = rows[row]
    for (let col = 0; col < 5; col++) {
      if (bits & (1 << (4 - col))) {
        for (let dy = 0; dy < scale; dy++)
          for (let dx = 0; dx < scale; dx++)
            setPixel(px, size, startX + col*scale + dx, startY + row*scale + dy, r, g, b)
      }
    }
  }
}

// Each char: 5 wide + 1 gap
function drawText(px, size, chars, totalW, cy, scale, r, g, b) {
  const charW = (5 + 1) * scale
  let startX = Math.round((size - totalW) / 2)
  for (const c of chars) {
    drawGlyph(px, size, c, startX, cy, scale, r, g, b)
    startX += charW
  }
}

// ── Icon draw functions ────────────────────────────────────────────────────
// USER: ko'k gumbaz + "XM" 
function drawUser(px, size) {
  const cx = size / 2, cy = size / 2

  // Outer ring (gold)
  fillCircle(px, size, cx, cy, size*0.48, 0xD4, 0xA0, 0x17)
  // Main circle (gov blue)
  fillCircle(px, size, cx, cy, size*0.43, 0x1B, 0x38, 0x78)
  // Inner white circle
  fillCircle(px, size, cx, cy, size*0.30, 0xFF, 0xFF, 0xFF)
  // Inner blue dot
  fillCircle(px, size, cx, cy, size*0.24, 0x1B, 0x38, 0x78)

  // "XM" text in white
  const scale = Math.max(1, Math.round(size / 48))
  const charW = (5 + 1) * scale
  const totalW = charW * 2 - scale
  const textY = Math.round(cy - 3*scale)
  drawText(px, size, ['X','M'], totalW, textY, scale, 0xFF, 0xFF, 0xFF)
}

// ADMIN: qizil + "A" 
function drawAdmin(px, size) {
  const cx = size / 2, cy = size / 2

  // Outer ring (dark red border)
  fillCircle(px, size, cx, cy, size*0.48, 0x7F, 0x1D, 0x1D)
  // Main circle (red)
  fillCircle(px, size, cx, cy, size*0.43, 0xDC, 0x26, 0x26)
  // Inner white circle
  fillCircle(px, size, cx, cy, size*0.30, 0xFF, 0xFF, 0xFF)
  // Inner red dot
  fillCircle(px, size, cx, cy, size*0.24, 0xDC, 0x26, 0x26)

  // "A" text big
  const scale = Math.max(1, Math.round(size / 48) + 1)
  const charW = (5 + 1) * scale
  const totalW = charW - scale
  const textY = Math.round(cy - 3*scale)
  drawText(px, size, ['A'], totalW, textY, scale, 0xFF, 0xFF, 0xFF)
}

// ── Output paths ────────────────────────────────────────────────────────────
const ROOT   = __dirname
const FLAVORS = [
  { flavor: 'user',  drawFn: drawUser  },
  { flavor: 'admin', drawFn: drawAdmin },
]
const SIZES = [
  { density: 'mipmap-mdpi',    size: 48  },
  { density: 'mipmap-hdpi',    size: 72  },
  { density: 'mipmap-xhdpi',   size: 96  },
  { density: 'mipmap-xxhdpi',  size: 144 },
  { density: 'mipmap-xxxhdpi', size: 192 },
]

for (const { flavor, drawFn } of FLAVORS) {
  for (const { density, size } of SIZES) {
    const dir = path.join(ROOT, 'android', 'app', 'src', flavor, 'res', density)
    fs.mkdirSync(dir, { recursive: true })
    const png = makePNG(size, drawFn)
    const file = path.join(dir, 'ic_launcher.png')
    const fileRound = path.join(dir, 'ic_launcher_round.png')
    const fileForeground = path.join(dir, 'ic_launcher_foreground.png')
    fs.writeFileSync(file, png)
    fs.writeFileSync(fileRound, png)
    fs.writeFileSync(fileForeground, png)
    console.log(`  ✓ ${flavor} ${density} (${size}x${size})`)
  }
}

console.log('\nBarcha ikonkalar yaratildi!')
