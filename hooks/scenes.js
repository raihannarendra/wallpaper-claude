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

export const SCENES = [
  { id: 'fuji', name: 'Fuji Senja', build: fuji },
  { id: 'sakura', name: 'Sakura', build: sakura },
  { id: 'koi', name: 'Kolam Koi', build: koi },
  { id: 'hotaru', name: 'Hotaru', build: hotaru },
  { id: 'tsuki', name: 'Tsuki', build: tsuki },
  { id: 'lentera', name: 'Lentera', build: lentera },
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
