export const voiceVariants = [
  'swell',
  'spokes',
  'waveform',
  'bars',
  'sonar',
  'woofer',
  'flame',
  'urchin',
  'strings',
  'mandala',
  'lathe',
  'cyclone',
  'chladni',
  'halo',
  'jelly',
] as const
export type VoiceVariant = (typeof voiceVariants)[number]

const TAU = Math.PI * 2
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const unit = (p: number) => Math.min(1, Math.max(0, p))
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

function spin(out: number[], yaw: number, tilt: number) {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  for (let i = 0; i < out.length; i += 4) {
    const x = out[i] * cy + out[i + 2] * sy
    const y = out[i + 1]
    const z = out[i + 2] * cy - out[i] * sy
    out[i] = x
    out[i + 1] = y * ct - z * st
    out[i + 2] = y * st + z * ct
  }
}

type Shape = (t: number, detail: number, level: number, flow: number, out: number[]) => void

const swell: Shape = (t, detail, level, flow, out) => {
  const count = Math.round(110 * detail)
  const base = 0.5 + 0.04 * Math.sin(t * 1.1) + 0.28 * level
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count
    const ring = Math.sqrt(1 - y * y)
    const x = ring * Math.cos(i * GOLDEN)
    const z = ring * Math.sin(i * GOLDEN)
    const lobe = Math.sin(x * 3 + flow * 2.1) * Math.sin(y * 3.4 - flow * 1.7)
    const r = base + (0.04 + 0.13 * level) * lobe
    out.push(x * r, y * r, z * r, 0.55 + 0.45 * unit(0.5 + 0.5 * lobe))
  }
  spin(out, t * 0.3, 0.3)
}

const spokes: Shape = (t, detail, level, flow, out) => {
  const count = Math.max(8, Math.round(20 * detail))
  for (let j = 0; j < count; j++) {
    const a = (j * TAU) / count + t * 0.1
    const band = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(j * 1.7 + flow * 3.1) * Math.sin(j * 0.9 - flow * 2.3))
    const length = 0.1 + 0.5 * level * band + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.5 + j * 0.6))
    for (let q = 0; q < 4; q++) {
      const r = 0.34 + (length * q) / 3
      out.push(r * Math.cos(a), r * Math.sin(a), 0, 1 - q / 6)
    }
  }
}

const waveform: Shape = (t, detail, level, flow, out) => {
  const count = Math.round(27 * detail)
  const lines = [
    [1, 0, 1],
    [0.6, 1.7, 0.55],
    [-0.4, 3.1, 0.35],
  ]
  lines.forEach(([gain, shift, weight], q) => {
    for (let i = 0; i < count; i++) {
      const x = ((i / (count - 1)) * 2 - 1) * 0.92
      const envelope = 1 - (x / 0.92) ** 2
      const voice = 0.6 * Math.sin(x * 7 - flow * 6 + shift) + 0.4 * Math.sin(x * 13 + flow * 9.3 + shift)
      out.push(x, envelope * gain * (0.04 * Math.sin(x * 5 - t * 2 + shift) + 0.74 * level * voice), -0.25 * q * envelope, weight)
    }
  })
}

const bars: Shape = (t, detail, level, flow, out) => {
  const columns = Math.max(5, Math.round(7 * detail))
  const rows = Math.max(3, Math.round(7 * detail))
  const step = 0.84 / rows
  for (let c = 0; c < columns; c++) {
    const x = (c - (columns - 1) / 2) * (1.75 / columns)
    const band = 0.5 + 0.5 * Math.sin(c * 2.1 + flow * 4.3) * Math.cos(c * 1.3 - flow * 2.9)
    const idle = 0.05 * (0.5 + 0.5 * Math.sin(t * 2 + c))
    const height = Math.sqrt(1 - x * x) * 0.95 * (0.12 + 0.88 * unit(level * (0.45 + 0.75 * band) + idle))
    for (let q = 0; q < rows; q++) {
      const y = (q + 0.5) * step
      if (x * x + y * y > 0.95 * 0.95) continue
      const lit = 0.06 + 0.94 * unit((height - y) / step + 0.5)
      out.push(x, y, 0, lit, x, -y, 0, lit)
    }
  }
}

const sonar: Shape = (t, detail, level, flow, out) => {
  const count = Math.round(28 * detail)
  out.push(0, 0, 0, 0.5 + 0.5 * level)
  for (let j = 0; j < 4; j++) {
    const age = (flow * 0.35 + j / 4) % 1
    const weight = unit(age * 10) * (1 - age) ** 0.8 * (0.35 + 0.65 * level)
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + j * 0.5 + t * 0.1
      const r = (0.06 + 0.86 * age) * (1 + 0.07 * level * Math.sin(6 * a + flow * 5 + j))
      out.push(r * Math.cos(a), r * Math.sin(a), 0, weight)
    }
  }
}

const woofer: Shape = (t, detail, level, flow, out) => {
  const rings = 5
  const pump = 0.3 * level * Math.sin(flow * 11) + 0.03 * Math.sin(t * 2)
  out.push(0, 0, -0.42 + pump, 0.8)
  for (let k = 0; k < rings; k++) {
    const f = k / (rings - 1)
    const r = 0.16 + 0.76 * f
    const count = Math.max(6, Math.round((8 + 22 * f) * detail))
    const weight = unit(0.4 + 0.25 * f + 0.5 * level * (1 - f))
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + k * 0.4
      out.push(r * Math.cos(a), r * Math.sin(a), (1 - f) * (pump - 0.42), weight)
    }
  }
  spin(out, 0.55 + 0.1 * Math.sin(t * 0.5), 0.25)
}

const flame: Shape = (t, detail, level, flow, out) => {
  const count = Math.round(70 * detail)
  for (let i = 0; i < count; i++) {
    const phase = (flow * (0.35 + 0.4 * hash(i)) + hash(i + 3)) % 1
    const width = 0.46 * (1 - phase) * (0.35 + phase * 2.2)
    const a = hash(i + 7) * TAU + t * 1.3 + phase * 4
    const sway = 0.08 * phase * Math.sin(t * 3 + phase * 5) * (0.3 + level)
    out.push(width * Math.sin(a) + sway, -0.8 + (0.7 + 0.95 * level) * phase, width * Math.cos(a), unit((1 - phase) ** 0.9 * (0.55 + 0.45 * level)))
  }
}

const urchin: Shape = (t, detail, level, flow, out) => {
  const count = Math.max(10, Math.round(26 * detail))
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count
    const ring = Math.sqrt(1 - y * y)
    const x = ring * Math.cos(i * GOLDEN)
    const z = ring * Math.sin(i * GOLDEN)
    const band = 0.5 + 0.5 * Math.sin(hash(i) * TAU + flow * 4) * Math.sin(hash(i + 9) * TAU - flow * 2.7)
    const length = 0.12 + 0.5 * level * band + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.6 + i))
    for (let q = 0; q < 4; q++) {
      const r = 0.3 + (length * q) / 3
      out.push(x * r, y * r, z * r, 0.5 + q / 6)
    }
  }
  spin(out, t * 0.35, 0.3)
}

const strings: Shape = (t, detail, level, flow, out) => {
  const count = Math.max(6, Math.round(15 * detail))
  for (let k = 0; k < 5; k++) {
    const x = (k - 2) * 0.3
    const half = Math.sqrt(1 - x * x) * 0.93
    const amp = 0.012 * (1 + Math.sin(t * 1.7 + k)) + 0.13 * level
    for (let i = 0; i < count; i++) {
      const s = i / (count - 1)
      const shape = Math.sin(Math.PI * s * (1 + (k % 3)))
      const swing = flow * 9 + k * 1.3
      out.push(x + amp * shape * Math.cos(swing), half * (2 * s - 1), 0.5 * amp * shape * Math.sin(swing), unit(0.45 + 0.55 * level * Math.abs(shape)))
    }
  }
}

const mandala: Shape = (t, detail, level, flow, out) => {
  const rings = [
    [0.3, 3, 14, 1],
    [0.55, 5, 24, 0.8],
    [0.78, 8, 36, 0.6],
  ]
  rings.forEach(([radius, petals, dots, weight], q) => {
    const count = Math.max(6, Math.round(dots * detail))
    const turn = (q % 2 ? -1 : 1) * (t * 0.2 + flow * 0.3)
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count
      const petal = Math.cos(petals * a)
      const r = radius * (1 + (0.03 * Math.sin(t * 1.5 + q) + 0.22 * level) * petal)
      out.push(r * Math.cos(a + turn), r * Math.sin(a + turn), 0, weight * (0.6 + 0.4 * unit(0.5 + 0.5 * petal)))
    }
  })
}

const lathe: Shape = (t, detail, level, flow, out) => {
  const rings = Math.max(5, Math.round(9 * detail))
  const count = Math.max(8, Math.round(18 * detail))
  for (let k = 0; k < rings; k++) {
    const y = ((k + 0.5) / rings) * 1.8 - 0.9
    const wave = Math.sin(y * 5 - flow * 5)
    const r = Math.sqrt(1 - y * y) * 0.6 * (1 + 0.06 * Math.sin(y * 5 - t * 1.5) + 0.54 * level * wave)
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + (k % 2 ? -1 : 1) * t * 0.4
      out.push(r * Math.cos(a), y, r * Math.sin(a), 0.5 + 0.5 * unit(0.5 + 0.5 * wave))
    }
  }
  spin(out, 0, 0.4)
}

const cyclone: Shape = (t, detail, level, flow, out) => {
  const count = Math.round(80 * detail)
  for (let i = 0; i < count; i++) {
    const f = i / count
    const r = 0.05 + (0.28 + 0.3 * level) * f ** 1.3
    const a = f * TAU * 3.5 + flow * 3
    const lean = 0.07 * f * Math.sin(t * 1.1 + f * 3) * (0.4 + 0.6 * level)
    out.push(lean + r * Math.cos(a), -0.8 + 1.5 * f, r * Math.sin(a), unit(0.35 + 0.35 * f + 0.4 * level))
  }
  spin(out, 0, 0.25)
}

const modes = [
  [1, 2, -1],
  [1, 3, 1],
  [2, 3, -1],
  [1, 2, 1],
  [2, 3, 1],
]

const chladni: Shape = (t, detail, level, flow, out) => {
  const cells = Math.max(7, Math.round(13 * detail))
  const step = 1.9 / cells
  const turn = flow * 0.25
  const blend = unit(((turn % 1) - 0.7) / 0.3)
  const mix = blend * blend * (3 - 2 * blend)
  const plate = (index: number, x: number, y: number) => {
    const [n, m, sign] = modes[index % modes.length]
    return (Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) + sign * Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y)) / 2
  }
  const spread = 0.5 - 0.36 * level + 0.03 * Math.sin(t * 1.2)
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const x = (gx - (cells - 1) / 2) * step
      const y = (gy - (cells - 1) / 2) * step
      if (x * x + y * y > 0.93 * 0.93) continue
      const index = Math.floor(turn)
      const f = plate(index, x, y) * (1 - mix) + plate(index + 1, x, y) * mix
      out.push(x, y, 0, 0.1 + 0.9 * Math.exp(-(f * f) / (spread * spread)))
    }
  }
}

const halo: Shape = (t, detail, level, flow, out) => {
  const count = Math.max(20, Math.round(64 * detail))
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count
    const voice = 0.55 * Math.sin(a * 5 + flow * 4) + 0.3 * Math.sin(a * 9 - flow * 6.1) + 0.15 * Math.sin(a * 14 + flow * 8.3)
    const r = 0.66 + 0.015 * Math.sin(a * 3 + t * 1.4) + 0.26 * level * voice
    out.push(r * Math.cos(a + t * 0.15), r * Math.sin(a + t * 0.15), 0, 0.6 + 0.4 * unit(0.5 + voice * level))
  }
}

const jelly: Shape = (t, detail, level, flow, out) => {
  const beat = Math.sin(flow * 3.2) * (0.4 + 0.6 * level)
  const wide = 0.5 * (1 + 0.22 * beat)
  const tall = 0.45 * (1 - 0.18 * beat)
  const top = 0.3 + 0.05 * Math.sin(flow * 3.2 - 1)
  out.push(0, top + tall, 0, 1)
  for (let q = 1; q <= 4; q++) {
    const open = (q / 4) * 1.65
    const count = Math.max(4, Math.round((4 + 4 * q) * detail))
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + q * 0.35
      out.push(wide * Math.sin(open) * Math.cos(a), top + tall * Math.cos(open), wide * Math.sin(open) * Math.sin(a), 0.9)
    }
  }
  const beads = Math.max(3, Math.round(6 * detail))
  for (let j = 0; j < 6; j++) {
    const a = (j * TAU) / 6
    for (let k = 0; k < beads; k++) {
      const s = (k + 1) / beads
      const r = wide * (1 - 0.35 * s) + 0.1 * s * Math.sin(s * 5 - flow * 4 + j) * (0.5 + 0.5 * level)
      out.push(r * Math.cos(a), top - s * 0.95, r * Math.sin(a), 0.75 * (1 - 0.6 * s))
    }
  }
  spin(out, t * 0.25, 0.25)
}

const shapes: Record<VoiceVariant, Shape> = {
  swell,
  spokes,
  waveform,
  bars,
  sonar,
  woofer,
  flame,
  urchin,
  strings,
  mandala,
  lathe,
  cyclone,
  chladni,
  halo,
  jelly,
}

export function voicePoints(variant: VoiceVariant, t: number, detail = 1, level = 0, flow = t): number[] {
  const out: number[] = []
  shapes[variant](t, detail, unit(level), flow, out)
  return out
}
