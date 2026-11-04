import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createActivityScene } from './characters/activityScene.js'

export default function EncounterCanvas({ character, playerSpeaking, finished }) {
  const mountRef = useRef(null)
  const stateRef = useRef({ playerSpeaking, finished })
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => { stateRef.current = { playerSpeaking, finished } }, [playerSpeaking, finished])
  useEffect(() => {
    const mount = mountRef.current
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true }) } catch {
      queueMicrotask(() => setUnavailable(true)); return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#efe3df')
    const camera = new THREE.OrthographicCamera(-4, 4, 2, -2, .1, 30)
    camera.position.set(0, 2.3, 8); camera.lookAt(0, 1.55, 0)
    const sun = new THREE.DirectionalLight('#fff0da', 2.5); sun.position.set(-3, 6, 5); sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -5; sun.shadow.camera.right = 5
    sun.shadow.camera.top = 5; sun.shadow.camera.bottom = -5; sun.shadow.normalBias = .03
    scene.add(sun, new THREE.HemisphereLight('#fff6fc', '#ac929c', 2))
    const activity = createActivityScene(scene, character)
    const resize = () => {
      const width = Math.max(1, mount.clientWidth), height = Math.max(1, mount.clientHeight)
      const aspect = width / height
      const halfHeight = Math.max(2.05, 1.6 / aspect)
      camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect; camera.top = halfHeight; camera.bottom = -halfHeight
      camera.updateProjectionMatrix(); renderer.setSize(width, height)
    }
    const observer = new ResizeObserver(resize); observer.observe(mount); resize()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame
    function draw(time) {
      const { playerSpeaking: speaking, finished: complete } = stateRef.current
      activity.update(time / 1000, speaking, complete, reducedMotion)
      renderer.render(scene, camera); frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); activity.dispose(); sun.shadow.map?.dispose()
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [character])
  return <div ref={mountRef} className="encounter-canvas" role="img" aria-label={`${character.name} seated with you inside ${character.location}`}>{unavailable && <p className="story-graphics-fallback">{character.name} is seated with you inside {character.location}. This browser cannot display the 3D scene, but you can still use the conversation below.</p>}</div>
}
