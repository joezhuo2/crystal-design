export const orbVariants = ['lattice', 'bloom', 'ripple', 'gather', 'knot'] as const
export type OrbVariant = (typeof orbVariants)[number]

const TAU = Math.PI * 2
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const unit = (p: number) => Math.min(1, Math.max(0, p))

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

const shapes: Record<OrbVariant, (t: number, detail: number, out: number[]) => void> = {
  lattice,
  bloom,
  ripple,
  gather,
  knot,
}

export function orbPoints(variant: OrbVariant, t: number, detail = 1): number[] {
  const out: number[] = []
  shapes[variant](t, detail, out)
  return out
}
