import assert from 'node:assert/strict'
import test from 'node:test'
import { voicePoints, voiceVariants } from './voice.ts'

for (const variant of voiceVariants) {
  test(`${variant} stays inside the unit sphere at every level with a steady dot count`, () => {
    for (const detail of [0.34, 1, 1.5]) {
      const count = voicePoints(variant, 0, detail).length
      assert.ok(count > 0 && count % 4 === 0)
      for (const level of [0, 0.5, 1]) {
        for (let t = 0; t < 12; t += 0.37) {
          const points = voicePoints(variant, t, detail, level, t * 1.7)
          assert.equal(points.length, count)
          for (let i = 0; i < points.length; i += 4) {
            const [x, y, z, w] = points.slice(i, i + 4)
            assert.ok(x * x + y * y + z * z <= 1 + 1e-9, `${variant} left the sphere at t=${t} level=${level}`)
            assert.ok(w >= 0 && w <= 1, `${variant} weight ${w} at t=${t} level=${level}`)
          }
        }
      }
    }
  })

  test(`${variant} moves with the voice`, () => {
    assert.notDeepEqual(voicePoints(variant, 1, 1, 0, 1), voicePoints(variant, 1, 1, 1, 1))
  })
}

test('level is clamped', () => {
  assert.deepEqual(voicePoints('swell', 1, 1, 7, 1), voicePoints('swell', 1, 1, 1, 1))
})
