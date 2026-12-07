import { characters, isAvailable } from './roster.js'
import { venues } from './venues.js'
import { createCharacterModel, createNameLabel } from './model.js'
import { neighborhoodPosition } from './neighborhoodRoutes.js'

// Building markers identify the destinations for invitations.
export function createMeetingPlaces(scene) {
  const markers = characters.map((character) => {
    const venue = venues[character.venueId]
    const label = createNameLabel(venue.label)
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

// Neighbors follow the game clock and can be selected directly in the street.
export function createWalkingNeighbors(scene) {
  const neighbors = characters.map((character) => {
    const model = createCharacterModel({ ...character, prop: null })
    model.group.scale.setScalar(.82)
    model.group.userData.neighborId = character.id
    const label = createNameLabel(character.name)
    label.sprite.scale.set(1.65, .36, 1)
    model.group.add(label.sprite)
    const pickables = [...model.pickables, label.sprite]
    pickables.forEach((object) => { object.userData.neighborId = character.id })
    scene.add(model.group)
    return { character, model, label, pickables, available: false }
  })
  return {
    pickables: neighbors.flatMap((neighbor) => neighbor.pickables),
    update(timeOfDay, totalDays, agents) {
      for (const neighbor of neighbors) {
        const pose = agents?.[neighbor.character.id] ?? neighborhoodPosition(neighbor.character.id, totalDays)
        neighbor.available = isAvailable(neighbor.character, timeOfDay) && !!pose
        neighbor.moving = pose?.moving ?? true
        neighbor.model.group.visible = neighbor.available
        neighbor.pickables.forEach((object) => { object.visible = neighbor.available })
        if (pose) {
          neighbor.model.group.position.set(pose.x, .5, pose.z)
          neighbor.model.group.rotation.y = pose.yaw
        }
      }
    },
    nearby(x, z, radius = 1.5) {
      return neighbors.filter((neighbor) => neighbor.available)
        .map((neighbor) => ({ id: neighbor.character.id, distance: Math.hypot(neighbor.model.group.position.x - x, neighbor.model.group.position.z - z) }))
        .filter((neighbor) => neighbor.distance <= radius).sort((a, b) => a.distance - b.distance)[0]?.id ?? null
    },
    animate(dt, running) { neighbors.forEach((neighbor) => neighbor.model.animate(dt, running && neighbor.available && neighbor.moving)) },
    dispose() { neighbors.forEach(({ model, label }) => { scene.remove(model.group); label.dispose(); model.dispose() }) },
  }
}

export function createPlayerScene(scene, { position = [-5, .5, .6], scale = 1, labelScale = null } = {}) {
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
      if (labelScale) label.sprite.scale.set(...labelScale)
      label.sprite.visible = !following
      model.group.add(label.sprite); scene.add(model.group); applyPose()
    },
    setFollowing(enabled) { following = enabled; if (label) label.sprite.visible = !following },
    setPose(next) { pose = { ...pose, ...next }; applyPose() },
    animate(dt) { model?.animate(dt, pose.moving) },
    dispose: clear,
  }
}
