import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createCharacterModel } from './characters/model.js'

export default function CharacterPortrait({ appearance, name = 'Your character', framing = 'full', transparent = false }) {
  const mountRef = useRef(null)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    const mount = mountRef.current
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch {
      queueMicrotask(() => setUnavailable(true)); return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1.1, 1.1, 1.1, -1.1, .1, 20)
    if (framing === 'bust') { camera.position.set(.6, 1.7, 5); camera.lookAt(0, 1.18, 0) }
    else { camera.position.set(3, 2.3, 5); camera.lookAt(0, .9, 0) }
    const model = createCharacterModel(appearance); scene.add(model.group)
    const sun = new THREE.DirectionalLight('#fff1df', 3); sun.position.set(-3, 5, 4)
    scene.add(sun, new THREE.HemisphereLight('#fff6fc', '#b9a5c1', 2))
    mount.appendChild(renderer.domElement)
    const draw = () => {
      const width = Math.max(1, mount.clientWidth), height = Math.max(1, mount.clientHeight)
      const halfHeight = framing === 'bust' ? .77 : 1.08
      camera.top = halfHeight; camera.bottom = -halfHeight
      camera.left = -halfHeight * width / height; camera.right = halfHeight * width / height
      camera.updateProjectionMatrix(); renderer.setSize(width, height); renderer.render(scene, camera)
    }
    const observer = new ResizeObserver(draw); observer.observe(mount); draw()
    return () => { observer.disconnect(); model.dispose(); renderer.dispose(); renderer.domElement.remove() }
  }, [appearance, framing])
  return <div className={`voxel-portrait${transparent ? ' portrait-cutout' : ''}`} ref={mountRef} role="img" aria-label={`${name}, voxel character preview`}>{unavailable && <span>{name}</span>}</div>
}
