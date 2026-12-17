// ASCII wallpapers: Japanese scenes painted in small character tiles.
// Each tile is a 5x5 colored square on a 6-unit grid with a glyph over it.

const W = 480
const H = 270
const C = 6 // grid cell
const T = 5 // tile inside a cell
const GLYPHS = '%$tXS#*+@x'

function rng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** art lines from a function of (col, row) -> char, or ' ' for none */
function grid(cols, rows, fn) {
  const out = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) line += fn(c, r) || ' '
    out.push(line)
  }
  return out
}

function disc(radius, fn) {
  const size = radius * 2 + 1
  return grid(size, size, (c, r) => {
    const dx = c - radius
    const dy = r - radius
    return dx * dx + dy * dy <= radius * radius + radius * 0.6 ? fn(dx, dy) : ' '
  })
}

class Painter {
  constructor(seed, isThumb, prefix) {
    this.prefix = prefix
    this.rand = rng(seed)
    this.isThumb = isThumb
    this.pats = new Map()
  }

  pat(hex) {
    const id = this.prefix + 'p' + hex.slice(1)
    this.pats.set(id, hex)
    return id
  }

  /** a sprite at grid (col, row): one path per color, glyph rows over it */
  sprite(art, pal, col, row, opts = {}) {
    const { glyph = true, cls = '', style = '' } = opts
    const byColor = new Map()
    const texts = []
    art.forEach((line, r) => {
      let c = 0
      while (c < line.length) {
        const hex = pal[line[c]]
        if (!hex) {
          c++
          continue
        }
        let e = c
        while (e < line.length && line[e] === line[c]) e++
        const x = (col + c) * C
        const y = (row + r) * C
        const w = (e - c) * C
        byColor.set(hex, (byColor.get(hex) || '') + `M${x} ${y}h${w}v${C}h-${w}z`)
        c = e
      }
      if (glyph && !this.isThumb) {
        let s = ''
        let first = -1
        for (let i = 0; i < line.length; i++) {
          if (pal[line[i]]) {
            if (first < 0) first = i
            s += GLYPHS[Math.floor(this.rand() * GLYPHS.length)]
          } else if (first >= 0) {
            s += ' '
          }
        }
        s = s.replace(/ +$/, '')
        if (first >= 0 && s.length > 0) {
          const x = ((col + first) * C + 1.1).toFixed(1)
          const y = ((row + r) * C + 4.3).toFixed(1)
          texts.push(`<text x="${x}" y="${y}" textLength="${s.length * C}" lengthAdjust="spacing">${s}</text>`)
        }
      }
    })
    let body = ''
    for (const [hex, d] of byColor) body += `<path d="${d}" fill="url(#${this.pat(hex)})"/>`
    if (texts.length) body += `<g class="gl">${texts.join('')}</g>`
    const a = cls ? ` class="${cls}"` : ''
    const b = style && !this.isThumb ? ` style="${style}"` : ''
    return `<g${a}${b}>${body}</g>`
  }

  defs(extra = '') {
    let out = ''
    for (const [id, hex] of this.pats) {
      out += `<pattern id="${id}" width="${C}" height="${C}" patternUnits="userSpaceOnUse"><rect width="${T}" height="${T}" fill="${hex}"/></pattern>`
    }
    return `<defs>${out}${extra}</defs>`
  }
}

const gradient = (id, stops) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
    .map((s, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${s}"/>`)
    .join('')}</linearGradient>`

const dotGrid = (id, color) =>
  `<pattern id="${id}" width="${C}" height="${C}" patternUnits="userSpaceOnUse"><rect x="2.5" y="2.5" width="1" height="1" fill="${color}"/></pattern>`

const COMMON_CSS = `.gl{font-family:monospace;font-size:4.6px;fill:#00000066}
.fall{animation-name:fall;animation-iteration-count:infinite}
.drift{animation-name:drift;animation-iteration-count:infinite;animation-timing-function:linear}
.swimL{animation-name:swimL;animation-iteration-count:infinite}
.swimR{animation-name:swimR;animation-iteration-count:infinite}
.tw{animation:tw 5s ease-in-out infinite}
@keyframes fall{from{transform:translate(0px,-300px)}to{transform:translate(-90px,40px)}}
@keyframes drift{from{transform:translateX(-240px)}to{transform:translateX(520px)}}
@keyframes swimL{from{transform:translateX(560px)}to{transform:translateX(-160px)}}
@keyframes swimR{from{transform:translateX(-160px)}to{transform:translateX(560px)}}
@keyframes tw{0%,100%{opacity:1}50%{opacity:0.3}}`

function wrap(p, bgStops, dot, css, body, extraDefs = '') {
  const style = p.isThumb ? '' : `<style>${COMMON_CSS}\n${css}</style>`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">` +
    style +
    p.defs(gradient(p.prefix + 'bg', bgStops) + dotGrid(p.prefix + 'dg', dot) + extraDefs) +
    `<rect width="${W}" height="${H}" fill="url(#${p.prefix}bg)"/><rect width="${W}" height="${H}" fill="url(#${p.prefix}dg)"/>` +
    body +
    `</svg>`
  )
}

/** an animated sprite: steps keep the motion pixel-sized */
function anim(dur, delay, stepsPerSec = 2) {
  return `animation-duration:${dur}s;animation-delay:${-delay}s;animation-timing-function:steps(${Math.round(dur * stepsPerSec)})`
}

function petals(p, n, colors, seed) {
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < n; i++) {
    const col = 4 + Math.floor(r() * 76)
    const row = 2 + Math.floor(r() * 40)
    const dur = 16 + Math.floor(r() * 14)
    const art = r() > 0.6 ? ['ab', ' a'] : ['a']
    const pal = { a: colors[i % colors.length], b: colors[(i + 1) % colors.length] }
    out += p.sprite(art, pal, col, row, { cls: 'fall', style: anim(dur, Math.floor(r() * dur)) })
  }
  return out
}

function cloud(p, len, color, edge, col, row, dur, delay) {
  const art = [
    ' '.repeat(Math.floor(len * 0.25)) + 'e'.repeat(Math.floor(len * 0.4)),
    ' '.repeat(Math.floor(len * 0.1)) + 'c'.repeat(Math.floor(len * 0.8)),
    'c'.repeat(len),
  ]
  return p.sprite(art, { c: color, e: edge }, col, row, {
    cls: 'drift',
    style: `animation-duration:${dur}s;animation-delay:${-delay}s`,
  })
}

// ---------------------------------------------------------------- scenes

function fuji(isThumb) {
  const p = new Painter(11, isThumb, 'fuji-')
  const sun = disc(8, (dx, dy) => (dy > 1 && dy % 3 === 0 ? ' ' : dy < -3 ? 'a' : dy < 2 ? 'b' : 'c'))
  const peak = 15
  const base = 45
  const center = 24
  const mountain = grid(50, base - peak, (c, r) => {
    const t = r / (base - peak)
    const half = Math.round(3 + 22 * Math.pow(t, 1.1))
    const dx = c - center
    if (Math.abs(dx) > half) return ' '
    const snowHalf = t < 0.3 ? half - (t > 0.17 ? (r % 2) + ((r >> 1) % 2) : 0) : -1
    if (Math.abs(dx) <= snowHalf) return dx < 0 ? 's' : 'S'
    return dx < 0 ? 'm' : 'n'
  })
  const hills = grid(80, 8, (c, r) => (r >= 3 + Math.round(2 * Math.sin(c / 5) + Math.sin(c / 2.3)) ? 'h' : ' '))
  const body =
    p.sprite(sun, { a: '#ffc46b', b: '#ff8a5c', c: '#f2506a' }, 52, 14) +
    cloud(p, 26, '#6e3558', '#8a4466', 10, 8, 95, 20) +
    cloud(p, 18, '#6e3558', '#8a4466', 40, 20, 120, 80) +
    cloud(p, 32, '#5a2c4f', '#7a3d60', 0, 30, 140, 10) +
    p.sprite(mountain, { m: '#3a2757', n: '#2a1c44', s: '#f6ecff', S: '#c9bde6' }, 4, peak) +
    p.sprite(hills, { h: '#140d24' }, 0, 37) +
    petals(p, 18, ['#ffb7c9', '#ff9ab5'], 5)
  return wrap(p, ['#120c26', '#2d1844', '#6a2a4f', '#b4483f'], '#ffffff14', '', body)
}

function sakura(isThumb) {
  const p = new Painter(23, isThumb, 'sakura-')
  const r = rng(9)
  // a branch reaching in from the top left, and one from the right
  const branch = (len, slope, wiggle) =>
    grid(len, 18, (c, row) => {
      const y = Math.round(c * slope + Math.sin(c / wiggle) * 1.5)
      return row === y || (c < len * 0.4 && row === y + 1) ? 'w' : ' '
    })
  const blossom = rad =>
    disc(rad, () => {
      const v = r()
      return v < 0.35 ? 'a' : v < 0.65 ? 'b' : v < 0.9 ? 'c' : 'd'
    })
  const pink = { a: '#f7a8bf', b: '#f48fb0', c: '#fcd1dc', d: '#ffffff' }
  let flowers = ''
  const spots = [
    [8, 2, 3], [18, 4, 2], [27, 7, 3], [36, 10, 2], [14, 8, 2], [44, 12, 2],
    [62, 1, 3], [70, 5, 2], [56, 6, 2], [75, 10, 2],
  ]
  for (const [c, row, rad] of spots) flowers += p.sprite(blossom(rad), pink, c - rad, row - rad + 1)
  const far = grid(40, 9, (c, row) => {
    const half = Math.round(2 + row * 2.2)
    const dx = c - 20
    if (Math.abs(dx) > half) return ' '
    return row < 3 ? 's' : 'm'
  })
  const body =
    p.sprite(far, { m: '#c4cde6', s: '#ffffff' }, 38, 36, { glyph: false }) +
    p.sprite(branch(48, 0.25, 4), { w: '#6b4148' }, 0, 2) +
    p.sprite(branch(26, -0.2, 3).map(l => l.split('').reverse().join('')), { w: '#6b4148' }, 54, 1) +
    flowers +
    petals(p, 26, ['#f48fb0', '#f7a8bf', '#fcd1dc'], 17)
  return wrap(p, ['#fff8f3', '#fde8ea', '#f8d6de'], '#8a3a5a14', '.gl{fill:#5a1a3044}', body)
}

function koi(isThumb) {
  const p = new Painter(37, isThumb, 'koi-')
  const fishL = ['    oowo     ', '  oowwooooo ff', ' eowwwoooooffff', '  ooooowwoo ff', '    oowo     ']
  const fishR = fishL.map(l => l.padEnd(15, ' ').split('').reverse().join(''))
  const pad = (rad, flower) =>
    disc(rad, (dx, dy) => (dx > 0 && Math.abs(dy) <= Math.abs(dx) / 3 ? ' ' : flower && dx === -1 && dy === -1 ? 'f' : (dx + dy) % 3 === 0 ? 'l' : 'g'))
  const padPal = { g: '#4f9a4a', l: '#6bb25a', f: '#ff9ec0' }
  const r = rng(4)
  let light = ''
  for (let i = 0; i < 30; i++) {
    light += p.sprite(['ll'], { l: '#1d6460' }, Math.floor(r() * 78), Math.floor(r() * 45), { glyph: false, cls: 'tw', style: `animation-delay:${-(i % 5)}s` })
  }
  const body =
    light +
    p.sprite(pad(4, true), padPal, 4, 30) +
    p.sprite(pad(3, false), padPal, 66, 4) +
    p.sprite(pad(5, true), padPal, 62, 30) +
    p.sprite(pad(2, false), padPal, 20, 6) +
    p.sprite(fishL, { o: '#f07a2c', w: '#fff3e6', e: '#1a1a1a', f: '#f5a25c' }, 0, 12, { cls: 'swimL', style: anim(48, 5) }) +
    p.sprite(fishR, { o: '#e23b3b', w: '#ffffff', e: '#1a1a1a', f: '#ffd0c8' }, 0, 24, { cls: 'swimR', style: anim(60, 30) }) +
    p.sprite(fishL, { o: '#f2c14e', w: '#fff8de', e: '#1a1a1a', f: '#f7d98a' }, 0, 37, { cls: 'swimL', style: anim(70, 50) })
  return wrap(p, ['#0e3a3d', '#13504c', '#1a5e54'], '#ffffff12', '', body)
}

function hotaru(isThumb) {
  const p = new Painter(41, isThumb, 'hotaru-')
  const r = rng(12)
  const grass = grid(80, 9, (c, row) => {
    const h = 2 + Math.floor(Math.abs(Math.sin(c * 1.7) * 4 + Math.sin(c * 0.37) * 3))
    if (row < 9 - h) return ' '
    return (c + row) % 4 === 0 ? 'b' : 'a'
  })
  let flies = ''
  for (let i = 0; i < 16; i++) {
    const col = 3 + Math.floor(r() * 74)
    const row = 3 + Math.floor(r() * 32)
    const x = col * C + 2.5
    const y = row * C + 2.5
    const blink = (4 + r() * 4).toFixed(1)
    const float = (9 + r() * 8).toFixed(1)
    const style = isThumb ? '' : ` style="animation-duration:${blink}s,${float}s;animation-delay:${(-r() * 8).toFixed(1)}s,${(-r() * 8).toFixed(1)}s"`
    flies +=
      `<g class="ff"${style}><circle cx="${x}" cy="${y}" r="16" fill="url(#hotaru-glow)"/>` +
      p.sprite(['y'], { y: '#eef57a' }, col, row) +
      `</g>`
  }
  const glow = `<radialGradient id="hotaru-glow"><stop offset="0" stop-color="#d9f06a" stop-opacity="0.45"/><stop offset="1" stop-color="#d9f06a" stop-opacity="0"/></radialGradient>`
  const css = `.ff{animation-name:blink,hover;animation-iteration-count:infinite;animation-timing-function:ease-in-out;animation-direction:alternate}
@keyframes blink{from{opacity:1}to{opacity:0.2}}
@keyframes hover{from{transform:translate(0px,0px)}to{transform:translate(18px,-12px)}}`
  const body = flies + p.sprite(grass, { a: '#2f6b3a', b: '#3f8a46' }, 0, 36)
  return wrap(p, ['#040b08', '#081a12', '#0e2a1a'], '#ffffff10', css, body, glow)
}

function tsuki(isThumb) {
  const p = new Painter(53, isThumb, 'tsuki-')
  const r = rng(21)
  const moon = disc(7, (dx, dy) => {
    const ox = dx - 3
    const oy = dy + 2
    if (ox * ox + oy * oy <= 34) return ' '
    return dx < -3 ? 'a' : 'b'
  })
  let stars = ''
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(r() * W)
    const y = Math.floor(r() * 200)
    stars += `<rect class="tw" x="${x}" y="${y}" width="1" height="1" fill="#ffffff" style="animation-delay:${-(i % 7) * 0.7}s"/>`
  }
  const pagoda = [
    '      t      ',
    '      t      ',
    '   rrrrrrr   ',
    ' rrrrrrrrrrr ',
    '    kkkkk    ',
    '  rrrrrrrrr  ',
    'rrrrrrrrrrrrr',
    '    kkkkk    ',
    '    kkkkk    ',
    ' rrrrrrrrrrr ',
    'rrrrrrrrrrrrr',
    '   kkkkkkk   ',
    '   kk   kk   ',
    '   kk   kk   ',
  ]
  const body =
    stars +
    p.sprite(moon, { a: '#f1e3ad', b: '#d8c48a' }, 60, 4) +
    cloud(p, 30, '#2c3f8a', '#3a52a8', 6, 7, 110, 30) +
    cloud(p, 22, '#2c3f8a', '#3a52a8', 50, 20, 140, 90) +
    cloud(p, 34, '#24357a', '#30479a', 20, 31, 160, 60) +
    p.sprite(pagoda, { t: '#4a559a', r: '#26306e', k: '#1a2156' }, 4, 31)
  return wrap(p, ['#080c24', '#111845', '#1c2762'], '#ffffff12', '', body)
}

function lentera(isThumb) {
  const p = new Painter(67, isThumb, 'lentera-')
  const lamp = [
    '  kkk  ',
    ' rrrrr ',
    'rrdrdrr',
    'rryyyrr',
    'rryyyrr',
    'rrdrdrr',
    'rrrrrrr',
    ' rrrrr ',
    '  kkk  ',
    '   y   ',
  ]
  const pal = { k: '#3a2424', r: '#e0443a', d: '#b02f2c', y: '#f5c96a' }
  const hangs = [6, 18, 31, 44, 57, 70]
  let rope = 'M0 30'
  let lamps = ''
  hangs.forEach((col, i) => {
    const drop = 5 + Math.round(3 * Math.sin(i * 1.3))
    const x = col * C + 21
    const y = 30 + drop * 4
    rope += ` Q${x - 30} ${y + 10} ${x} ${y}`
    const top = Math.round(y / C) + 1
    const glowY = (top + 5) * C
    const swing = (4 + (i % 3)).toFixed(1)
    lamps +=
      `<g class="sw" style="animation-duration:${swing}s;animation-delay:${-i * 0.9}s;transform-origin:${x}px ${y}px">` +
      `<line x1="${x}" y1="${y}" x2="${x}" y2="${top * C}" stroke="#5a4040" stroke-width="1"/>` +
      `<circle cx="${x}" cy="${glowY}" r="34" fill="url(#lentera-glow)"/>` +
      p.sprite(lamp, pal, col, top) +
      `</g>`
  })
  rope += ` Q${W - 20} 60 ${W} 30`
  const roofs = grid(80, 7, (c, row) => {
    const peak = (c % 20) < 10 ? c % 20 : 20 - (c % 20)
    return row >= 6 - Math.floor(peak / 2) ? 'k' : ' '
  })
  const glow = `<radialGradient id="lentera-glow"><stop offset="0" stop-color="#ff7a4a" stop-opacity="0.35"/><stop offset="1" stop-color="#ff7a4a" stop-opacity="0"/></radialGradient>`
  const css = `.sw{animation-name:sway;animation-iteration-count:infinite;animation-direction:alternate;animation-timing-function:ease-in-out}
@keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}`
  const body =
    `<path d="${rope}" fill="none" stroke="#5a4040" stroke-width="1"/>` +
    lamps +
    p.sprite(roofs, { k: '#0b050a' }, 0, 38, { glyph: false }) +
    petals(p, 8, ['#f5c96a'], 3)
  return wrap(p, ['#0e060f', '#1e0d1d', '#2e1420'], '#ffffff10', css, body, glow)
}

// ---------------------------------------------------------------- capitals

function starField(n, seed, maxY) {
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * W)
    const y = Math.floor(r() * maxY)
    out += `<rect class="tw" x="${x}" y="${y}" width="1" height="1" fill="#ffffff" style="animation-delay:${-(i % 7) * 0.7}s"/>`
  }
  return out
}

/** a row of buildings across the foot, some windows lit */
function skyline(p, seed, row0, rows, body, win, density = 0.45) {
  const r = rng(seed)
  const at = []
  let c = 0
  while (c < 80) {
    const w = 3 + Math.floor(r() * 5)
    const h = Math.floor(rows * (0.3 + r() * 0.7))
    for (let i = 0; i < w; i++) at[c + i] = { h, s: c, w }
    c += w + (r() > 0.7 ? 1 : 0)
  }
  const art = grid(80, rows, (col, row) => {
    const b = at[col]
    if (!b || row < rows - b.h) return ' '
    const inner = col > b.s && col < b.s + b.w - 1 && row > rows - b.h && row % 2 === 1
    return inner && r() < density ? 'w' : 'b'
  })
  return p.sprite(art, { b: body, w: win }, 0, row0)
}

/** little lights driving along the foot */
function traffic(p, row, n, seed) {
  if (p.isThumb) return ''
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < n; i++) {
    const right = i % 2 === 0
    const dur = 26 + Math.floor(r() * 20)
    out += p.sprite([right ? 'hh' : 'tt'], { h: '#fff1a8', t: '#ff4d4d' }, 0, row + (right ? 0 : 1), {
      glyph: false,
      cls: right ? 'swimR' : 'swimL',
      style: anim(dur, Math.floor(r() * dur), 3),
    })
  }
  return out
}

function birds(p, n, seed, color) {
  if (p.isThumb) return ''
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < n; i++) {
    const dur = 60 + Math.floor(r() * 40)
    out += p.sprite(['b b', ' b '], { b: color }, 0, 4 + Math.floor(r() * 18), {
      glyph: false,
      cls: 'drift',
      style: `animation-duration:${dur}s;animation-delay:${-Math.floor(r() * dur)}s`,
    })
  }
  return out
}

function water(p, row, rows, deep, shine, seed) {
  const r = rng(seed)
  const art = grid(80, rows, () => 'd')
  let out = p.sprite(art, { d: deep }, 0, row, { glyph: false })
  for (let i = 0; i < 26; i++) {
    out += p.sprite(['ss'], { s: shine }, Math.floor(r() * 78), row + Math.floor(r() * rows), {
      glyph: false,
      cls: 'tw',
      style: `animation-delay:${-(i % 5)}s`,
    })
  }
  return out
}

function jakarta(isThumb) {
  const p = new Painter(101, isThumb, 'jakarta-')
  const rows = 36
  const monas = grid(17, rows, (c, r) => {
    const dx = c - 8
    if (r < 4) {
      // the golden flame
      const half = r === 0 ? 0 : r < 3 ? 1 : 0
      return Math.abs(dx) <= half ? (r < 2 ? 'f' : 'g') : ' '
    }
    if (r === 4) return Math.abs(dx) <= 2 ? 'c' : ' '
    if (r < 26) {
      const half = r < 12 ? 1 : 2
      if (Math.abs(dx) > half) return ' '
      return dx > 0 ? 'n' : 'm'
    }
    if (r < 29) {
      const half = 2 + (r - 26) * 2
      return Math.abs(dx) <= half ? (dx > 0 ? 'n' : 'm') : ' '
    }
    return Math.abs(dx) <= 8 ? (r % 2 ? 'k' : 'm') : ' '
  })
  const body =
    starField(30, 3, 90) +
    cloud(p, 24, '#7a3d63', '#94507a', 8, 8, 120, 40) +
    cloud(p, 18, '#7a3d63', '#94507a', 50, 14, 140, 100) +
    skyline(p, 7, 30, 13, '#1d1530', '#ffd27a') +
    p.sprite(monas, { f: '#ffcc33', g: '#ff9a1f', c: '#c9a24a', m: '#efe8da', n: '#c4bba8', k: '#9e9585' }, 31, 7) +
    `<rect x="0" y="${43 * C}" width="${W}" height="${2 * C}" fill="#120c1c"/>` +
    traffic(p, 43, 8, 5)
  return wrap(p, ['#140c2a', '#3a1c4a', '#7a3550', '#d06a48'], '#ffffff12', '', body)
}

function kualalumpur(isThumb) {
  const p = new Painter(103, isThumb, 'kl-')
  const tower = grid(9, 40, (c, r) => {
    const dx = c - 4
    const half = r < 5 ? 0 : r < 9 ? 1 : r < 13 ? 2 : r < 17 ? 3 : 4
    if (Math.abs(dx) > half) return ' '
    if (r < 5) return 'a'
    return (c + (r >> 1)) % 3 === 0 ? 'w' : c % 2 ? 'a' : 'b'
  })
  const bridge = ['kkkkkk', 'k    k']
  const body =
    starField(50, 9, 150) +
    skyline(p, 11, 31, 12, '#0f1630', '#9fd3ff', 0.35) +
    p.sprite(tower, { a: '#c9d2dc', b: '#9aa6b4', w: '#eaf6ff' }, 30, 5) +
    p.sprite(tower, { a: '#c9d2dc', b: '#9aa6b4', w: '#eaf6ff' }, 45, 5) +
    p.sprite(bridge, { k: '#7f8b9a' }, 39, 25) +
    `<rect x="0" y="${43 * C}" width="${W}" height="${2 * C}" fill="#0a0f22"/>` +
    traffic(p, 43, 8, 8)
  return wrap(p, ['#050a1e', '#0c1640', '#1d2a64'], '#ffffff12', '', body)
}

function tokyo(isThumb) {
  const p = new Painter(107, isThumb, 'tokyo-')
  const rows = 36
  const towerArt = grid(23, rows, (c, r) => {
    const dx = c - 11
    const t = r / rows
    if (r < 6) return dx === 0 ? 'r' : ' '
    let half = Math.round(0.5 + 10.5 * Math.pow(t, 1.7))
    const isDeck = (r >= 14 && r <= 16) || (r >= 8 && r <= 9)
    if (isDeck) half += 1
    if (Math.abs(dx) > half) return ' '
    // open legs at the foot
    if (r > rows - 8 && Math.abs(dx) < half - 2 - Math.floor((r - (rows - 8)) * 0.4)) return ' '
    if (isDeck) return (c + r) % 2 ? 'w' : 'y'
    return Math.floor(r / 4) % 2 ? 'r' : 'R'
  })
  const body =
    starField(40, 13, 120) +
    skyline(p, 15, 30, 13, '#141024', '#ffe08a', 0.5) +
    p.sprite(towerArt, { r: '#ff5a3c', R: '#f4efe6', w: '#fff6d8', y: '#ffd166' }, 52, 8) +
    `<rect x="0" y="${43 * C}" width="${W}" height="${2 * C}" fill="#0c0a18"/>` +
    traffic(p, 43, 10, 21)
  return wrap(p, ['#0a0a22', '#1c1640', '#3a2050'], '#ffffff12', '', body)
}

function seoul(isThumb) {
  const p = new Painter(109, isThumb, 'seoul-')
  const hill = grid(50, 14, (c, r) => (r >= Math.round(Math.pow(Math.abs(c - 25) / 25, 2) * 13) ? (c + r) % 5 === 0 ? 'l' : 'h' : ' '))
  const tower = grid(7, 24, (c, r) => {
    const dx = c - 3
    if (r < 7) return dx === 0 ? 'a' : ' '
    if (r < 10) return Math.abs(dx) <= 3 ? (r === 8 ? 'w' : 'p') : ' '
    if (r < 22) return Math.abs(dx) <= 0 ? 'a' : ' '
    return Math.abs(dx) <= 2 ? 'b' : ' '
  })
  const body =
    starField(40, 17, 110) +
    cloud(p, 22, '#6a4a82', '#8462a0', 10, 9, 130, 20) +
    p.sprite(hill, { h: '#1c3328', l: '#2a4a38' }, 16, 31) +
    p.sprite(tower, { a: '#e9e4f2', b: '#b8b0c8', p: '#e9e4f2', w: '#ffd36b' }, 38, 9) +
    skyline(p, 19, 36, 9, '#191428', '#ffcf8a', 0.5) +
    traffic(p, 43, 8, 2)
  return wrap(p, ['#120e2c', '#36245a', '#7a4a7a', '#c07a8a'], '#ffffff12', '', body)
}

function paris(isThumb) {
  const p = new Painter(113, isThumb, 'paris-')
  const rows = 38
  const eiffel = grid(31, rows, (c, r) => {
    const dx = c - 15
    const t = r / rows
    if (r < 4) return dx === 0 ? 'a' : ' '
    const half = Math.max(1, Math.round(0.6 + 15 * Math.pow(t, 2)))
    const isDeck = r === 14 || r === 26
    const h = isDeck ? half + 1 : half
    if (Math.abs(dx) > h) return ' '
    if (isDeck) return 'd'
    // legs only below the first deck, with an arch
    if (r > 26) {
      const arch = Math.round(half - 3 - Math.sqrt(Math.max(0, 9 - (rows - r) * 0.8)))
      if (Math.abs(dx) < Math.max(1, half - 3) && r > 28 && Math.abs(dx) < arch + 2) return ' '
      if (Math.abs(dx) < half - 3) return ' '
    } else if (r > 18 && Math.abs(dx) < half - 2) return ' '
    return (c + r) % 2 ? 'a' : 'b'
  })
  const body =
    cloud(p, 26, '#ffffff', '#ffffff', 4, 6, 120, 30) +
    cloud(p, 18, '#ffffff', '#ffffff', 50, 14, 150, 90) +
    birds(p, 5, 4, '#5a4a6a') +
    skyline(p, 23, 35, 8, '#cdb8c8', '#fff4dc', 0.3) +
    p.sprite(eiffel, { a: '#7a5a3a', b: '#5e4430', d: '#4a3424' }, 24, 6) +
    water(p, 43, 2, '#9fb8d8', '#ffffff', 3)
  return wrap(p, ['#9ec9ee', '#cfe0f2', '#f6dfe0', '#f8cfc0'], '#3a2a4a10', '.gl{fill:#ffffff55}', body)
}

function london(isThumb) {
  const p = new Painter(127, isThumb, 'london-')
  const tower = grid(9, 38, (c, r) => {
    const dx = c - 4
    if (r < 3) return dx === 0 ? 'g' : ' '
    if (r < 7) return Math.abs(dx) <= r - 3 ? 'g' : ' '
    if (r < 9) return Math.abs(dx) <= 4 ? 'a' : ' '
    if (r < 14) {
      const dy = r - 11
      if (Math.abs(dx) <= 4 && dx * dx + dy * dy <= 5) return dx === 0 && dy <= 0 ? 'k' : dy === 0 && dx === 1 ? 'k' : 'c'
      return Math.abs(dx) <= 4 ? 'a' : ' '
    }
    return Math.abs(dx) <= 3 ? (c % 2 ? 'a' : 'b') : ' '
  })
  const palace = grid(40, 9, (c, r) => {
    const spire = c % 6 === 0 ? 3 : 0
    if (r < 3 - spire + 3 && !(c % 6 === 0 && r >= 0)) return r >= 3 ? 'a' : ' '
    if (c % 6 === 0) return r >= 0 ? (r < 3 ? 'g' : 'a') : ' '
    return r >= 3 ? (r % 2 && c % 2 ? 'w' : 'b') : ' '
  })
  let rain = ''
  if (!isThumb) {
    const r = rng(31)
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(r() * (W + 40))
      const y = Math.floor(r() * H)
      const dur = (1.4 + r() * 0.8).toFixed(2)
      rain += `<rect class="rn" x="${x}" y="${y}" width="1" height="6" fill="#a8bcd8" style="animation-duration:${dur}s;animation-delay:${(-r() * 2).toFixed(2)}s"/>`
    }
  }
  const css = `.rn{opacity:0.45;animation-name:rain;animation-iteration-count:infinite;animation-timing-function:linear}
@keyframes rain{from{transform:translate(0px,-280px)}to{transform:translate(-30px,280px)}}`
  const body =
    cloud(p, 34, '#3a4458', '#4a5670', 0, 4, 160, 20) +
    cloud(p, 28, '#3a4458', '#4a5670', 44, 10, 180, 110) +
    p.sprite(palace, { a: '#b39a64', b: '#8e7a50', g: '#c9ad6e', w: '#ffe09a' }, 2, 33) +
    p.sprite(tower, { a: '#cfb37a', b: '#a88f5c', g: '#b89a5a', c: '#fff6d6', k: '#2a2418' }, 44, 4) +
    water(p, 42, 3, '#1c2436', '#5a6a8a', 9) +
    rain
  return wrap(p, ['#1a2030', '#2a3448', '#3c4862'], '#ffffff10', css, body)
}

function roma(isThumb) {
  const p = new Painter(131, isThumb, 'roma-')
  const cols = 52
  const rows = 17
  const colosseum = grid(cols, rows, (c, r) => {
    // the broken top falls away toward the left
    const top = c < 22 ? Math.round(5 - c * 0.23) + Math.max(0, Math.round((22 - c) * 0.3)) : 0
    const end = Math.min(c, cols - 1 - c)
    if (end < 3 && r < 3 - end) return ' '
    if (r < top) return ' '
    const shade = end < 6 ? 'b' : 'a'
    if (r < 4) return r === 2 && c % 4 === 2 ? 'd' : shade
    const tier = Math.floor((r - 4) / 4)
    const inTier = (r - 4) % 4
    if (tier < 3 && inTier > 0 && c % 3 === 1) return 'd'
    return shade
  })
  const body =
    cloud(p, 22, '#ffffff', '#ffffff', 6, 5, 130, 10) +
    cloud(p, 16, '#ffffff', '#ffffff', 46, 11, 150, 70) +
    birds(p, 6, 8, '#6a5a4a') +
    skyline(p, 37, 34, 9, '#e8c9a0', '#c47a4a', 0.25) +
    p.sprite(colosseum, { a: '#dcc69c', b: '#bfa77a', d: '#6e5a40' }, 14, 23) +
    p.sprite(grid(80, 4, () => 'g'), { g: '#a8a070' }, 0, 41, { glyph: false })
  return wrap(p, ['#7fbfe8', '#b4dcf2', '#f2e6c8'], '#3a2a1a10', '.gl{fill:#3a2a1a44}', body)
}

function kairo(isThumb) {
  const p = new Painter(137, isThumb, 'kairo-')
  const pyramid = h =>
    grid(h * 2 + 1, h, (c, r) => {
      const dx = c - h
      if (Math.abs(dx) > r + 1) return ' '
      return dx < 0 ? ((c + r) % 3 === 0 ? 'A' : 'a') : (c + r) % 3 === 0 ? 'B' : 'b'
    })
  const dunes = grid(80, 6, (c, r) => (r >= 2 + Math.round(1.6 * Math.sin(c / 7) + Math.sin(c / 3)) ? (c + r) % 4 ? 's' : 'S' : ' '))
  const sun = disc(6, (dx, dy) => (dy > 1 && dy % 3 === 0 ? ' ' : dy < -2 ? 'a' : dy < 2 ? 'b' : 'c'))
  const pal = { a: '#f0c878', A: '#e2b862', b: '#b8863e', B: '#a87a36' }
  const body =
    starField(30, 41, 80) +
    p.sprite(sun, { a: '#ffd27a', b: '#ff9a4a', c: '#f0604a' }, 58, 16) +
    birds(p, 4, 12, '#3a2030') +
    p.sprite(pyramid(16), pal, 6, 24) +
    p.sprite(pyramid(12), pal, 34, 28) +
    p.sprite(pyramid(7), pal, 58, 33) +
    p.sprite(dunes, { s: '#d8a860', S: '#c8984e' }, 0, 39)
  return wrap(p, ['#1a1236', '#4a2450', '#a04a4a', '#f0904a'], '#ffffff12', '', body)
}

export const SCENES = [
  { id: 'jakarta', name: 'Jakarta', group: 'Ibukota', build: jakarta },
  { id: 'kualalumpur', name: 'Kuala Lumpur', group: 'Ibukota', build: kualalumpur },
  { id: 'tokyo', name: 'Tokyo', group: 'Ibukota', build: tokyo },
  { id: 'seoul', name: 'Seoul', group: 'Ibukota', build: seoul },
  { id: 'paris', name: 'Paris', group: 'Ibukota', build: paris },
  { id: 'london', name: 'London', group: 'Ibukota', build: london },
  { id: 'roma', name: 'Roma', group: 'Ibukota', build: roma },
  { id: 'kairo', name: 'Kairo', group: 'Ibukota', build: kairo },
  { id: 'fuji', name: 'Fuji Senja', group: 'Nippon', build: fuji },
  { id: 'sakura', name: 'Sakura', group: 'Nippon', build: sakura },
  { id: 'koi', name: 'Kolam Koi', group: 'Nippon', build: koi },
  { id: 'hotaru', name: 'Hotaru', group: 'Nippon', build: hotaru },
  { id: 'tsuki', name: 'Tsuki', group: 'Nippon', build: tsuki },
  { id: 'lentera', name: 'Lentera', group: 'Nippon', build: lentera },
]

const cache = new Map()

/** the scene's SVG, built once; thumb is still and lighter */
export function sceneSvg(id, isThumb = false) {
  const key = id + (isThumb ? ':t' : '')
  let svg = cache.get(key)
  if (svg === undefined) {
    const scene = SCENES.find(s => s.id === id) ?? SCENES[0]
    svg = scene.build(isThumb)
    cache.set(key, svg)
  }
  return svg
}
