import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { characters } from '../src/characters/roster.js'
import { venues, venueForPlace } from '../src/characters/venues.js'
import { createActivityScene } from '../src/characters/activityScene.js'

test('every meeting resolves from its neighborhood building to the correct interior', () => {
  assert.equal(new Set(characters.map((character) => character.venueId)).size, characters.length)
  for (const character of characters) {
    const venue = venueForPlace(character.location)
    assert.equal(venue, venues[character.venueId])
    assert.ok(['ramen', 'books', 'cafe'].includes(venue.scene))
    assert.equal(character.activity.scene, venue.scene)
    assert.ok(venue.position.every(Number.isFinite))
  }
  assert.equal(venueForPlace('Your house'), undefined)
})

test('indoor meetings put activity props on tables and clean up on leaving', () => {
  const previousDocument = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, fillText() {} }) }) }
  try {
    for (const character of characters) {
      const scene = new Scene()
      const activity = createActivityScene(scene, character)
      const actor = scene.getObjectByName('voxel-character')
      const table = scene.getObjectByName('activity-table')
      const prop = scene.getObjectByName(character.venueId === 'noodles' ? 'table-ramen-bowl' : 'open-book')
      assert.ok(scene.getObjectByName('interior-wall'))
      assert.ok(scene.getObjectByName('seat'))
      assert.equal(prop.parent, table.parent, 'Props belong to the room, not the actor')
      assert.ok(prop.position.y > table.position.y)
      assert.equal(actor.getObjectByName('ramen-bowl'), undefined)
      assert.equal(actor.getObjectByName('book'), undefined)
      assert.equal(actor.getObjectByName('trousers').parent.rotation.x, -Math.PI / 2)
      activity.update(1, false, false, true)
      assert.equal(actor.rotation.z, 0, 'Reduced motion keeps the seated actor still')
      let disposed = false
      table.geometry.addEventListener('dispose', () => { disposed = true })
      activity.dispose()
      assert.equal(disposed, true)
      assert.equal(scene.children.length, 0)
    }
  } finally { globalThis.document = previousDocument }
})
