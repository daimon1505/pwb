import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { characters } from '../src/characters/roster.js'
import { neighborhoodPosition } from '../src/characters/neighborhoodRoutes.js'
import { createWalkingNeighbors } from '../src/characters/scene.js'
import { isWalkable } from '../src/streetView.js'

test('neighbors travel continuously on connected streets and visit different areas', () => {
  for (const person of characters) {
    const areas = new Set()
    let previous = neighborhoodPosition(person.id, 0)
    for (let step = 0; step <= 2000; step++) {
      const pose = neighborhoodPosition(person.id, step / 2000)
      assert.ok(isWalkable(pose.x, pose.z), `${person.name} walked off the street at ${pose.x}, ${pose.z}`)
      assert.ok(Number.isFinite(pose.yaw))
      assert.ok(Math.hypot(pose.x - previous.x, pose.z - previous.z) < .2, 'Movement stays continuous along the route')
      areas.add(pose.location)
      previous = pose
    }
    assert.ok(areas.size >= 3, `${person.name} should visit several areas`)
    assert.deepEqual(neighborhoodPosition(person.id, .123), neighborhoodPosition(person.id, .123), 'A fixed clock produces a fixed position')
  }
  assert.equal(neighborhoodPosition('unknown', .1), null)
})

test('walking models follow availability, can be found nearby, pause, and clean up', () => {
  const previousDocument = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, fillText() {}, measureText: () => ({ width: 100 }) }) }) }
  try {
    const scene = new Scene()
    const neighbors = createWalkingNeighbors(scene)
    neighbors.update('Night', .875)
    const jane = scene.children.find((group) => group.userData.neighborId === 'jane')
    const theo = scene.children.find((group) => group.userData.neighborId === 'theo')
    assert.equal(jane.visible, true)
    assert.equal(theo.visible, false)
    assert.equal(neighbors.nearby(jane.position.x, jane.position.z), 'jane')
    assert.ok(neighbors.pickables.filter((object) => object.userData.neighborId === 'theo').every((object) => !object.visible))
    neighbors.animate(.1, true)
    assert.notEqual(jane.getObjectByName('trousers').parent.rotation.x, 0)
    neighbors.animate(.1, false)
    assert.equal(jane.getObjectByName('trousers').parent.rotation.x, 0)
    neighbors.update('Day', .5)
    assert.equal(theo.visible, true)
    assert.ok(neighbors.pickables.filter((object) => object.userData.neighborId === 'theo').every((object) => object.visible))
    neighbors.update('Day', .5, { jane: { x: .35, z: .55, yaw: 0, moving: false }, theo: { x: 2, z: .55, yaw: 0, moving: true } })
    assert.equal(jane.position.x, .35, 'models use the live agent position')
    assert.equal(jane.getObjectByName('neighbor-greeting'), undefined, 'neighbors have no greeting bubble')
    neighbors.dispose()
    assert.equal(scene.children.length, 0)
  } finally { globalThis.document = previousDocument }
})
