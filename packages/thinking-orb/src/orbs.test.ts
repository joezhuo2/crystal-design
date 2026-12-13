import assert from 'node:assert/strict'
import test from 'node:test'
import { orbPoints, orbVariants } from './orbs.ts'

for (const variant of orbVariants) {
  test(`${variant} stays inside the unit sphere with a steady dot count`, () => {
    for (const detail of [0.34, 1, 1.5]) {
      const count = orbPoints(variant, 0, detail).length
      assert.ok(count > 0 && count % 4 === 0)
      for (let t = 0; t < 12; t += 0.37) {
        const points = orbPoints(variant, t, detail)
        assert.equal(points.length, count)
        for (let i = 0; i < points.length; i += 4) {
          const [x, y, z, w] = points.slice(i, i + 4)
          assert.ok(x * x + y * y + z * z <= 1 + 1e-9, `${variant} left the sphere at t=${t}`)
          assert.ok(w >= 0 && w <= 1, `${variant} weight ${w} at t=${t}`)
        }
      }
    }
  })
}

test('fewer dots at lower detail', () => {
  for (const variant of orbVariants) assert.ok(orbPoints(variant, 0, 0.34).length < orbPoints(variant, 0, 1.5).length)
})
