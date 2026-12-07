import { createMeetingPlaces, createPlayerScene, createWalkingNeighbors } from './characters/scene.js'
import { characters } from './characters/roster.js'
import { venues, venueForPlace } from './characters/venues.js'
import { createStreetView } from './streetView'
import { createWeatherScene } from './weatherScene'
import { createWorldShaders } from './worldShaders'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { getSolarState } from './solarCycle'

// All architecture is assembled on the same quarter-unit voxel grid.
export default function NeighborhoodCanvas({ player, playerPoseRef, season, dayPhase, worldDay, timeOfDay, clockRunning, neighborAgents, onMeetCharacter, onRunInto, onNearbyChange, onEnterRoom, shaderMode, weather, simulation, voxelDensity, renderResolution, streetView, onExitStreet, houseOptions, streetLightOptions }) {
  const meetRef = useRef(onMeetCharacter)
  useEffect(() => { meetRef.current = onMeetCharacter }, [onMeetCharacter])
  const encounterRef = useRef(onRunInto)
  useEffect(() => { encounterRef.current = onRunInto }, [onRunInto])
  const nearbyRef = useRef(onNearbyChange)
  useEffect(() => { nearbyRef.current = onNearbyChange }, [onNearbyChange])
  const streetModeRef = useRef(streetView)
  useEffect(() => { streetModeRef.current = streetView }, [streetView])
  const playerRef = useRef(player)
  useEffect(() => { playerRef.current = player }, [player])
  const clockRunningRef = useRef(clockRunning)
  useEffect(() => { clockRunningRef.current = clockRunning }, [clockRunning])
  const streetRef = useRef(null)
  const exitStreetRef = useRef(onExitStreet)
  useEffect(() => { exitStreetRef.current = onExitStreet }, [onExitStreet])
  const tooltipRef = useRef(null)
  const qualityRef = useRef(null)
  const cameraStateRef = useRef(null)
  const mountRef = useRef(null)
  const shadersRef = useRef(null)
  const weatherRef = useRef(null)
  useEffect(() => { weatherRef.current = { weather, simulation, season } }, [weather, simulation, season])
  const worldRef = useRef(null)
  const enterRef = useRef(onEnterRoom)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => { enterRef.current = onEnterRoom }, [onEnterRoom])

  useEffect(() => {
    const UNIT = .5 / voxelDensity
    const mount = mountRef.current
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true }) } catch {
      queueMicrotask(() => setUnavailable(true))
      return
    }
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 150)
    camera.position.set(24, 25, 29)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 1, -2)
    if (cameraStateRef.current) {
      camera.position.copy(cameraStateRef.current.position)
      controls.target.copy(cameraStateRef.current.target)
    }
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 20; controls.maxDistance = 65
    controls.maxPolarAngle = Math.PI / 2.5
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)
    const buckets = new Map()
    let place = null
    const palette = { grass: '#a9bf8a', leaf: '#eeaec5', roof: '#ae859d', snow: '#f4f5ff', flower: '#f1b1c7' }
    function block(x, y, z, w, h, d, color, house = false) {
      const key = `${color}:${house}:${place}`
      if (!buckets.has(key)) buckets.set(key, { color, house, place, points: [] })
      const points = buckets.get(key).points
      const nx = Math.max(1, Math.round(w / UNIT)), ny = Math.max(1, Math.round(h / UNIT)), nz = Math.max(1, Math.round(d / UNIT))
      const sx = w / nx, sy = h / ny, sz = d / nz
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) for (let c = 0; c < nz; c++) {
        if (a && b && c && a < nx - 1 && b < ny - 1 && c < nz - 1) continue
        points.push([x + (a + .5) * sx, y + (b + .5) * sy, z + (c + .5) * sz, sx, sy, sz])
      }
    }
    block(-13, -.5, -11.5, 26, .5, 18, '#b19a8b')
    block(-13, 0, -11.5, 26, .25, 18, 'grass')
    // Cross streets and sidewalks divide a single neighborhood block.
    block(-13, .25, -.75, 26, .25, 2, '#777582')
    block(-.5, .25, -8, 1.75, .25, 14.5, '#777582')
    for (const z of [-1.25, 1.25]) block(-13, .25, z, 26, .25, .5, '#e5d8cc')
    for (const x of [-1, 1.25]) block(x, .25, -6.5, .5, 13 / 52, 13, '#e5d8cc')
    for (let x = -7.5; x < 8; x += 1.5) block(x, .5, 0, .75, .015, .25, '#eddfbd')
    for (let i = 0; i < 5; i++) block(1.75 + i * .5, .5, -.75, .25, .015, 2, '#f4ebd9')

    function windows(x, y, z, columns, rows, house = false) {
      for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
        block(x + col, y + row, z, .75, .75, .25, '#fff0d7', house)
        block(x + col + .25, y + row + .25, z + .25, .25, .25, .25, '#96bccc', house)
      }
    }
    block(-13, .25, -7.75, 26, .25, 1.5, '#777582')
    for (const z of [-8.25, -6.25]) block(-13, .25, z, 26, .25, .5, '#e5d8cc')
    // School: classroom wings, central entrance, clock tower and schoolyard.
    place = 'School'
    block(-6.75, .25, -5.5, 5.25, .25, 3.75, '#d9c7b5')
    block(-6.5, .5, -5.25, 4.75, 2.5, 2.25, '#e4b4a4')
    block(-6.75, 3, -5.5, 5.25, .25, 2.75, 'roof')
    windows(-6.25, 1, -3, 4, 2)
    block(-4.75, .5, -3, 1.25, 3.5, .75, '#f3debe')
    block(-5, 4, -3.25, 1.75, .25, 1.25, 'roof')
    block(-4.5, .5, -2.25, .75, 1.25, .25, '#857383')
    block(-4.5, 3, -2.25, .75, .75, .25, '#ffffe5')
    block(-4.25, 3.25, -2, .25, .25, .25, '#776375')
    block(-6.5, .5, -2.25, .25, 2, .25, '#a89a8b')
    block(-6.25, 2, -2.25, .75, .5, .25, '#c691b2')

    // Mall: broad glazed facade, striped canopy, roof sign and planters.
    place = 'Petal Mall'
    block(2, .25, -5.75, 5.25, .25, 4, '#d9c7b5')
    block(2.25, .5, -5.5, 4.75, 2.25, 2.75, '#c5b7d4')
    block(2, 2.75, -5.75, 5.25, .5, 3.25, '#a992b4')
    for (let x = 2.5; x < 7; x += 1) block(x, .75, -2.75, .75, 1.5, .25, '#9fc8d1')
    for (let i = 0; i < 10; i++) block(2 + i * .5, 2, -2.75, .5, .25, .75, i % 2 ? '#f2e1d4' : '#d999b4')
    block(4, .5, -2.5, 1.25, 1.5, .25, '#f7e7d2')
    block(4.25, .5, -2.25, .75, 1.25, .25, '#a5baca')
    for (const x of [2.25, 6.5]) { block(x, .5, -1.75, .5, .5, .5, '#b18c86'); block(x, 1, -1.75, .5, .5, .5, 'leaf') }

    function home(x, z, color, house = false, options = {}) {
      const width = 2.5
      const stories = options.stories || 2
      const bodyHeight = stories === 1 ? 1.5 : stories === 3 ? 2.75 : 2
      const roofBase = .5 + bodyHeight
      const roofColor = 'roof'
      const doorColor = '#9d7b98'
      block(x - .25, .25, z - .25, width + .5, .25, 3.5, '#e2cdbb', house)
      block(x, .5, z, width, bodyHeight, 2.5, color, house)
      if (options.roofStyle === 'flat') {
        block(x - .25, roofBase, z - .25, width + .5, .5, 3, roofColor, house)
      } else {
        const roofSteps = options.roofStyle === 'stepped' ? 5 : 4
        for (let step = 0; step < roofSteps; step++) {
          const inset = step * (options.roofStyle === 'stepped' ? .2 : .25)
          block(x - .25 + inset, roofBase + step * .25, z - .25, width + .5 - inset * 2, .25, 3, roofColor, house)
        }
      }
      if (options.chimney !== false) block(x + .25, roofBase + .5, z + .25, .5, 1, .5, '#bf998f', house)
      const windowColumns = width >= 3 ? 3 : width <= 2 ? 1 : 2
      const windowRows = stories === 3 ? 2 : 1
      windows(x + .25, 1.25, z + 2.5, windowColumns, windowRows, house)
      const doorX = x + (width - .5) / 2
      block(doorX, .5, z + 2.5, .5, 1, .25, doorColor, house)
      if (options.porchStyle !== 'none') {
        block(doorX - .25, .25, z + 2.75, 1, .25, .75, '#eee0cf', house)
      }
      if (options.porchStyle === 'covered') {
        block(doorX - .5, 1.75, z + 2.65, 1.5, .25, 1, roofColor, house)
        for (const postX of [doorX - .4, doorX + .8]) block(postX, .5, z + 3.35, .15, 1.25, .15, '#eee0cf', house)
      }
      if (options.dormer && options.roofStyle !== 'flat') {
        block(doorX - .25, roofBase + .25, z + 2.35, 1, .75, .5, color, house)
        block(doorX - .4, roofBase + 1, z + 2.25, 1.3, .25, .75, roofColor, house)
        block(doorX, roofBase + .5, z + 2.85, .5, .4, .15, '#96bccc', house)
      }
      const snowY = options.roofStyle === 'flat' ? roofBase + .5 : roofBase + 1
      block(x - .25, snowY, z, width + .5, .25, 2.5, 'snow', house)
    }
    place = 'Your house'
    home(-6.25, 2, '#efd0c5', true, houseOptions)
    place = 'Maple House'
    home(2, 2, '#e4d5aa')
    // A narrow apartment building fills the last street frontage.
    place = 'Willow Apartments'
    block(5.5, .5, 2.5, 1.75, 3.5, 2.5, '#b4c4c1')
    block(5.25, 4, 2.25, 2.25, .25, 3, 'roof')
    windows(5.75, 1, 5, 1, 3)
    function storefront(name, x, z, color, awning, restaurant = false) {
      place = name
      block(x-.25,.25,z-.25,3.5,.25,3.5,'#e2cdbb')
      block(x,.5,z,3,2.25,2.5,color)
      block(x-.25,2.75,z-.25,3.5,.25,3,'roof')
      block(x-.25,3,z-.25,3.5,.25,3,'snow')
      windows(x+.25,1,z+2.5,2,1)
      block(x+2.25,.5,z+2.5,.5,1.5,.25,'#8aaab4')
      for(let i=0;i<7;i++) block(x-.25+i*.5,2.1,z+2.5,.5,.25,.75,i%2 ? '#f7eadc' : awning)
      if(restaurant) {
        for(const tx of [x+.25,x+1.5]) {
          block(tx,.5,z+3,.5,.5,.5,'#c69f84')
          block(tx-.1,1,z+2.9,.75,.15,.75,'#f5e2be')
        }
        block(x+2,3,z+.25,.5,.5,.5,'#b09c93')
      } else {
        block(x,.5,z+3,.5,.25,.5,'#b18c86')
        block(x,.75,z+3,.5,.5,.5,'flower')
      }
    }
    for (const venue of Object.values(venues)) {
      const [x, z] = venue.position
      storefront(venue.name, x, z, venue.color, venue.accent, venue.id === 'cafe')
      // A paved entry and visible shop details connect each activity to its building.
      block(x+2.1,.49,z+2.75,.8,.04,1.15,'#f3e5cf')
      if (venue.id === 'noodles') {
        for (const lx of [.25, 1, 1.75]) {
          block(x+lx,1.7,z+2.9,.28,.5,.28,'#e6aa8c')
          block(x+lx+.08,1.62,z+2.98,.12,.12,.12,'#8a5660')
        }
        // A voxel bowl sign above the ramen shop.
        block(x+.7,3.1,z+1,.95,.3,.6,'#f5e4c3')
        block(x+.8,3.4,z+1.05,.75,.05,.5,'#c79c66')
        for (const dx of [.9,1.15]) block(x+dx,3.4,z+1.15,.07,.5,.07,'#805b47')
      } else if (venue.id === 'library') {
        // A small public library with book displays and a reading bench.
        for (let i=0;i<5;i++) block(x+.3+i*.3,1.1,z+2.78,.2,.65+(i%2)*.15,.15,['#b789a2','#8b9fb7','#d9be8e'][i%3])
        block(x+.35,.65,z+3.05,1.25,.15,.4,'#b59179')
        for(const dx of [.45,1.35]) block(x+dx,.5,z+3.1,.12,.15,.25,'#9b7b69')
        block(x+.55,3.1,z+.9,.85,.12,.65,'#8b9fb7')
        block(x+.6,3.22,z+.95,.75,.08,.55,'#fff0d6')
      }
    }
    storefront('Petal & Stem Florist',-7.5,-11.25,'#c7d8be','#9bad8c')
    storefront('Sugar Cloud Bakery',-3,-11.25,'#ead0db','#cea1c1',true)
    storefront('Ribbon Boutique',1.5,-11.25,'#d4c7df','#a495ba')
    place = 'Lavender House'; home(7.5,-11.25,'#d5c5df')
    place = 'Rosewood House'; home(-12,2,'#e6bfc0')
    place = 'Sunflower House'; home(9,2,'#ead8ac')
    place = null
    // Voxel trees and flowers follow deterministic placement rules.
    for (const [x, z] of [[-7, 1.75], [-2.25, 3], [-1.75, 5.25], [7, 1.75], [1.75, -6], [-7.5, -5.75], [4.75, 5.5]]) {
      block(x, .25, z, .25, 1.75, .25, '#9b7c6a')
      block(x - .5, 1.75, z - .5, 1.25, .75, 1.25, 'leaf')
      block(x - .25, 2.5, z - .25, .75, .5, .75, 'leaf')
    }
    for (const x of [-7.25, -.75, 7.25]) {
      block(x, .5, 1.25, .25, 1.75, .25, '#867c8e')
      block(x - .25, 2.25, 1, .75, .25, .75, '#ffe7b1')
    }
    place = 'School'
    block(-6.75, 3.25, -5.5, 5.25, .25, 2.75, 'snow')
    place = 'Petal Mall'
    block(2, 3.25, -5.75, 5.25, .25, 3.25, 'snow')
    place = 'Willow Apartments'
    block(5.25, 4.25, 2.25, 2.25, .25, 3, 'snow')

    // Slightly overlap neighboring cubes so shadow rays cannot slip through voxel seams.
    const geometry = new THREE.BoxGeometry(1.001, 1.001, 1.001)
    const meshes = [], houseMeshes = [], textures = [], labelMaterials = []
    const matrix = new THREE.Matrix4()
    for (const { color, house, place, points } of buckets.values()) {
      const material = new THREE.MeshStandardMaterial({ color: palette[color] || color, roughness: 1 })
      const mesh = new THREE.InstancedMesh(geometry, material, points.length)
      points.forEach(([x, y, z, sx, sy, sz], i) => { matrix.makeScale(sx, sy, sz); matrix.setPosition(x, y, z); mesh.setMatrixAt(i, matrix) })
      mesh.castShadow = true; mesh.receiveShadow = true
      mesh.userData.place = place
      mesh.userData.palette = color
      scene.add(mesh); meshes.push(mesh)
      if (house) houseMeshes.push(mesh)
    }
    function label(text, x, y, z, house = false) {
      const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128
      const context = canvas.getContext('2d')
      context.fillStyle = house ? '#805776' : '#faf2e9'; context.fillRect(0, 0, 512, 128)
      context.font = '600 46px "Avenir Next", "Trebuchet MS", sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'
      context.fillStyle = house ? '#ffffff' : '#55475d'; context.fillText(text, 256, 64)
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; textures.push(texture)
      const material = new THREE.SpriteMaterial({ map: texture, depthTest: false }); labelMaterials.push(material)
      const sprite = new THREE.Sprite(material); sprite.position.set(x, y, z); sprite.scale.set(3.5, .875, 1)
      sprite.renderOrder = 10; scene.add(sprite)
      if (house) { sprite.userData.place = 'Your house'; houseMeshes.push(sprite) }
    }
    label('SCHOOL', -4.25, 5.15, -3.5)
    label('YOUR HOUSE ↗', -5, 4.65, 3.25, true)
    const sunlight = new THREE.DirectionalLight('#fff1d8', 2.4)
    sunlight.position.set(-8, 18, 9); sunlight.castShadow = true
    sunlight.shadow.mapSize.set(2048, 2048)
    Object.assign(sunlight.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19 })
    sunlight.shadow.normalBias = .06
    const hemisphere = new THREE.HemisphereLight('#fff3ef', '#b1a4b8', 2)
    const streetLights = []
    const streetBulbs = []
    const bulbGeometry = new THREE.SphereGeometry(.18, 12, 8)
    for (const x of [-7.25, -.75, 7.25]) {
      const bulbMaterial = new THREE.MeshStandardMaterial({ color: '#6e6470', emissive: '#000000', emissiveIntensity: 0 })
      const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial)
      bulb.position.set(x + .125, 2.38, 1.375)
      const light = new THREE.SpotLight('#ffd79a', 0, 9, Math.PI / 3.5, .55, 2)
      light.position.copy(bulb.position); light.position.y -= .1
      const target = new THREE.Object3D()
      target.position.set(x + .125, .1, 1.375)
      light.target = target
      light.castShadow = true
      light.shadow.mapSize.set(512, 512)
      light.shadow.camera.near = .2
      light.shadow.camera.far = 10
      light.shadow.bias = -.001
      light.shadow.normalBias = .035
      scene.add(bulb, light, target); streetBulbs.push(bulb); streetLights.push(light)
    }
    scene.add(sunlight, hemisphere)
    const playerScene = createPlayerScene(scene)
    playerScene.setPose(playerPoseRef.current)
    const characterScene = createMeetingPlaces(scene)
    const walkingNeighbors = createWalkingNeighbors(scene)
    worldRef.current = { scene, meshes, sunlight, hemisphere, streetLights, streetBulbs, characterScene, walkingNeighbors, playerScene }
    const raycaster = new THREE.Raycaster()
    function hit(event) {
      const rect = renderer.domElement.getBoundingClientRect()
      raycaster.setFromCamera(new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1), camera)
      const hits = raycaster.intersectObjects([...walkingNeighbors.pickables, ...characterScene.pickables, ...meshes, ...houseMeshes.filter((mesh) => mesh.isSprite)].filter((mesh) => mesh.visible), false)
      // Name labels are rendered above the scene, so clicking a visible label
      // must select it even if an intervening building is closer to the camera.
      return (hits.find(({ object }) => object.isSprite && object.userData.neighborId) ?? hits[0])?.object.userData
    }
    let down
    const pointerDown = (event) => { down = [event.clientX, event.clientY] }
    const pointerUp = (event) => {
      if (down && Math.hypot(event.clientX - down[0], event.clientY - down[1]) < 6) {
        const target = hit(event)
        if (target?.neighborId) encounterRef.current?.(target.neighborId)
        if (target?.place === 'Your house') enterRef.current()
        const venue = venueForPlace(target?.place)
        const neighbor = venue && characters.find((character) => character.venueId === venue.id)
        if (neighbor) meetRef.current(neighbor.id)
      }
      down = null
      pointerMove(event)
    }
    const hideTooltip = () => { if (tooltipRef.current) tooltipRef.current.hidden = true }
    const pointerMove = (event) => {
      const target = hit(event)
      const name = target?.place
      const neighbor = target?.neighborId && characters.find((person) => person.id === target.neighborId)
      renderer.domElement.style.cursor = neighbor || name === 'Your house' || venueForPlace(name) ? 'pointer' : 'grab'
      const tooltip = tooltipRef.current
      if (!tooltip) return
      tooltip.hidden = (!name && !neighbor) || name === 'Your house' || name === 'School' || !!down
      const venue = venueForPlace(name)
      tooltip.textContent = neighbor ? `${neighbor.name} · Click to say hello` : venue ? `Invite ${characters.find((character) => character.venueId === venue.id)?.name} to ${venue.name}` : name || ''
      const rect = mount.getBoundingClientRect()
      tooltip.style.left = `${Math.max(8,Math.min(event.clientX-rect.left+14,mount.clientWidth-230))}px`
      tooltip.style.top = `${Math.max(8,event.clientY-rect.top-42)}px`
    }
    controls.addEventListener('change', hideTooltip)
    renderer.domElement.addEventListener('pointerleave', hideTooltip)
    renderer.domElement.addEventListener('pointerdown', pointerDown)
    renderer.domElement.addEventListener('pointerup', pointerUp)
    renderer.domElement.addEventListener('pointermove', pointerMove)
    const shaders = createWorldShaders(renderer, scene, camera, 'neighborhood')
    shadersRef.current = shaders
    const weatherScene = createWeatherScene(scene, false)
    const resize = () => {
      camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight)
      camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight)
      shaders.resize(mount.clientWidth, mount.clientHeight)
    }
    qualityRef.current = (resolution) => { renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2) * resolution / 100); resize() }
    const observer = new ResizeObserver(resize); observer.observe(mount); resize()
    const cameraRay = new THREE.Raycaster()
    const street = createStreetView(camera, controls, renderer.domElement, () => exitStreetRef.current(), {
      initialPose: playerPoseRef.current,
      onPose(pose) { playerPoseRef.current = pose; playerScene.setPose(pose) },
      resolveCamera(target, desired) {
        const candidate = desired.clone()
        const visibleMeshes = meshes.filter((mesh) => mesh.visible)
        // Raise the follow camera above a roof before moving it close to the player.
        for (let attempt = 0; attempt < 4; attempt++) {
          const direction = candidate.clone().sub(target)
          const distance = direction.length()
          cameraRay.set(target, direction.normalize()); cameraRay.far = distance
          const obstacle = cameraRay.intersectObjects(visibleMeshes, false)[0]
          if (!obstacle) return candidate
          if (attempt === 3) return target.clone().addScaledVector(direction, Math.max(.15, obstacle.distance - .2))
          candidate.y += 1.5
        }
        return candidate
      },
    })
    streetRef.current = street
    let previousTime = performance.now()
    let nearbyId = null
    let frame
    const draw = () => { const now = performance.now(); const dt = Math.min(.05,(now-previousTime)/1000); street.tick(dt); playerScene.animate(dt); walkingNeighbors.animate(dt, clockRunningRef.current); const nextNearby = streetModeRef.current && playerRef.current ? walkingNeighbors.nearby(playerPoseRef.current.x, playerPoseRef.current.z) : null; if (nextNearby !== nearbyId) { nearbyId = nextNearby; nearbyRef.current?.(nextNearby) } previousTime=now; if (controls.enabled) controls.update(); const current = weatherRef.current; const atmosphere = current ? weatherScene.update(current.weather, current.simulation, current.season) : null; shaders.render(atmosphere); frame = requestAnimationFrame(draw) }; draw()
    return () => {
      street.dispose(); streetRef.current = null
      cameraStateRef.current = { position: camera.position.clone(), target: controls.target.clone() }
      qualityRef.current = null
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose()
      renderer.domElement.removeEventListener('pointerdown', pointerDown)
      renderer.domElement.removeEventListener('pointerup', pointerUp)
      renderer.domElement.removeEventListener('pointermove', pointerMove)
      renderer.domElement.removeEventListener('pointerleave', hideTooltip)
      controls.removeEventListener('change', hideTooltip)
      hideTooltip()
      geometry.dispose(); meshes.forEach((mesh) => { mesh.dispose(); mesh.material.dispose() })
      bulbGeometry.dispose(); streetBulbs.forEach((bulb) => bulb.material.dispose())
      textures.forEach((texture) => texture.dispose()); labelMaterials.forEach((material) => material.dispose())
      playerScene.dispose()
      characterScene.dispose()
      walkingNeighbors.dispose()
      weatherScene.dispose()
      shaders.dispose(); shadersRef.current = null
      renderer.dispose(); renderer.domElement.remove(); worldRef.current = null
    }
  }, [voxelDensity, houseOptions, playerPoseRef])

  useEffect(() => {
    const world = worldRef.current
    if (!world) return
    const solar = getSolarState(dayPhase, season.id)
    const daylight = solar.daylight
    const sky = new THREE.Color('#17172f').lerp(new THREE.Color(season.sky), daylight)
    world.scene.background = sky
    const sunColor = new THREE.Color('#ff8a5c').lerp(new THREE.Color(season.light), 1 - solar.horizonWarmth)
    world.sunlight.color.copy(sunColor); world.sunlight.intensity = season.intensity * daylight
    world.sunlight.position.set(solar.direction.x * 24, solar.direction.y * 24, solar.direction.z * 24)
    world.hemisphere.intensity = .35 + daylight * 1.65
    world.hemisphere.color.set(daylight > .35 ? '#fff3ef' : '#7779ad')
    world.meshes.forEach((mesh) => {
      const key = mesh.userData.palette
      if (key === 'grass') mesh.material.color.set(season.ground)
      if (key === 'leaf') mesh.material.color.set(season.leaves)
      if (key === 'snow') mesh.visible = season.id === 'winter'
      if (key === 'flower') { mesh.visible = season.id !== 'winter'; mesh.material.color.set(season.id === 'autumn' ? '#d79858' : season.id === 'summer' ? '#f3d68c' : '#f1b1c7') }
    })
  }, [season, dayPhase, voxelDensity, houseOptions])

  useEffect(() => {
    const world = worldRef.current
    if (!world) return
    const solar = getSolarState(dayPhase, season.id)
    const palette = { warm: '#ffd08a', rose: '#ffc0cf', cool: '#d8e7ff' }
    const color = palette[streetLightOptions.tone] || palette.warm
    const power = streetLightOptions.behavior === 'off' ? 0 : streetLightOptions.behavior === 'always' ? 1 : 1 - solar.daylight
    const intensity = power * (streetLightOptions.brightness / 100) * 12
    world.streetLights.forEach((light) => { light.color.set(color); light.intensity = intensity })
    world.streetBulbs.forEach((bulb) => {
      bulb.material.color.set(intensity > .08 ? color : '#6e6470')
      bulb.material.emissive.set(color)
      bulb.material.emissiveIntensity = intensity * .65
    })
  }, [dayPhase, season, streetLightOptions, voxelDensity, houseOptions])

  useEffect(() => { worldRef.current?.playerScene.setPlayer(player); streetRef.current?.setPlayerVisible(!!player) }, [player, voxelDensity, houseOptions])

  useEffect(() => {
    worldRef.current?.characterScene.update(timeOfDay)
    worldRef.current?.walkingNeighbors.update(timeOfDay, worldDay + dayPhase, neighborAgents)
  }, [timeOfDay, worldDay, dayPhase, neighborAgents, voxelDensity, houseOptions])

  useEffect(() => { shadersRef.current?.setMode(shaderMode) }, [shaderMode, voxelDensity, houseOptions])

  useEffect(() => { qualityRef.current?.(renderResolution) }, [renderResolution, voxelDensity, houseOptions])

  useEffect(() => { streetRef.current?.setMode(streetView); worldRef.current?.playerScene.setFollowing(streetView) }, [streetView, voxelDensity, houseOptions])

  return <div ref={mountRef} className="room-canvas" role="group" aria-label={`Voxel neighborhood in ${season.name.toLowerCase()}, with a school, mall, library, café, ramen shop, and houses. Neighbors walk through the streets during their available hours. Click a neighbor or their activity building to meet them. Use the My room button to go inside.`}>{streetView && <div className="street-controls" aria-label="Street view movement"><span>{player ? 'Follow your character · Drag to turn · WASD to walk · Esc to exit' : 'Street view · Drag to look · WASD to walk · Esc to exit'}</span><div>{[['left','↶ Turn left'],['forward','↑ Walk forward'],['right','Turn right ↷'],['strafeLeft','← Step left'],['back','↓ Walk back'],['strafeRight','Step right →']].map(([action,label]) => <button key={action} type="button" onClick={() => streetRef.current?.action(action)}>{label}</button>)}</div></div>}<div ref={tooltipRef} className="place-tooltip" role="tooltip" hidden />{unavailable && <p className="graphics-fallback">The neighborhood needs WebGL. Please enable hardware acceleration to view it. You can still choose a season and enter your room.</p>}</div>
}
