import * as THREE from 'three'
import { defaultAppearance } from './appearance.js'

// One cube-built model shared by portraits, neighbors, and the player in both scenes.
// All measurements are in world units; feet sit at y=0, hair ends at y=1.8.
export function createCharacterModel(options = {}) {
  const look = { ...defaultAppearance, ...options }
  const group = new THREE.Group()
  group.name = 'voxel-character'
  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const materials = new Map()
  const pickables = []
  function cube(parent, name, x, y, z, w, h, d, color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 1 }))
    const mesh = new THREE.Mesh(geometry, materials.get(color))
    mesh.name = name; mesh.position.set(x, y, z); mesh.scale.set(w, h, d)
    mesh.castShadow = true; mesh.receiveShadow = true
    parent.add(mesh); pickables.push(mesh)
    return mesh
  }
  const legs = [-1, 1].map((side) => {
    const limb = new THREE.Group(); limb.position.set(side * .14, .57, 0); group.add(limb)
    cube(limb, 'trousers', 0, -.23, 0, .25, .46, .3, look.pantsColor)
    cube(limb, 'shoe', 0, -.51, .045, .26, .12, .39, '#55454a')
    return limb
  })
  cube(group, 'top', 0, .84, 0, .59, .55, .36, look.color)
  cube(group, 'hem', 0, .58, 0, .63, .1, .4, look.color)
  if (look.jacket) {
    cube(group, 'shirt', 0, .87, .187, .17, .49, .025, '#f5e5ca')
    cube(group, 'left-lapel', -.16, 1.08, .21, .19, .12, .1, look.color)
    cube(group, 'right-lapel', .16, 1.08, .21, .19, .12, .1, look.color)
  }
  const arms = [-1, 1].map((side) => {
    const limb = new THREE.Group(); limb.position.set(side * .4, 1.06, 0); group.add(limb)
    cube(limb, 'sleeve', 0, -.21, 0, .2, .42, .3, look.color)
    cube(limb, 'hand', 0, -.47, .015, .18, .14, .22, look.skinColor)
    return limb
  })
  cube(group, 'neck', 0, 1.14, 0, .19, .15, .22, look.skinColor)
  cube(group, 'face', 0, 1.39, 0, .53, .46, .43, look.skinColor)
  cube(group, 'hair-cap', 0, 1.64, -.025, .59, .15, .49, look.hairColor)
  cube(group, 'hair-crown', -.06, 1.75, -.035, .38, .09, .4, look.hairColor)
  cube(group, 'hair-back', 0, 1.44, -.23, .59, .35, .12, look.hairColor)
  cube(group, 'fringe', -.16, 1.56, .22, .27, .19, .09, look.hairColor)
  cube(group, 'fringe-step', .08, 1.62, .22, .21, .09, .09, look.hairColor)
  if (look.hairStyle === 'long' || look.hairStyle === 'bob') {
    const length = look.hairStyle === 'long' ? .64 : .39
    for (const side of [-1, 1]) cube(group, 'side-hair', side * .3, 1.58 - length / 2, -.04, .13, length, .46, look.hairColor)
    cube(group, 'back-hair', 0, 1.58 - length / 2, -.25, .59, length, .14, look.hairColor)
  } else cube(group, 'side-hair', -.29, 1.49, -.05, .1, .25, .36, look.hairColor)
  for (const side of [-1, 1]) cube(group, 'eye', side * .12, 1.4, .225, .055, .07, .025, '#342b30')

  if (look.prop === 'ramen') {
    arms[0].rotation.x = -.75; arms[1].rotation.x = -.75
    cube(group, 'ramen-bowl', 0, .85, .48, .42, .19, .34, '#f4dfb8')
    cube(group, 'bowl-base', 0, .73, .48, .29, .08, .25, '#f4dfb8')
    cube(group, 'broth', 0, .95, .48, .34, .025, .26, '#cea36a')
    cube(group, 'noodles', -.04, .97, .49, .19, .025, .15, '#eed095')
    for (const x of [.06, .15]) cube(group, 'chopstick', x, 1.1, .45, .025, .3, .025, '#79503a')
  }
  if (look.prop === 'book' || look.prop === 'sketchbook') {
    arms[0].rotation.x = -.65
    const cover = look.prop === 'book' ? '#ead6b4' : '#bc9ac9'
    const book = new THREE.Group(); book.position.set(-.15, .86, .36); book.rotation.z = -.12; group.add(book)
    cube(book, look.prop, 0, 0, 0, .32, .47, .13, cover)
    cube(book, 'pages', .015, 0, .075, .27, .4, .025, '#fff1d9')
    cube(book, 'front-cover', 0, 0, .1, .32, .47, .025, cover)
  }
  if (look.pose === 'seated') {
    legs.forEach((leg) => { leg.rotation.x = -Math.PI / 2 })
    arms.forEach((arm) => { arm.rotation.x = -.65 })
  }
  let phase = 0
  return {
    group, pickables,
    animate(dt, moving) {
      if (look.pose === 'seated') return
      phase += moving ? dt * 9 : 0
      const swing = moving ? Math.sin(phase) * .4 : 0
      legs[0].rotation.x = swing; legs[1].rotation.x = -swing
      if (!look.prop) { arms[0].rotation.x = -swing * .7; arms[1].rotation.x = swing * .7 }
    },
    dispose() { geometry.dispose(); materials.forEach((material) => material.dispose()) },
  }
}

export function createNameLabel(text, { player = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 112
  const context = canvas.getContext('2d')
  context.fillStyle = player ? '#765783' : '#fff8fc'; context.fillRect(0, 0, 512, 112)
  let size = 42
  context.font = `600 ${size}px "Avenir Next", "Trebuchet MS", sans-serif`
  while (context.measureText(text).width > 470 && size > 16) context.font = `600 ${--size}px "Avenir Next", "Trebuchet MS", sans-serif`
  context.fillStyle = player ? '#ffffff' : '#66435e'
  context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(text, 256, 56)
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false })
  const sprite = new THREE.Sprite(material)
  sprite.position.set(0, 2.13, 0); sprite.scale.set(2.3, .5, 1); sprite.renderOrder = 11
  return { sprite, dispose() { texture.dispose(); material.dispose() } }
}
