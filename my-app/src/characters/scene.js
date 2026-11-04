import { characters, isAvailable } from './roster.js'
import { venues } from './venues.js'
import { createCharacterModel, createNameLabel } from './model.js'

// Meeting markers belong to buildings; neighbors are seated inside their venues.
export function createMeetingPlaces(scene) {
  const markers = characters.map((character) => {
    const venue = venues[character.venueId]
    const label = createNameLabel(`${venue.label} · ${character.name}`)
    label.sprite.position.set(venue.position[0] + 1.5, 3.8, venue.position[1] + 1.8)
    label.sprite.scale.set(3.7, .8, 1)
    label.sprite.userData.place = venue.name
    scene.add(label.sprite)
    return { label, character }
  })
  return {
    pickables: markers.map(({ label }) => label.sprite),
    update(timeOfDay) {
      markers.forEach(({ label, character }) => {
        label.sprite.material.opacity = isAvailable(character, timeOfDay) ? 1 : .55
      })
    },
    dispose() { markers.forEach(({ label }) => { scene.remove(label.sprite); label.dispose() }) },
  }
}

export function createPlayerScene(scene, { position = [-5, .5, .6], scale = 1 } = {}) {
  let model, label
  let following = false
  let pose = { x: position[0], y: position[1], z: position[2], yaw: Math.PI, moving: false }
  function clear() {
    if (!model) return
    scene.remove(model.group); model.dispose(); label.dispose(); model = null; label = null
  }
  function applyPose() {
    if (!model) return
    model.group.position.set(pose.x, pose.y, pose.z)
    model.group.rotation.y = pose.yaw + Math.PI
  }
  return {
    setPlayer(player) {
      clear()
      if (!player) return
      model = createCharacterModel(player.appearance)
      model.group.scale.setScalar(scale)
      label = createNameLabel(`${player.name} · You`, { player: true })
      label.sprite.visible = !following
      model.group.add(label.sprite); scene.add(model.group); applyPose()
    },
    setFollowing(enabled) { following = enabled; if (label) label.sprite.visible = !following },
    setPose(next) { pose = { ...pose, ...next }; applyPose() },
    animate(dt) { model?.animate(dt, pose.moving) },
    dispose: clear,
  }
}
