import { ThinkingOrb, orbVariants } from '@crystalflux/thinking-orb'
import { changed, type Entry } from '../entry'

export const entry: Entry = {
  id: 'thinking-orb',
  name: 'Thinking Orb',
  pkg: '@crystalflux/thinking-orb',
  category: 'Feedback',
  description: 'Five dotted orbs that show an assistant is thinking.',
  glass: false,
  backdrop: 'none',
  controls: [
    { key: 'variant', label: 'Variant', type: 'select', options: [...orbVariants], value: 'lattice' },
    { key: 'size', label: 'Size', type: 'range', min: 16, max: 160, value: 64 },
    { key: 'speed', label: 'Speed (%)', type: 'range', min: 25, max: 300, value: 100 },
    { key: 'color', label: 'Color', type: 'color', value: '#ffffff' },
    { key: 'paused', label: 'Paused', type: 'toggle', value: false },
  ],
  render: (v) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 24px', justifyContent: 'center' }}>
      {orbVariants.map((variant) => (
        <figure key={variant} style={{ display: 'grid', justifyItems: 'center', gap: 10, margin: 0 }}>
          <ThinkingOrb
            variant={variant}
            size={v.size as number}
            speed={(v.speed as number) / 100}
            color={changed(entry, v, 'color') ? (v.color as string) : undefined}
            paused={v.paused as boolean}
          />
          <figcaption style={{ fontSize: 12, opacity: variant === v.variant ? 1 : 0.55 }}>{variant}</figcaption>
        </figure>
      ))}
    </div>
  ),
  code(v) {
    const extra =
      (changed(this, v, 'size') ? ` size={${v.size}}` : '') +
      (changed(this, v, 'speed') ? ` speed={${(v.speed as number) / 100}}` : '') +
      (changed(this, v, 'color') ? ` color="${v.color}"` : '') +
      (v.paused ? ' paused' : '')
    return `import { ThinkingOrb } from '@crystalflux/thinking-orb'

<ThinkingOrb variant="${v.variant}"${extra} aria-label="Thinking" />`
  },
}
