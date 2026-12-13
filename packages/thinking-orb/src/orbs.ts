export const orbVariants = [
  'lattice',
  'bloom',
  'ripple',
  'gather',
  'knot',
  'galaxy',
  'tesseract',
  'mobius',
  'vortex',
  'hourglass',
  'rain',
  'halftone',
  'fireflies',
  'iris',
  'fountain',
] as const
export type OrbVariant = (typeof orbVariants)[number]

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

function lattice(t: number, detail: number, out: number[]) {
  const sides = 5
  const girdle = 0.78
  const steps = Math.max(2, Math.round(6 * detail))
  const glint = Math.sin(t * 1.7)
  const dot = (x: number, y: number, z: number) => out.push(x, y, z, 0.42 + 0.58 * Math.exp(-((y - glint) ** 2) / 0.07))
  for (let i = 0; i < sides; i++) {
    const a = (i * TAU) / sides
    const b = ((i + 1) * TAU) / sides
    const ax = girdle * Math.cos(a)
    const az = girdle * Math.sin(a)
    const bx = girdle * Math.cos(b)
    const bz = girdle * Math.sin(b)
    for (let j = 0; j < steps; j++) {
      const along = j / steps
      const up = (j + 1) / (steps + 1)
      dot(ax + (bx - ax) * along, 0, az + (bz - az) * along)
      dot(ax * (1 - up), up, az * (1 - up))
      dot(ax * (1 - up), -up, az * (1 - up))
    }
  }
  dot(0, 1, 0)
  dot(0, -1, 0)
  spin(out, t * 0.8, 0.38 + 0.1 * Math.sin(t * 0.9))
}

function bloom(t: number, detail: number, out: number[]) {
  const count = Math.round(110 * detail)
  const turn = GOLDEN + 0.011 * Math.sin(t * 0.55)
  const breath = 0.93 + 0.07 * Math.sin(t * 1.3)
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt((i + 0.5) / count) * breath
    const a = i * turn + t * 0.25
    out.push(r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r) * 0.55, 0.4 + 0.6 * r)
  }
  spin(out, 0.25 * Math.sin(t * 0.6), 0.25 * Math.cos(t * 0.5))
}

function ripple(t: number, detail: number, out: number[]) {
  const rings = Math.max(3, Math.round(5 * detail))
  out.push(0, 0.3 * Math.sin(-t * 3.4), 0, 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(-t * 3.4)))
  for (let j = 1; j <= rings; j++) {
    const r = (j / rings) * 0.94
    const wave = Math.sin(r * 7 - t * 3.4)
    const count = j * 6
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + j * 0.4 + t * 0.15
      out.push(r * Math.cos(a), 0.3 * wave * (1 - r * 0.8), r * Math.sin(a), 0.35 + 0.65 * (0.5 + 0.5 * wave))
    }
  }
  spin(out, 0, 0.72)
}

function gather(t: number, detail: number, out: number[]) {
  const count = Math.round(90 * detail)
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count
    const phase = (t / 3.4 + (i / count) * 0.16) % 1
    const fall = unit((phase - 0.08) / 0.34)
    const pull = fall * fall * (3 - 2 * fall) * (1 - unit((phase - 0.52) / 0.3)) ** 3
    const radius = 1 - 0.9 * pull
    const ring = Math.sqrt(1 - y * y) * radius
    const a = i * GOLDEN + t * 0.5 + pull * 2.4
    out.push(ring * Math.cos(a), y * radius, ring * Math.sin(a), 1 - 0.45 * pull)
  }
  spin(out, 0, 0.35)
}

function knot(t: number, detail: number, out: number[]) {
  const count = Math.round(96 * detail)
  const head = (t * 0.33) % 1
  for (let i = 0; i < count; i++) {
    const along = i / count
    const u = along * TAU
    const behind = (head - along + 1) % 1
    out.push(
      (Math.sin(u) + 2 * Math.sin(2 * u)) / 3.1,
      (Math.cos(u) - 2 * Math.cos(2 * u)) / 3.1,
      (-1.4 * Math.sin(3 * u)) / 3.1,
      0.28 + 0.72 * (1 - behind) ** 4,
    )
  }
  spin(out, t * 0.45, 0.3)
}

function galaxy(t: number, detail: number, out: number[]) {
  const count = Math.round(120 * detail)
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count
    const r = 0.08 + 0.88 * f
    const a = (i % 2) * Math.PI + f * 5 + t * 0.7 + (hash(i) - 0.5) * 0.5
    const twinkle = 0.5 + 0.5 * Math.sin(t * 2.2 + hash(i + 40) * TAU)
    out.push(r * Math.cos(a), (hash(i + 7) - 0.5) * 0.12 * (1 - f), r * Math.sin(a), (1 - 0.55 * f) * (0.45 + 0.55 * twinkle))
  }
  spin(out, 0, 0.5 + 0.08 * Math.sin(t * 0.4))
}

function tesseract(t: number, detail: number, out: number[]) {
  const steps = Math.max(1, Math.round(3 * detail))
  const ca = Math.cos(t * 0.55)
  const sa = Math.sin(t * 0.55)
  const cb = Math.cos(t * 0.37)
  const sb = Math.sin(t * 0.37)
  const dot = (x: number, y: number, z: number, w: number) => {
    const x1 = x * ca - w * sa
    const w1 = x * sa + w * ca
    const y1 = y * cb - w1 * sb
    const w2 = y * sb + w1 * cb
    const f = 1.7 / (4 - w2)
    out.push(x1 * f, y1 * f, z * f, 0.35 + 0.65 * unit((w2 + 2) / 4))
  }
  const corner = (v: number, bit: number) => (v & bit ? 1 : -1)
  for (let v = 0; v < 16; v++) {
    const p = [corner(v, 1), corner(v, 2), corner(v, 4), corner(v, 8)]
    dot(p[0], p[1], p[2], p[3])
    for (let axis = 0; axis < 4; axis++) {
      if (p[axis] > 0) continue
      for (let j = 0; j < steps; j++) {
        const q = [...p]
        q[axis] = -1 + (2 * (j + 0.5)) / steps
        dot(q[0], q[1], q[2], q[3])
      }
    }
  }
  spin(out, t * 0.3, 0.35)
}

function mobius(t: number, detail: number, out: number[]) {
  const count = Math.round(34 * detail)
  for (let i = 0; i < count; i++) {
    const u = (i * TAU) / count
    const glow = 0.4 + 0.6 * (0.5 + 0.5 * Math.cos(u - t * 1.4)) ** 3
    for (let row = -1; row <= 1; row++) {
      const v = row * 0.26
      const r = 0.68 + v * Math.cos(u / 2)
      out.push(r * Math.cos(u), v * Math.sin(u / 2), r * Math.sin(u), glow)
    }
  }
  spin(out, t * 0.4, 0.6)
}

function vortex(t: number, detail: number, out: number[]) {
  const around = Math.round(16 * detail)
  for (let j = 0; j < around; j++) {
    const phi = (j * TAU) / around
    for (let i = 0; i < 6; i++) {
      const theta = (i * TAU) / 6 + t * 1.2 + j * 0.39
      const r = 0.66 + 0.26 * Math.cos(theta)
      out.push(r * Math.cos(phi), 0.26 * Math.sin(theta), r * Math.sin(phi), 0.4 + 0.6 * (0.5 + 0.5 * Math.cos(theta)))
    }
  }
  spin(out, t * 0.25, 1.05 + 0.12 * Math.sin(t * 0.5))
}

function hourglass(t: number, detail: number, out: number[]) {
  const layers = Math.max(3, Math.round(5 * detail))
  const rim = Math.max(8, Math.round(14 * detail))
  const cycle = (t / 5) % 1
  for (let j = 0; j < rim; j++) {
    const a = (j * TAU) / rim
    out.push(0.42 * Math.cos(a), 0.9, 0.42 * Math.sin(a), 0.3, 0.42 * Math.cos(a), -0.9, 0.42 * Math.sin(a), 0.3)
  }
  for (let k = 1; k <= layers; k++) {
    const h = k / layers
    const ring = 2 * k + 2
    for (let j = 0; j < ring; j++) {
      const a = (j * TAU) / ring + (k % 2) * (Math.PI / 2)
      const leave = 0.78 * (1 - h) + (0.78 / layers) * (j / ring)
      const fall = unit((cycle - leave) / 0.07)
      const side = Math.abs(1 - 2 * fall)
      out.push(0.4 * h * Math.cos(a) * side, (0.08 + 0.8 * h) * (1 - 2 * fall), 0.4 * h * Math.sin(a) * side, 0.75 + 0.25 * Math.sin(Math.PI * fall))
    }
  }
  const flip = unit((cycle - 0.86) / 0.14)
  const turn = flip * flip * (3 - 2 * flip) * Math.PI
  const c = Math.cos(turn)
  const s = Math.sin(turn)
  for (let i = 0; i < out.length; i += 4) {
    const x = out[i]
    out[i] = x * c - out[i + 1] * s
    out[i + 1] = x * s + out[i + 1] * c
  }
  spin(out, t * 0.4, 0.2)
}

function rain(t: number, detail: number, out: number[]) {
  const columns = Math.max(4, Math.round(9 * detail))
  for (let c = 0; c < columns; c++) {
    const x = (((c + 0.5) / columns) * 2 - 1) * 0.9
    const z = (hash(c) - 0.5) * 1.2 * Math.sqrt(1 - x * x)
    const half = Math.sqrt(Math.max(0, 1 - x * x - z * z)) * 0.98
    const head = half * (1 - 2 * ((t * (0.35 + 0.4 * hash(c + 9)) + hash(c + 3)) % 1))
    for (let k = 0; k < 5; k++) {
      const y = Math.min(half, Math.max(-half, head + k * 0.11))
      const edge = half > 0 ? 1 - (Math.abs(y) / half) ** 4 : 0
      out.push(x, y, z, (1 - k / 5) ** 1.5 * edge)
    }
  }
  spin(out, 0.3 * Math.sin(t * 0.3), 0.1)
}

function halftone(t: number, detail: number, out: number[]) {
  const cells = Math.max(5, Math.round(11 * detail))
  const step = 1.9 / cells
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const x = (gx - (cells - 1) / 2) * step
      const y = (gy - (cells - 1) / 2) * step
      if (x * x + y * y > 0.93 * 0.93) continue
      const field =
        Math.sin(x * 4.2 + t * 1.3) + Math.sin(y * 3.6 - t * 1.1) + Math.sin((x + y) * 3 + t * 0.7) + Math.sin(Math.hypot(x, y) * 6 - t * 1.9)
      out.push(x, y, 0, 0.06 + 0.94 * unit(0.5 + field * 0.3) ** 2.2)
    }
  }
  spin(out, 0.2 * Math.sin(t * 0.5), 0.2 * Math.cos(t * 0.4))
}

function fireflies(t: number, detail: number, out: number[]) {
  const count = Math.round(38 * detail)
  for (let i = 0; i < count; i++) {
    const pace = (k: number) => t * (0.3 + 0.5 * hash(i * 3 + k)) + hash(i * 3 + k + 50) * TAU
    const y = Math.sin(pace(0))
    const r = (0.55 + 0.4 * Math.sin(pace(1))) * Math.sqrt(1 - y * y)
    const glow = Math.max(0, Math.sin(t * (1.3 + 1.3 * hash(i + 200)) + hash(i + 300) * TAU)) ** 2
    out.push(r * Math.cos(pace(2)), (0.55 + 0.4 * Math.sin(pace(1))) * y, r * Math.sin(pace(2)), 0.15 + 0.85 * glow)
  }
}

function iris(t: number, detail: number, out: number[]) {
  const pupil = 0.16 + 0.08 * Math.sin(t * 1.3)
  out.push(0, 0, 0.97, 1)
  for (let k = 0; k < 4; k++) {
    const open = pupil + k * 0.14
    const count = Math.max(5, Math.round((8 + 6 * k) * detail))
    for (let j = 0; j < count; j++) {
      const a = (j * TAU) / count + k * 0.3
      out.push(0.97 * Math.sin(open) * Math.cos(a), 0.97 * Math.sin(open) * Math.sin(a), 0.97 * Math.cos(open), 1 - 0.18 * k)
    }
  }
  spin(out, 0.45 * Math.sin(t * 0.7) + 0.2 * Math.sin(t * 1.9), -0.3 * Math.sin(t * 0.9 + 1))
  const edge = Math.max(12, Math.round(30 * detail))
  for (let j = 0; j < edge; j++) {
    const a = (j * TAU) / edge
    out.push(0.97 * Math.cos(a), 0.97 * Math.sin(a), 0, 0.3)
  }
}

function fountain(t: number, detail: number, out: number[]) {
  const beads = Math.max(3, Math.round(8 * detail))
  for (let j = 0; j < 8; j++) {
    const a = (j * TAU) / 8
    const reach = j % 2 ? 0.42 : 0.78
    const rise = j % 2 ? 0.85 : 1.3
    for (let k = 0; k < beads; k++) {
      const phase = (t * 0.5 + k / beads + j * 0.37) % 1
      const r = reach * phase
      out.push(r * Math.cos(a), -0.55 + rise * 4 * phase * (1 - phase), r * Math.sin(a), unit(phase * 6) * unit((1 - phase) * 5))
    }
  }
  spin(out, t * 0.3, 0.3)
}

const shapes: Record<OrbVariant, (t: number, detail: number, out: number[]) => void> = {
  lattice,
  bloom,
  ripple,
  gather,
  knot,
  galaxy,
  tesseract,
  mobius,
  vortex,
  hourglass,
  rain,
  halftone,
  fireflies,
  iris,
  fountain,
}

export function orbPoints(variant: OrbVariant, t: number, detail = 1): number[] {
  const out: number[] = []
  shapes[variant](t, detail, out)
  return out
}
