import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { orbPoints, type OrbVariant } from './orbs'
import styles from './ThinkingOrb.module.css'

export type ThinkingOrbProps = Omit<ComponentPropsWithoutRef<'canvas'>, 'color' | 'width' | 'height'> & {
  variant?: OrbVariant
  size?: number
  color?: string
  speed?: number
  paused?: boolean
}

export function ThinkingOrb({
  variant = 'lattice',
  size = 64,
  color,
  speed = 1,
  paused = false,
  className,
  style,
  ...rest
}: ThinkingOrbProps) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = cv.height = Math.round(size * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const detail = Math.min(1.5, Math.max(0.34, size / 64))
    const dot = Math.max(1, size * 0.02)
    const gain = Math.max(1, 1.9 - size / 45)
    const mid = size / 2
    const reach = mid - dot
    let frame = 0

    const paint = (now: number) => {
      const points = orbPoints(variant, reduced ? 0.6 : (now / 1000) * speed, detail)
      ctx.clearRect(0, 0, size, size)
      ctx.fillStyle = getComputedStyle(cv).color
      for (let i = 0; i < points.length; i += 4) {
        const z = points[i + 2]
        const weight = points[i + 3]
        const near = 1 / (1.25 - z * 0.25)
        ctx.globalAlpha = Math.min(1, gain * weight * (0.34 + 0.33 * (z + 1)))
        ctx.beginPath()
        ctx.arc(mid + points[i] * reach * near, mid - points[i + 1] * reach * near, dot * near * (0.5 + 0.5 * weight), 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const loop = (now: number) => {
      paint(now)
      frame = requestAnimationFrame(loop)
    }

    paint(performance.now())
    if (paused || reduced) return
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(loop)
    })
    seen.observe(cv)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [variant, size, speed, paused])

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="Thinking"
      className={[styles.orb, className].filter(Boolean).join(' ')}
      style={{ width: size, height: size, color, ...style }}
      {...rest}
    />
  )
}
