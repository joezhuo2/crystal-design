import { OrbCanvas, type OrbCanvasProps } from './OrbCanvas'
import { orbPoints, type OrbVariant } from './orbs'

export type ThinkingOrbProps = Omit<OrbCanvasProps, 'points'> & {
  variant?: OrbVariant
}

export function ThinkingOrb({ variant = 'lattice', ...rest }: ThinkingOrbProps) {
  return <OrbCanvas aria-label="Thinking" points={(t, detail) => orbPoints(variant, t, detail)} {...rest} />
}
