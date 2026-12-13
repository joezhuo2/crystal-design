import { useRef } from 'react'
import { OrbCanvas, type OrbCanvasProps } from '@crystalflux/thinking-orb'
import { voicePoints, type VoiceVariant } from './voice'

export type VoiceOrbProps = Omit<OrbCanvasProps, 'points'> & {
  variant?: VoiceVariant
  level?: number | (() => number)
}

export function VoiceOrb({ variant = 'swell', level = 0, ...rest }: VoiceOrbProps) {
  const heard = useRef({ at: 0, level: 0, flow: 0 })
  return (
    <OrbCanvas
      aria-label="Voice"
      points={(t, detail) => {
        const state = heard.current
        const dt = Math.min(Math.max(t - state.at, 0), 0.1)
        const target = Math.min(1, Math.max(0, (typeof level === 'function' ? level() : level) || 0))
        state.at = t
        state.level += (target - state.level) * (1 - Math.exp(-dt * (target > state.level ? 18 : 7)))
        state.flow += dt * (0.35 + 1.65 * state.level)
        return voicePoints(variant, t, detail, state.level, state.flow)
      }}
      {...rest}
    />
  )
}
