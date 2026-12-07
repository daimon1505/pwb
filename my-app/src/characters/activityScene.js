import * as THREE from 'three'
import { createCharacterModel } from './model.js'

// Interior meeting places: the neighbor sits opposite the player, with shared objects on a table.
export function createActivityScene(scene, character) {
  const stage = new THREE.Group(); stage.name = `interior-${character.venueId}`; scene.add(stage)
  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const materials = new Map(), textures = [], steam = []
  function box(x, y, z, w, h, d, color, name = '') {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 1 }))
    const mesh = new THREE.Mesh(geometry, materials.get(color))
    mesh.name = name; mesh.position.set(x, y, z); mesh.scale.set(w, h, d)
    mesh.castShadow = true; mesh.receiveShadow = true; stage.add(mesh)
    return mesh
  }
  function sign(text, x, y, z, width, height, background = '#fff1d9') {
    const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 180
    const context = canvas.getContext('2d')
    context.fillStyle = background; context.fillRect(0, 0, 768, 180)
    context.fillStyle = '#674d55'; context.font = '600 44px "Avenir Next", "Trebuchet MS", sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'
    context.fillText(text, 384, 90, 720)
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; textures.push(texture)
    const material = new THREE.MeshBasicMaterial({ map: texture }); materials.set(`sign-${text}`, material)
    const plaque = new THREE.Mesh(geometry, material); plaque.position.set(x, y, z); plaque.scale.set(width, height, .06); stage.add(plaque)
  }
  const kind = character.activity.scene
  const wall = kind === 'ramen' ? '#e7c5a0' : kind === 'books' ? '#cbd3cf' : '#ecd2cd'
  box(0, -.15, .3, 12, .25, 7, '#c6a489', 'floor')
  for (let x = -5.75; x < 6; x += .5) box(x, -.01, .3, .015, .02, 6.9, '#ad8c75')
  box(0, 2.15, -2, 12, 4.3, .2, wall, 'interior-wall')
  box(-5.9, 2.15, .4, .2, 4.3, 5, wall); box(5.9, 2.15, .4, .2, 4.3, 5, wall)
  box(0, .5, -1.85, 12, 1, .12, kind === 'ramen' ? '#ac7961' : '#ad9c8d')
  box(0, 3.85, -1.5, 12, .18, .4, '#a7816b', 'ceiling-beam')
  function pendant(x, color) {
    box(x, 3.45, -.8, .035, .65, .035, '#7c6761')
    box(x, 3.05, -.8, .48, .48, .48, color, 'hanging-lamp')
    box(x, 2.78, -.8, .32, .05, .32, '#fff2cb')
  }
  function plant(x, y, z) {
    box(x, y, z, .38, .4, .38, '#c6a18a')
    box(x, y + .42, z, .52, .55, .5, '#91a47a')
    box(x + .18, y + .66, z, .28, .33, .3, '#aabc90')
  }
  function window(x) {
    box(x, 2.15, -1.82, 2.7, 2.1, .08, '#fff1df', 'cafe-window')
    box(x, 2.15, -1.75, 2.45, 1.87, .08, '#b9d7d8')
    // A miniature view out to the street, framed by the indoor window.
    box(x-.5, 1.75, -1.68, 1.25, .95, .05, '#d0a6b7')
    box(x-.5, 2.27, -1.65, 1.4, .17, .08, '#a87e9a')
    for (const dx of [-.85,-.3]) box(x+dx,1.9,-1.6,.28,.32,.03,'#fff0ce')
    box(x+.7,1.75,-1.65,.16,1,.04,'#997968'); box(x+.7,2.3,-1.6,.65,.65,.06,'#a4b98b')
    box(x, 2.15, -1.5, .07, 1.92, .12, '#fff1df'); box(x, 2.15, -1.5, 2.5, .07, .12, '#fff1df')
    box(x, 1.1, -1.45, 2.8, .13, .45, '#c29b7d')
  }
  function bookshelf(x) {
    box(x, 1.85, -1.6, 1.6, 3.3, .35, '#9c7c66', 'bookshelf')
    for (const y of [.6, 1.3, 2, 2.7]) {
      box(x, y-.28, -1.3, 1.5, .1, .5, '#d0b392')
      for (let index=0;index<7;index++) box(x-.6+index*.2,y,-1.27,.15,.4+(index%3)*.06,.3,['#8b9fb7','#c492a6','#c6b77d','#91a48f'][index%4])
    }
  }
  if (kind === 'ramen') {
    // Kitchen pass, menu board, ceramic bowls, and lanterns establish the noodle shop interior.
    box(-2.3, 2.05, -1.8, 2.1, 1.6, .15, '#805c50', 'kitchen-pass')
    box(-2.3, 2.08, -1.68, 1.85, 1.3, .09, '#bba48b')
    box(-2.3, 1.35, -1.2, 2.3, .16, 1.2, '#8e6653', 'kitchen-counter')
    for (const x of [-2.9,-2.25,-1.6]) box(x,1.53,-1.2,.4,.2,.32,'#eee0c5')
    box(2.5, 2.3, -1.75, 1.45, 1.85, .1, '#69594f', 'ramen-menu')
    sign('TODAY’S RAMEN',2.5,2.85,-1.65,1.3,.3)
    for (const y of [2.5,2.15,1.8]) { box(2.32,y,-1.64,.85,.05,.02,'#e2c8a1'); box(2.96,y,-1.64,.15,.05,.02,'#e2c8a1') }
    pendant(-1.25,'#e5aa88'); pendant(1.65,'#e5aa88')
    sign(character.location,.25,3.12,-1.8,2.45,.32)
  } else if (kind === 'books') {
    for (const x of [-2.6,2.6]) bookshelf(x)
    box(.2, 2.35, -1.78, 2.35, 1.35, .12, '#e5d8ba')
    sign(character.location,.2,3.14,-1.65,2.1,.32)
    sign('Take your time. Read a little.',.2,2.15,-1.64,2.1,.3)
    pendant(-1.25,'#aec1b1'); pendant(1.65,'#aec1b1')
  } else {
    window(-2.4); window(2.4)
    sign(character.location,.2,3.12,-1.8,2.4,.32)
    box(-3.9, 1.1, -.5, 1.1, 1.2, .8, '#bd967e', 'coffee-counter')
    box(-3.9, 1.8, -.5, .7, .5, .55, '#9b8f9d', 'coffee-machine')
    plant(3.9,.3,-.4)
    pendant(-1.2,'#dcb6c6'); pendant(1.6,'#dcb6c6')
  }
  // A bench and table shared with the player. Props are placed here, never attached to the neighbor.
  box(.35,.98,-.75,1.75,1.1,.2,kind==='ramen'?'#bd8990':'#b5ada2','seat-back')
  box(.35,.95,-.3,1.75,.14,.85,'#b18c74','seat')
  const neighbor = createCharacterModel({ ...character, prop: null, pose: 'seated' })
  neighbor.group.position.set(.35,.25,-.25); neighbor.group.scale.setScalar(1.55)
  stage.add(neighbor.group)
  box(.25,1.3,1.05,3.4,.16,1.9,kind==='books'?'#bb9b7e':'#c79876','activity-table')
  for(const x of [-1.2,1.7]) for(const z of [.35,1.8]) box(x,.6,z,.15,1.2,.15,'#9b765f')
  function bowl(x,z) {
    box(x,1.55,z,.49,.3,.42,'#f7dfba','table-ramen-bowl')
    box(x,1.71,z,.42,.02,.35,'#b6884d')
    box(x-.06,1.73,z,.22,.025,.2,'#f0ce8e')
    box(x+.1,1.74,z-.06,.12,.03,.12,'#f9e4bf')
    for (const offset of [-.04,.04]) box(x+offset,1.76,z+.2,.025,.025,.65,'#79503a')
    for (let index=0;index<3;index++) {
      const puff=box(x+(index-1)*.08,1.9,z,.045,.09,.045,'#fff5e5'); puff.castShadow=false
      steam.push({puff,x:puff.position.x,z,phase:index*1.7})
    }
  }
  function openBook(x,z,cover='#91a6b8') {
    box(x,1.41,z,.9,.07,.65,cover,'open-book')
    for(const side of [-1,1]) {
      const page=box(x+side*.22,1.47,z,.42,.045,.58,'#fff1db'); page.rotation.z=side*-.08
      for(let i=0;i<4;i++) box(x+side*.22,1.5,z-.18+i*.11,.28,.01,.015,'#c7b79e')
    }
  }
  if(kind==='ramen') { bowl(.65,.55); bowl(-.7,1.5) }
  else if(kind==='books') {
    openBook(.45,.65)
    for(let i=0;i<3;i++) box(-.85,1.45+i*.09,1.1,.55,.07,.7,['#9facc4','#c699ad','#ded1ad'][i],'table-book')
    box(1.55,1.68,.2,.13,.65,.13,'#968575'); box(1.55,2.02,.2,.55,.2,.5,'#c9d4b7','reading-lamp')
  } else {
    for(const [x,z] of [[.9,.65],[-.8,1.4]]) {
      box(x,1.42,z,.45,.04,.42,'#ebdfca','saucer')
      box(x,1.58,z,.25,.3,.25,'#f6eadb','coffee-cup'); box(x,1.74,z,.19,.01,.19,'#80563e')
      box(x+.18,1.6,z,.1,.15,.1,'#f6eadb')
    }
    openBook(-.25,.6,'#b89bc7')
    box(.25,1.5,.8,.035,.035,.55,'#7b9271','pencil')
    box(.6,1.46,1.6,.6,.06,.4,'#f3e4ce'); box(.6,1.56,1.6,.4,.15,.27,'#cca16e','pastry')
  }
  return {
    update(time, playerSpeaking, finished, reducedMotion) {
      neighbor.group.rotation.z = !reducedMotion && !playerSpeaking && !finished ? Math.sin(time*3)*.008 : 0
      steam.forEach(({puff,x,z,phase}) => puff.position.set(x+(reducedMotion?0:Math.sin(time+phase)*.035),1.9+(reducedMotion?phase*.03:(time*.25+phase*.1)%.4),z))
    },
    dispose() {
      scene.remove(stage); neighbor.dispose(); geometry.dispose()
      materials.forEach((material)=>material.dispose()); textures.forEach((texture)=>texture.dispose())
    },
  }
}
