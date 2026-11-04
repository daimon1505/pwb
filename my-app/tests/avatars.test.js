import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, PerspectiveCamera, Vector3 } from 'three'
import { createCharacterModel } from '../src/characters/model.js'
import { defaultAppearance, normalizeAppearance } from '../src/characters/appearance.js'
import { characters } from '../src/characters/roster.js'
import { initialSocialState, socialReducer } from '../src/characters/relationships.js'
import { createStreetView, isWalkable } from '../src/streetView.js'

test('cast models have consistent ground height and no food attached to their bodies', () => {
  for (const character of characters) {
    const model = createCharacterModel(character)
    const bounds = new Box3().setFromObject(model.group)
    assert.ok(Math.abs(bounds.min.y) < .001)
    assert.ok(bounds.max.y <= 1.8)
    assert.equal(model.group.getObjectByName('ramen-bowl'), undefined)
    assert.equal(model.group.getObjectByName('book'), undefined)
    assert.equal(model.group.getObjectByName('face').material.color.getHexString(), character.skinColor.slice(1))
    let disposed = false
    model.pickables[0].geometry.addEventListener('dispose', () => { disposed = true })
    model.dispose()
    assert.equal(disposed, true)
  }
})

test('player appearance validates choices and survives profile edits', () => {
  assert.deepEqual(normalizeAppearance({ color: 'url(fake)', hairStyle: 'unknown' }), defaultAppearance)
  assert.deepEqual(normalizeAppearance(null), defaultAppearance)
  const appearance = { ...defaultAppearance, hairStyle: 'long', color: '#7b9271' }
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River', appearance })
  state = socialReducer(state, { type: 'profile', name: 'Robin' })
  assert.deepEqual(state.player.appearance, appearance)
  const model = createCharacterModel(state.player.appearance)
  model.animate(.15, true)
  assert.notEqual(model.group.getObjectByName('trousers').parent.rotation.x, 0)
  model.animate(.1, false)
  assert.equal(model.group.getObjectByName('trousers').parent.rotation.x, 0)
  model.dispose()
})

test('third-person camera follows the player without moving them through buildings; overview restores', () => {
  const previousWindow = globalThis.window
  globalThis.window = new EventTarget()
  const canvas = new EventTarget()
  canvas.style = { touchAction: 'pan-y' }; canvas.setAttribute = () => {}; canvas.focus = () => {}
  const camera = new PerspectiveCamera(38, 1, .1, 150)
  camera.position.set(24, 25, 29)
  const originalPosition = camera.position.clone()
  const controls = { target: new Vector3(0, 1, -2), enabled: true, update() {} }
  let pose, resolved = false
  const street = createStreetView(camera, controls, canvas, () => {}, {
    onPose(value) { pose = value },
    resolveCamera(target, desired) { resolved = true; return desired },
  })
  try {
    street.setPlayerVisible(true); street.setMode(true)
    assert.equal(resolved, true)
    assert.equal(pose.x, -5)
    assert.ok(camera.position.z > pose.z)
    street.action('strafeRight')
    assert.ok(pose.x > -5)
    for (let i = 0; i < 40; i++) street.action('forward')
    assert.ok(isWalkable(pose.x, pose.z))
    assert.ok(pose.z >= -.5, 'building frontage blocks walking')
    const saved = { ...pose }
    street.setMode(false)
    assert.deepEqual(camera.position, originalPosition)
    assert.equal(camera.fov, 38)
    street.setMode(true)
    assert.equal(pose.x, saved.x); assert.equal(pose.z, saved.z)
    street.setPlayerVisible(false)
    assert.equal(camera.position.x, pose.x)
    assert.equal(camera.position.z, pose.z)
  } finally { street.dispose(); globalThis.window = previousWindow }
})
