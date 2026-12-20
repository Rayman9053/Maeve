// An unofficial fan theme. Clawd is Anthropic's mascot; this is our own drawing of it, and the theme
// is not made by or affiliated with Anthropic.
// Clawd DJ Live. Pixel Clawd, in a mirrored visor and headphones, plays a set behind a neon booth at
// a club on the edge of a synthwave city: a striped sun going down behind the decks, towers with
// their windows lit, slow lasers sweeping the haze, a grid floor running toward you, and a crowd
// bobbing to the beat. The records spin, the levels on the front of the booth dance, notes drift up
// off the decks, and every eight beats Clawd throws a claw in the air. A press anywhere makes it
// throw both up, and the pointer lights the windows near it.
// One picture, no buffers. Everything is worked out on a grid of big square pixels, 180 of them up
// the window whatever its size, layer over layer from the back. Nothing flashes: every light that
// moves keeps to two beats a second or slower, and the beat moves shapes, not brightness.
import { abs, clamp, cos, floor, fract, max, min, mix, picture, pointers, shader, sin, size, still, time, vec4 } from 'claude-code/shader'

const hash = (x: number, y: number) => {
  const a = fract(x * 0.1031)
  const b = fract(y * 0.1031)
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33)
  return fract((a + b + 2 * d) * (a + d))
}

// All of this is in the scene's own big pixels: the beat, where the floor meets the sky, the top of
// the booth, and where Clawd stands, as a share of the window, clear of the chat and of a panel
// at the right.
const BEATS = 2
const HORIZON = 70
const TABLE = 56
const PLACE = 0.755

const pace = () => 1 - 0.8 * still
const arc = (q: number) => 4 * q * (1 - q)

const club = picture((p): vec4 => {
  const unit = size.y / 180
  const x = floor(p.point.x / unit)
  const y = floor(p.point.y / unit)
  const wide = floor(size.x / unit)
  const now = time * pace()
  const beat = now * BEATS
  const count = floor(beat)
  const phase = beat - count
  // Keep the whole booth in the window when it is narrow.
  const seat = max(min(floor(wide * PLACE), wide - 48), 48)
  const check = (x + y) % 2

  // The pointer lights the windows near it, and a press is a cheer.
  let near = 0
  let cheer = 0
  for (const finger of pointers) {
    const dx = x - finger.at.x / unit
    const dy = y - finger.at.y / unit
    near = max(near, clamp(1 - finger.gone * 2, 0, 1) * clamp(1 - (dx * dx + dy * dy) / 1500, 0, 1))
    cheer = max(cheer, finger.down * (finger.age < 1 ? 1 : 0))
  }

  // The sky, in bands with a checkered edge between one and the next, and stars high up.
  const sky = clamp((y - HORIZON) / 105, 0, 1) * 8
  const up = (floor(sky) + (fract(sky) > 0.9 ? check : 0)) / 8
  let r = mix(0.52, 0.05, min(up * 1.35, 1))
  let g = mix(0.11, 0.03, min(up * 1.35, 1))
  let b = mix(0.42, 0.17, up)
  const starry = hash(x + 0.5, y + 0.5)
  const star = starry > 0.996 && y > 120 ? 0.42 + 0.3 * sin(now * 1.5 + starry * 9000) : 0
  r += star
  g += star
  b += star * 0.9

  // The sun going down behind the decks, striped toward its foot, the stripes sinking slowly.
  const sx = x - seat
  const sy = y - HORIZON + 2
  const sun = sx * sx + sy * sy
  if (y >= HORIZON && sun < 1764) {
    const high = clamp(sy / 42, 0, 1)
    const low = 1 - high
    const cut = low > 0.42 && fract((y + now * 1.6) / 6) < (low - 0.42) * 1.15 ? 1 : 0
    if (cut < 0.5) {
      r = mix(1, 1, high)
      g = mix(0.3, 0.82, high)
      b = mix(0.55, 0.36, high)
    }
  } else if (y >= HORIZON && sun < 2600 && (sun < 2150 || check > 0.5)) {
    r += 0.09
    g += 0.025
    b += 0.06
  }

  // Towers along the edge of the city, in front of the sun, with their windows lit.
  const ti = floor(x / 13)
  const tl = x - ti * 13
  const top = HORIZON + 6 + floor(30 * hash(ti + 0.5, 3.5) * hash(ti + 7.5, 9.5) + 6 * hash(ti + 1.5, 1.5))
  if (y >= HORIZON && y < top && tl > 0) {
    r = 0.09
    g = 0.035
    b = 0.17
    const lit = tl % 3 === 1 && y % 3 === 1 && y < top - 2 && hash(x + 0.5, y + 40.5) > 0.7 - near * 0.6 ? 1 : 0
    if (lit > 0.5) {
      const cool = hash(x + 3.5, y + 1.5) > 0.6 ? 1 : 0
      r = mix(0.95, 0.3, cool)
      g = mix(0.45, 0.85, cool)
      b = mix(0.7, 0.95, cool)
    }
    if (y === top - 1) {
      r = 0.2
      g = 0.07
      b = 0.3
    }
  }

  // Lasers from two heads up in the rig, three beams each, sweeping slowly through the haze.
  if (y > HORIZON - 1) {
    for (const side of [-1, 1]) {
      const ex = seat + side * 34
      const ey = 182
      const base = 0.5 * sin(now * 0.32 + side * 1.3) - side * 0.28
      const fade = clamp(1 - (ey - y) / 150, 0, 1)
      for (const k of [-1, 0, 1]) {
        const a = base + k * 0.34
        const off = abs((x - ex) * cos(a) + (y - ey) * sin(a))
        const beam = off < 0.55 ? 0.5 : off < 1.6 && check > 0.5 ? 0.12 : 0
        r += beam * fade * (side < 0 ? 0.3 : 1)
        g += beam * fade * (side < 0 ? 0.95 : 0.35)
        b += beam * fade * (side < 0 ? 1 : 0.9)
      }
    }
  }

  // The floor: a neon grid running toward you from the foot of the sun, glowing at the horizon.
  if (y < HORIZON) {
    const h = HORIZON - y
    const lift = clamp(1 - h / 26, 0, 1)
    r = mix(0.05, 0.22, lift * lift)
    g = mix(0.02, 0.05, lift * lift)
    b = mix(0.12, 0.28, lift * lift)
    // Lines a step apart on the floor itself, so they close up toward the horizon, and fade there.
    const across = floor(26 / h + now * 0.45) !== floor(26 / (h + 1) + now * 0.45) ? clamp((h - 6) / 10, 0, 1) : 0
    // Each line running toward the sun is drawn as wide as one screen pixel of it, however it slants.
    const u = ((x - seat) * 4.5) / h
    const width = 4.5 / h + abs(((x - seat) * 4.5) / (h * h))
    const along = abs(fract(u + 0.5) - 0.5) < width * 0.5 ? clamp((h - 10) / 14, 0, 1) * clamp((12 - abs(u)) / 4, 0, 1) : 0
    const line = max(across, along) * 0.65
    r = mix(r, 0.95, line)
    g = mix(g, 0.22, line)
    b = mix(b, 0.8, line)
    if (h < 3) {
      r = 1
      g = 0.45
      b = 0.85
    }
  }

  // Clawd, behind the booth, on its own grid of three scene pixels to a cell, 0 at its middle and at
  // the top of the booth. It bobs down a pixel on every beat.
  const bob = phase < 0.22 ? 1 : 0
  const cx = floor((x - seat + 1) / 3)
  const row = floor((y - TABLE + bob) / 3)
  const bar = count % 8
  const pump = cheer > 0.5 || bar === 6 || bar === 7 ? 1 : 0
  const both = cheer > 0.5 ? 1 : 0
  const scratch = phase < 0.5 ? 0 : 1
  if (row >= 0 && row < 14 && abs(cx + 0.5) < 13) {
    const trunk = row < 10 && cx >= -5 && cx < 5 ? 1 : 0
    // The right claw works the record on the right deck; the left one rides the mixer, or goes up.
    const right = (row === 3 || row === 4) && cx >= 5 && cx < 9 + scratch ? 1 : 0
    const rightUp = both > 0.5 && (cx === 7 || cx === 8) && row >= 4 && row < 13 ? 1 : 0
    const left = (row === 3 || row === 4) && (pump < 0.5 ? cx >= -8 && cx < -5 : cx >= -9 && cx < -5) ? 1 : 0
    const leftUp = pump > 0.5 && (cx === -9 || cx === -8) && row >= 4 && row < 13 ? 1 : 0
    const rightOut = both > 0.5 && (row === 3 || row === 4) && cx >= 5 && cx < 9 ? 1 : 0
    const claw = both > 0.5 ? left + leftUp + rightOut + rightUp + trunk : right + left + leftUp + trunk
    if (claw > 0.5) {
      const shade = row < 2 ? 1 : 0
      r = mix(0.851, 0.768, shade)
      g = mix(0.467, 0.392, shade)
      b = mix(0.341, 0.247, shade)
    }
    // A mirrored visor right across the face, cyan to pink, with a glint that runs along it.
    if ((row === 6 || row === 7) && cx >= -5 && cx < 5) {
      const across = (cx + 5) / 10
      const glint = abs(across - fract(now * 0.22) * 1.6 + 0.3) < 0.08 ? 1 : 0
      const lens = row === 7 ? 1 : 0.55
      r = mix(0.12, 0.95, across) * lens * 0.7 + 0.06 + glint * 0.6
      g = mix(0.85, 0.28, across) * lens * 0.7 + 0.04 + glint * 0.6
      b = mix(0.95, 0.75, across) * lens * 0.7 + 0.1 + glint * 0.5
    }
    // Headphones: a band over the top, and a cup on each side with a light in it.
    const band = (row === 10 && cx >= -5 && cx < 5) || (row === 9 && (cx === -6 || cx === 5))
    const cup = row >= 5 && row < 9 && (cx === -7 || cx === -6 || cx === 5 || cx === 6)
    if (band || cup) {
      const led = cup && row === 7 && (cx === -7 || cx === 6) ? 1 : 0
      r = mix(0.16, 0.3, led)
      g = mix(0.14, 0.95, led)
      b = mix(0.22, 1, led)
      if (band && row === 10) {
        r = 0.26
        g = 0.24
        b = 0.36
      }
    }
  }

  // Notes drifting up off the decks, one leaving every second or so.
  for (const n of [0, 1, 2, 3]) {
    const t = fract(now * 0.2 + n * 0.25)
    const nx = floor(seat + (n % 2 === 0 ? -30 : 30) + sin(t * 7 + n) * 4)
    const ny = floor(TABLE + 10 + t * 56)
    const lx = x - nx
    const ly = y - ny
    const head = (lx === 0 || lx === 1) && (ly === 0 || ly === 1)
    const stem = lx === 2 && ly >= 0 && ly < 6
    const flag = (lx === 3 && ly === 5) || (lx === 4 && ly === 4)
    if (head || stem || flag) {
      const fade = 1 - t
      r = mix(r, n % 2 === 0 ? 0.4 : 1, fade)
      g = mix(g, n % 2 === 0 ? 0.95 : 0.5, fade)
      b = mix(b, n % 2 === 0 ? 1 : 0.85, fade)
    }
  }

  // The booth: a deck on each side and a mixer between, on a table with a neon edge.
  const bx = x - seat
  if (abs(bx + 0.5) < 46) {
    // Two decks, each a body and a record seen from just above, the record turning.
    for (const side of [-1, 1]) {
      const dx = bx - side * 26
      if (abs(dx + 0.5) < 15 && y >= TABLE && y < TABLE + 3) {
        r = 0.42
        g = 0.42
        b = 0.55
        if (y === TABLE + 2) {
          r = 0.6
          g = 0.6
          b = 0.72
        }
      }
      const ry = y - TABLE - 4
      const disc = (dx * dx) / 132 + (ry * ry) / 4
      if (disc < 1) {
        const ring = disc > 0.5 && disc < 0.62 ? 1 : 0
        const label = disc < 0.13 ? 1 : 0
        r = label > 0.5 ? (side < 0 ? 0.3 : 0.95) : 0.05 + ring * 0.08
        g = label > 0.5 ? (side < 0 ? 0.9 : 0.3) : 0.04 + ring * 0.07
        b = label > 0.5 ? (side < 0 ? 0.95 : 0.75) : 0.09 + ring * 0.12
        const turn = now * 3.4 * side
        const mx = floor(cos(turn) * 8)
        const my = floor(sin(turn) * 1.6)
        if (abs(dx - mx) < 1.5 && abs(ry - my) < 1) {
          r = 0.85
          g = 0.85
          b = 0.95
        }
      }
    }
    // The mixer: knobs that take turns lighting on the beat, and a crossfader that slides.
    if (abs(bx + 0.5) < 8 && y >= TABLE && y < TABLE + 5) {
      r = 0.2
      g = 0.18
      b = 0.3
      const knob = y === TABLE + 3 && (bx === -5 || bx === -2 || bx === 1 || bx === 4)
      if (knob) {
        const which = floor((bx + 5) / 3)
        const on = which === count % 4 ? 1 : 0
        r = mix(0.5, 1, on)
        g = mix(0.45, 0.4, on)
        b = mix(0.6, 0.85, on)
      }
      if (y === TABLE + 1 && bx === floor(sin(now * 0.9) * 5)) {
        r = 0.9
        g = 0.9
        b = 1
      }
    }
    // The table top and its neon edge.
    if (y === TABLE - 1 || y === TABLE - 2) {
      r = y === TABLE - 1 ? 0.35 : 0.22
      g = y === TABLE - 1 ? 0.92 : 0.2
      b = y === TABLE - 1 ? 1 : 0.34
    }
    // The front, with levels that dance to the beat, and a pink strip along its foot.
    if (y < TABLE - 2 && y >= 18) {
      r = 0.08
      g = 0.05
      b = 0.15
      const col = floor((bx + 36) / 4)
      const inCol = bx >= -36 && bx < 36 && (bx + 36) % 4 < 3
      const fill = 0.25 + 0.6 * abs(sin(beat * 1.5708 + col * 0.8)) * (0.75 + 0.25 * sin(beat * 0.39 + col))
      const level = floor(fill * 14)
      const seg = floor((y - 23) / 2)
      if (inCol && y >= 23 && (y - 23) % 2 === 0 && seg < level) {
        const hot = seg / 14
        r = mix(0.3, 1, hot)
        g = mix(0.95, 0.35, hot)
        b = mix(1, 0.8, hot)
      } else if (inCol && y >= 23 && (y - 23) % 2 === 0 && seg < 14) {
        r = 0.12
        g = 0.09
        b = 0.21
      }
      if (y < 20) {
        r = 1
        g = 0.4
        b = 0.82
      }
    }
  }

  // The crowd in front, dark against the floor, heads bobbing each to its own beat, some with a
  // hand up.
  const pi = floor((x + 4) / 12)
  const pl = x + 4 - pi * 12 - 6
  const who = hash(pi + 0.5, 17.5)
  const nod = fract(beat + who) < 0.3 ? 1 : 0
  const tall = floor(who * 4)
  const hy = 12 + tall - nod
  const hx = pl
  const headOn = hx * hx + (y - hy) * (y - hy) < 13
  const shoulders = y < hy - 3 && abs(pl) < 6
  const wave = who > 0.62 && (pl === 4 || pl === 5) && y < hy + 12 - nod * 2 && y > hy - 4
  if (headOn || shoulders || wave) {
    r = 0.035
    g = 0.015
    b = 0.07
    // Lit from the stage: a pink rim along the top of each head and raised hand.
    const above = hx * hx + (y + 1 - hy) * (y + 1 - hy) < 13
    if ((headOn && !above) || (wave && y === hy + 11 - nod * 2)) {
      r = 0.5
      g = 0.14
      b = 0.46
    }
  }

  // A little darker toward the corners.
  const ex = x / wide - 0.5
  const ey = y / 180 - 0.5
  const edge = clamp(1.05 - 0.8 * (ex * ex + ey * ey), 0, 1)
  return vec4(r * edge, g * edge, b * edge, 1)
})

export default shader({ fps: 30, passes: [club] })
