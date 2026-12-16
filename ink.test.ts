import assert from 'node:assert/strict'
import { inkPath, inkPoint, validInk } from './ink'

const corner = inkPoint(511,319)
const drawing = `${inkPoint(-5,0)}${corner}.${inkPoint(10.8,400)}`
assert.ok(validInk(drawing))
assert.equal(inkPath(drawing),'M0 0Q0 0 255.5 159.5L511 319M11 319L11 319')
assert.ok(validInk(corner.repeat(4000)))
for (const bad of [null, undefined, {}, [], false, 1, '', 'AAA.', '.AAA', 'AAA..AAA', 'A.AA',
  'AA', 'AAAA', 'AFA', '___', 'AAA\n', 'AAA   ', '💡A', '<svg/>', corner.repeat(4001)]) {
  assert.equal(validInk(bad),false)
  if (typeof bad === 'string') assert.equal(inkPath(bad),'')
}
