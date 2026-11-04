import { Vector3 } from 'three'

// Keep the player on connected streets, clear of buildings and the map edge.
export function isWalkable(x, z) {
  if (x < -12.6 || x > 12.6 || z < -7.5 || z > 6.1) return false
  return (z >= -.5 && z <= 1) || (x >= -.25 && x <= 1) || (z >= -7.5 && z <= -6.5)
}

export function createStreetView(camera, controls, canvas, exit, options = {}) {
  const initial = options.initialPose ?? { x: -5, z: .6, yaw: 0 }
  const position = new Vector3(initial.x, .5, initial.z)
  let lastView = ''
  let active = false, hasPlayer = false, yaw = initial.yaw, pitch = 0, drag = null, overview
  const keys = new Set()
  const originalTouchAction = canvas.style.touchAction
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', 'Neighborhood preview. In street view, use W A S D to walk, arrow keys to turn, and Escape to exit. Your character is visible when created.')
  function publish(moving = false) { options.onPose?.({ x: position.x, y: .5, z: position.z, yaw, moving }) }
  function look() {
    if (!active) return
    const viewKey = [position.x, position.z, yaw, pitch, hasPlayer].join(':')
    if (lastView === viewKey) return
    lastView = viewKey
    if (hasPlayer) {
      const target = new Vector3(position.x, 1.65, position.z)
      const desired = new Vector3(position.x - Math.sin(yaw) * 2.8, 5.6 - pitch * 1.5, position.z + Math.cos(yaw) * 2.8)
      camera.position.copy(options.resolveCamera?.(target, desired) ?? desired)
      camera.lookAt(target)
    } else {
      camera.position.set(position.x, 1.9, position.z)
      camera.lookAt(camera.position.clone().add(new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))))
    }
  }
  function move(forward, side) {
    const oldX = position.x, oldZ = position.z
    const x = oldX + Math.sin(yaw) * forward + Math.cos(yaw) * side
    const z = oldZ - Math.cos(yaw) * forward + Math.sin(yaw) * side
    if (isWalkable(x, position.z)) position.x = x
    if (isWalkable(position.x, z)) position.z = z
    publish(Math.hypot(position.x - oldX, position.z - oldZ) > .0001); look()
  }
  function action(name) {
    if (!active) return
    if (name === 'left') yaw -= .25
    if (name === 'right') yaw += .25
    if (name === 'forward') move(.65, 0)
    if (name === 'back') move(-.65, 0)
    if (name === 'strafeLeft') move(0, -.65)
    if (name === 'strafeRight') move(0, .65)
    publish(); look()
  }
  const keyDown = (event) => {
    if (!active) return
    if (event.key === 'Escape') { event.preventDefault(); exit(); return }
    const key = event.key.toLowerCase()
    if (['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(key)) { event.preventDefault(); keys.add(key) }
  }
  const keyUp = (event) => keys.delete(event.key.toLowerCase())
  const clear = () => { keys.clear(); drag = null; publish() }
  const down = (event) => { if (active && event.button === 0) { canvas.focus({ preventScroll: true }); drag = [event.clientX, event.clientY]; canvas.setPointerCapture(event.pointerId) } }
  const up = () => { drag = null }
  const pointerMove = (event) => {
    if (!active || !drag) return
    yaw -= (event.clientX - drag[0]) * .004
    pitch = Math.max(-.65, Math.min(.65, pitch - (event.clientY - drag[1]) * .004))
    drag = [event.clientX, event.clientY]; publish(); look()
  }
  canvas.addEventListener('keydown', keyDown); canvas.addEventListener('keyup', keyUp)
  canvas.addEventListener('blur', clear); window.addEventListener('blur', clear)
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', pointerMove)
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', clear)
  return {
    setPlayerVisible(enabled) { hasPlayer = enabled; look() },
    setMode(enabled) {
      if (active === enabled) return
      keys.clear(); drag = null; lastView = ''; active = enabled; controls.enabled = !enabled
      if (enabled) {
        overview = { position: camera.position.clone(), target: controls.target.clone(), fov: camera.fov }
        pitch = 0; camera.fov = 65
        canvas.style.touchAction = 'none'; look(); publish(); canvas.focus({ preventScroll: true })
      } else if (overview) {
        publish(); camera.position.copy(overview.position); controls.target.copy(overview.target); camera.fov = overview.fov
        canvas.style.touchAction = originalTouchAction; controls.update()
      }
      camera.updateProjectionMatrix()
    },
    action,
    tick(dt) {
      if (!active) return
      if (keys.has('arrowleft')) yaw -= dt * 1.6
      if (keys.has('arrowright')) yaw += dt * 1.6
      const forward = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      const side = Number(keys.has('d')) - Number(keys.has('a'))
      const length = Math.max(1, Math.hypot(forward, side))
      move(forward / length * dt * 2.5, side / length * dt * 2.5)
    },
    dispose() {
      this.setMode(false)
      canvas.removeEventListener('keydown', keyDown); canvas.removeEventListener('keyup', keyUp)
      canvas.removeEventListener('blur', clear); window.removeEventListener('blur', clear)
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', pointerMove)
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', clear)
    },
  }
}
