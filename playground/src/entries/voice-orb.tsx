import { VoiceOrb, voiceVariants } from '@crystalflux/voice-orb'
import { changed, type Entry } from '../entry'

const speech = () => {
  const t = performance.now() / 1000
  if (Math.sin(t * 0.9) < -0.3) return 0
  return 0.15 + 0.85 * Math.abs(Math.sin(t * 7.3)) * (0.55 + 0.45 * Math.sin(t * 2.3 + 1))
}

export const entry: Entry = {
  id: 'voice-orb',
  name: 'Voice Orb',
  pkg: '@crystalflux/voice-orb',
  category: 'Feedback',
  description: 'Fifteen dotted orbs that move with a voice level.',
  glass: false,
  backdrop: 'none',
  controls: [
    { key: 'variant', label: 'Variant', type: 'select', options: [...voiceVariants], value: 'swell' },
    { key: 'speech', label: 'Simulate speech', type: 'toggle', value: true },
    { key: 'level', label: 'Level (%)', type: 'range', min: 0, max: 100, value: 60 },
    { key: 'size', label: 'Size', type: 'range', min: 16, max: 96, value: 64 },
    { key: 'color', label: 'Color', type: 'color', value: '#ffffff' },
    { key: 'paused', label: 'Paused', type: 'toggle', value: false },
  ],
  render: (v) => (
    <div className="orb-wall">
      {voiceVariants.map((variant) => (
        <figure key={variant} data-picked={variant === v.variant || undefined}>
          <VoiceOrb
            variant={variant}
            level={v.speech ? speech : (v.level as number) / 100}
            size={v.size as number}
            color={changed(entry, v, 'color') ? (v.color as string) : undefined}
            paused={v.paused as boolean}
          />
          <figcaption>{variant}</figcaption>
        </figure>
      ))}
    </div>
  ),
  code(v) {
    const extra = (changed(this, v, 'size') ? ` size={${v.size}}` : '') + (changed(this, v, 'color') ? ` color="${v.color}"` : '') + (v.paused ? ' paused' : '')
    return `import { VoiceOrb } from '@crystalflux/voice-orb'

<VoiceOrb variant="${v.variant}" level={${v.speech ? '() => micLevel()' : (v.level as number) / 100}}${extra} aria-label="Assistant voice" />`
  },
}
