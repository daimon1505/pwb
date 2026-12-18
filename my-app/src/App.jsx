import { useState, useEffect, useRef, useReducer, useCallback, useMemo } from 'react'
import './App.css'
import RoleplayPanel from './RoleplayPanel'
import RelationshipOverview from './RelationshipOverview.jsx'
import StoryFrame from './StoryFrame'
import DialogueTree, { DialogueTreeControls } from './DialogueTree'
import { buildDialogueTree } from './characters/dialogueTree.js'
import { getCharacter, isAvailable } from './characters/roster.js'
import { locationLabel } from './characters/neighborhoodRoutes.js'
import { createNeighborLife, neighborLifeReducer } from './characters/neighborLife.js'
import { initialSocialState, socialReducer, relationshipFor, threadForNight, nightFor } from './characters/relationships.js'
import ControlSection from './ControlSection'
import WeatherControls from './WeatherControls'
import WeatherReadout from './WeatherReadout.jsx'
import { generateDailyWeather, weatherCondition, initialSimulation, stepWeather, resetSimulation } from './weatherSimulation'
import RoomCanvas from './RoomCanvas'
import NeighborhoodCanvas from './NeighborhoodCanvas'
import { seasons } from './seasons'
import { shaderOptions } from './worldShaders'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { createUserProfile } from './profile'
import { signUp, signIn, logOut } from './auth'
import { getSolarState } from './solarCycle'
import GameTutorial from './GameTutorial'
import DayNightControls from './DayNightControls'
import GameGuidance from './GameGuidance.jsx'
import HomeActivities from './HomeActivities.jsx'
import PhoneInbox from './PhoneInbox.jsx'
import { canText } from './characters/textStories.js'
import { morningAfter } from './homeActivities.js'
import { DAY_DURATION_MS, formatWorldTime, advanceToPhase } from './worldClock'
import { createSoundPlayer } from './sounds.js'

const panels = [['world', 'World building'], ['story', 'Characters & story'], ['dialogue', 'Dialogue tree']]
const TUTORIAL_SEEN_KEY = 'pwb-neighborhood-tutorial-v1'
const SOUND_SETTINGS_KEY = 'pwb-sound-settings-v1'

function readSoundSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SOUND_SETTINGS_KEY) || '{}')
    return { enabled: typeof saved.enabled === 'boolean' ? saved.enabled : true, volume: Number.isFinite(saved.volume) ? Math.max(0, Math.min(100, saved.volume)) : 40 }
  } catch { return { enabled: true, volume: 40 } }
}

function App() {
  const previewRef = useRef(null)
  const panelRef = useRef(null)
  const helpRef = useRef(null)
  const soundRef = useRef(null)
  const [soundSettings, setSoundSettings] = useState(readSoundSettings)
  const [tutorialOpen, setTutorialOpen] = useState(() => {
    try { return localStorage.getItem(TUTORIAL_SEEN_KEY) !== 'seen' } catch { return true }
  })
  const [timeRunning, setTimeRunning] = useState(true)
  const [visitNotice, setVisitNotice] = useState(null)
  const [spottedNeighbor, setSpottedNeighbor] = useState(null)
  const [nearbyNeighbor, setNearbyNeighbor] = useState(null)
  const [homeNotice, setHomeNotice] = useState(null)
  const [phoneOpen, setPhoneOpen] = useState(false)
  const [lampOn, setLampOn] = useState(true)
  const panelScrollRef = useRef({ world: 0, story: 0, dialogue: 0 })
  const playerPoseRef = useRef({ x: -5, y: .5, z: .6, yaw: 0, moving: false })
  const [social, dispatchSocial] = useReducer(socialReducer, initialSocialState)
  const [neighborLife, dispatchNeighborLife] = useReducer(neighborLifeReducer, undefined, () => createNeighborLife(.34))
  const neighborContextRef = useRef({ season: 'spring', weather: 'clear', relationships: {} })
  const [worldDay, setWorldDay] = useState(0)
  const [panelTab, setPanelTab] = useState('world')
  const treeActive = panelTab === 'dialogue'
  const conversationPaused = !!social.encounter || treeActive || phoneOpen
  const clockPaused = conversationPaused || tutorialOpen || !timeRunning
  const [treeCharacterId, setTreeCharacterId] = useState('jane')
  const [treeContext, setTreeContext] = useState(null)
  const [treePersona, setTreePersona] = useState(null)
  const [treeNodeId, setTreeNodeId] = useState('')
  const [treeLayers, setTreeLayers] = useState({ replies: true, effects: true, memories: false })
  const baseTreePerson = getCharacter(treeCharacterId)
  const treePerson = useMemo(() => treePersona ? { ...baseTreePerson, persona: { ...baseTreePerson.persona, ...treePersona } } : baseTreePerson, [baseTreePerson, treePersona])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [seasonIndex, setSeasonIndex] = useState(0)
  const [autoSeasons, setAutoSeasons] = useState(true)
  const [dayPhase, setDayPhase] = useState(.34)
  const [seasonDay, setSeasonDay] = useState(1)
  const [timeSpeed, setTimeSpeed] = useState(1)
  const simulatedDaysRef = useRef(.34)
  const seasonEpochRef = useRef(0)
  const [voxelDensity, setVoxelDensity] = useState(2)
  const [renderResolution, setRenderResolution] = useState(100)
  const [houseOptions, setHouseOptions] = useState({
    stories: 2,
    roofStyle: 'gable',
    porchStyle: 'stoop',
    chimney: true,
    dormer: false,
  })
  const [streetLightOptions, setStreetLightOptions] = useState({ behavior: 'automatic', tone: 'warm', brightness: 70 })
  const [shaderSelection, setShaderMode] = useState('distance')
  const shaderMode = shaderOptions.some((option) => option.id === shaderSelection) ? shaderSelection : 'distance'
  const [manualWeather, setWeather] = useState(() => generateDailyWeather(0, 'spring'))
  const [automaticWeather, setAutomaticWeather] = useState(true)
  const [simulation, setSimulation] = useState(initialSimulation)
  const [streetView, setStreetView] = useState(false)
  const [view, setView] = useState('neighborhood')
  const season = seasons[seasonIndex]
  const weather = useMemo(() => ({ ...(automaticWeather ? generateDailyWeather(worldDay, season.id) : manualWeather), automatic: automaticWeather }), [automaticWeather, worldDay, season.id, manualWeather])
  const currentWeather = weatherCondition(weather, season.id)
  const tree = useMemo(() => buildDialogueTree(treePerson, treeContext ?? (social.encounter?.characterId === treePerson.id ? social.encounter.storyBond : { ...relationshipFor({ relationships: social.relationships }, treePerson.id), weather: currentWeather }), worldDay), [treePerson, treeContext, social.relationships, social.encounter, worldDay, currentWeather])
  const selectedTreeNode = tree.nodes.find((node) => node.id === treeNodeId) ?? tree.leaves[0]
  const solarState = getSolarState(dayPhase, season.id)
  const timeOfDay = solarState.altitude > 6 * Math.PI / 180 ? 'Day' : solarState.altitude > -6 * Math.PI / 180 ? (solarState.rising ? 'Dawn' : 'Dusk') : 'Night'
  const spottedPerson = spottedNeighbor ? getCharacter(spottedNeighbor) : null
  const spottedAvailable = isAvailable(spottedPerson, timeOfDay)
  const spottedAgent = spottedPerson ? neighborLife.agents[spottedPerson.id] : null
  const spottedPosition = spottedAgent ? { location: locationLabel(spottedAgent.x, spottedAgent.z) } : null
  const nearbyPerson = nearbyNeighbor ? getCharacter(nearbyNeighbor) : null
  const nearbyOffer = nearbyNeighbor ? neighborLife.agents[nearbyNeighbor]?.lastOffer : null
  const hasNearbyOffer = nearbyOffer?.status === 'pending' && nearbyOffer.day === worldDay && isAvailable(nearbyPerson, timeOfDay)
  const [user, setUser] = useState(null)
  useEffect(() => { neighborContextRef.current = { season: season.id, weather: currentWeather, relationships: social.relationships } }, [season.id, currentWeather, social.relationships])
  useEffect(() => {
    const player = createSoundPlayer()
    soundRef.current = player
    return () => { player.dispose(); soundRef.current = null }
  }, [])
  useEffect(() => {
    soundRef.current?.setEnabled(soundSettings.enabled)
    soundRef.current?.setVolume(soundSettings.volume / 100)
    try { localStorage.setItem(SOUND_SETTINGS_KEY, JSON.stringify(soundSettings)) } catch { /* Settings still apply for this session. */ }
  }, [soundSettings])
  function playSound(name) {
    const player = soundRef.current
    if (player?.unlock()) player.play(name)
  }
  function toggleSound() {
    const enabled = !soundSettings.enabled
    soundRef.current?.setEnabled(enabled)
    setSoundSettings((current) => ({ ...current, enabled }))
    if (enabled) playSound('navigate')
  }
  function changeSoundVolume(value) {
    soundRef.current?.setVolume(value / 100)
    setSoundSettings((current) => ({ ...current, volume: value }))
  }
  const updateHouse = (key, value) => setHouseOptions((current) => ({ ...current, [key]: value }))
  const updateStreetLights = (key, value) => setStreetLightOptions((current) => ({ ...current, [key]: value }))
  const syncSimulationClock = useCallback((totalDays) => {
    dispatchNeighborLife({ type: 'advance', time: totalDays, ...neighborContextRef.current })
    setWorldDay(Math.floor(totalDays))
    setDayPhase(((totalDays % 1) + 1) % 1)
    setSeasonDay(Math.floor(totalDays) % 90 + 1)
    const epoch = Math.floor(totalDays / 90)
    if (autoSeasons && epoch !== seasonEpochRef.current) {
      const steps = epoch - seasonEpochRef.current
      setSeasonIndex((current) => ((current + steps) % seasons.length + seasons.length) % seasons.length)
    }
    seasonEpochRef.current = epoch
  }, [autoSeasons])
  const fastForwardDays = (days) => {
    if (conversationPaused) return
    simulatedDaysRef.current += days
    syncSimulationClock(simulatedDaysRef.current)
  }
  const sleepUntilMorning = () => {
    if (conversationPaused || !['Dusk', 'Night'].includes(timeOfDay) || view !== 'room') return
    simulatedDaysRef.current = morningAfter(simulatedDaysRef.current)
    syncSimulationClock(simulatedDaysRef.current)
    setHomeNotice({ day: Math.floor(simulatedDaysRef.current), text: 'Good morning! You rested until 8:00 AM.' })
    playSound('complete')
  }
  const jumpToTime = (phase) => {
    if (conversationPaused) return
    simulatedDaysRef.current = advanceToPhase(simulatedDaysRef.current, phase)
    syncSimulationClock(simulatedDaysRef.current)
  }

useEffect(() => {
  let previous = performance.now()
  const timer = setInterval(() => {
    const now = performance.now()
    const dt = Math.min(.25, (now - previous) / 1000)
    previous = now
    setSimulation((current) => stepWeather(current, weather, season.id, dt))
  }, 100)
  return () => clearInterval(timer)
}, [weather, season.id])

useEffect(() => {
  if (clockPaused) return
  let previous = performance.now()
  const updateClock = () => {
    const now = performance.now()
    simulatedDaysRef.current += ((now - previous) / DAY_DURATION_MS) * timeSpeed
    previous = now
    syncSimulationClock(simulatedDaysRef.current)
  }
  const timer = setInterval(updateClock, 200)
  return () => clearInterval(timer)
}, [timeSpeed, clockPaused, syncSimulationClock])

async function handleAuthentication(action) {
  setAuthError('')
  setAuthBusy(true)

  try {
    await action(email.trim(), password)
    setPassword('')
  } catch (error) {
    setAuthError(error.message)
  } finally {
    setAuthBusy(false)
  }
}

useEffect(() => {
  if (!auth) return
  const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser)

    if (currentUser) {
      createUserProfile(currentUser).catch((error) => {
    console.error('Could not create user profile:', error)
  })
    }
  })

  return unsubscribe
}, [])

  function selectPanel(tab) {
    if (phoneOpen) setPhoneOpen(false)
    if (tab === panelTab) return
    playSound('navigate')
    panelScrollRef.current[panelTab] = panelRef.current?.scrollTop ?? 0
    setPanelTab(tab)
    requestAnimationFrame(() => { if (panelRef.current) panelRef.current.scrollTop = panelScrollRef.current[tab] })
  }

  function closeTutorial() {
    try { localStorage.setItem(TUTORIAL_SEEN_KEY, 'seen') } catch { /* The guide also works without browser storage. */ }
    setTutorialOpen(false)
    requestAnimationFrame(() => helpRef.current?.focus({ preventScroll: true }))
  }

  function navigateFromTutorial(tab, targetId) {
    closeTutorial()
    selectPanel(tab)
    if (targetId === 'guide-housing' && !social.encounter) { setView('neighborhood'); setStreetView(false) }
    requestAnimationFrame(() => {
      const target = document.getElementById(targetId)
      if (!target) return
      const sectionButton = target.querySelector('.control-section-heading > button')
      if (sectionButton?.getAttribute('aria-expanded') === 'false') sectionButton.click()
      target.scrollIntoView({ block: 'start', behavior: 'instant' })
      const focusTarget = sectionButton ?? target.querySelector('input:not(:disabled), select:not(:disabled), button:not(:disabled)')
      if (focusTarget && !focusTarget.closest('[inert]')) focusTarget.focus({ preventScroll: true })
    })
  }

  function startEncounter(characterId) {
    setSpottedNeighbor(null)
    if (panelTab === 'story' && social.player && !social.encounter && view === 'neighborhood' && isAvailable(getCharacter(characterId), timeOfDay)) playSound('navigate')
    selectPanel('story')
    dispatchSocial({ type: 'start', id: crypto.randomUUID(), characterId, day: worldDay, timeOfDay, season: season.id, weather: currentWeather, view })
    setStreetView(false)
    requestAnimationFrame(() => {
      if (!social.player) document.querySelector('.player-form input')?.focus()
      else if (isAvailable(getCharacter(characterId), timeOfDay)) previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else document.querySelector(`[data-character="${characterId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  }

  function openRelationship(characterId) {
    if (panelTab !== 'story') {
      panelScrollRef.current[panelTab] = panelRef.current?.scrollTop ?? 0
      setPanelTab('story')
    }
    playSound('navigate')
    requestAnimationFrame(() => {
      const card = document.querySelector(`[data-character="${characterId}"]`)
      const details = card?.querySelector('details.relationship-details')
      if (details) details.open = true
      card?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      details?.querySelector('summary')?.focus({ preventScroll: true })
    })
  }

  function startText(characterId) {
    const person = getCharacter(characterId)
    const bond = person && relationshipFor(social, person.id)
    if (!social.player || social.encounter || view !== 'room' || timeOfDay !== 'Night' || !person || !canText(bond)) return
    const thread = threadForNight(social, characterId, nightFor(worldDay, dayPhase))
    if (thread?.finished) return
    setPhoneOpen(false)
    playSound('navigate')
    dispatchSocial(thread ? { type: 'resume-text', characterId, day: worldDay, dayPhase, timeOfDay, view } : { type: 'start', id: crypto.randomUUID(), characterId, channel: 'text', day: worldDay, dayPhase, timeOfDay, season: season.id, weather: currentWeather, view })
  }

  function noticeNearbyNeighbor(characterId) {
    setNearbyNeighbor(characterId)
    if (characterId && social.player && !conversationPaused && view === 'neighborhood') dispatchNeighborLife({ type: 'notice-player', characterId, bond: relationshipFor(social, characterId) })
  }

  function switchPanel(event) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const index = panels.findIndex(([id]) => id === panelTab)
    const next = panels[event.key === 'Home' ? 0 : event.key === 'End' ? panels.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + panels.length) % panels.length][0]
    selectPanel(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  function leaveEncounter() {
    const encounter = social.encounter
    if (encounter) {
      const person = getCharacter(encounter.characterId)
      const visit = social.relationships[person.id]?.lastVisit
      const text = encounter.finished && visit ? `${encounter.channel === 'text' ? 'Text conversation' : 'Visit'} with ${person.name} complete · ${visit.changes.friendship > 0 ? `+${visit.changes.friendship} friendship XP` : visit.earned ? 'Friendship XP is at its limit' : 'Memory updated; today’s points were already earned'}.` : `You left the ${encounter.channel === 'text' ? 'text conversation' : 'visit'} with ${person.name} early; no reward was added.`
      setHomeNotice(null)
      setVisitNotice({ day: encounter.day, text })
    }
    if (encounter?.channel === 'text') setPhoneOpen(true)
    dispatchSocial({ type: 'leave' })
    requestAnimationFrame(() => previewRef.current?.focus({ preventScroll: true }))
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <div><p className="eyebrow">Small worlds / 01</p><h1>Your Pixel World</h1></div>
        <div className="header-actions"><span className="status-pill">
        <i />
        {user ? `Signed in as ${user.email}` : auth ? 'Not signed in' : 'Guest · Progress resets on reload'}
      </span></div>
        
      </header>
      {auth && <section className="auth-panel">
  {user ? (
    <button
      type="button"
      disabled={authBusy}
      onClick={() => handleAuthentication(logOut)}
    >
      Sign out
    </button>
  ) : (
    <div>
      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>

      <button
        type="button"
        disabled={authBusy || !email.trim() || !password}
        onClick={() => handleAuthentication(signUp)}
      >
        Create account
      </button>

      <button
        type="button"
        disabled={authBusy || !email.trim() || !password}
        onClick={() => handleAuthentication(signIn)}
      >
        Sign in
      </button>
    </div>
  )}

  {authBusy && <p>Working…</p>}
  {authError && <p role="alert">{authError}</p>}
</section>}
      <div className="app-body">
        <main className="canvas-area">
          <div className="canvas-heading"><div><span className="section-label">{treeActive ? 'Behind your little world' : 'Your little world'}</span><strong>{treeActive ? 'Dialogue tree viewer' : social.encounter ? social.encounter.channel === 'text' ? `Messages · ${getCharacter(social.encounter.characterId).name}` : getCharacter(social.encounter.characterId).location : view === 'room' ? 'Your room' : 'Your neighborhood'}</strong></div><span className="resolution-readout">{treeActive ? 'Debug preview · Game clock paused' : `${season.name} · ${timeOfDay}`}</span></div>
          {!treeActive && !phoneOpen && <GameGuidance social={social} day={worldDay} dayPhase={dayPhase} timeOfDay={timeOfDay} view={view} notice={homeNotice?.day === worldDay ? homeNotice : visitNotice} onAction={(action) => {
            if (action === 'phone') { setPhoneOpen(true); playSound('navigate') }
            else if (action === 'home') document.getElementById('home-activities')?.focus()
            else if (action === 'outside') { setView('neighborhood'); setStreetView(false); navigateFromTutorial('story', 'guide-relationships') }
            else if (action === 'time') navigateFromTutorial('world', 'guide-time')
            else navigateFromTutorial('story', social.player ? 'guide-relationships' : 'panel-story')
          }} onHouse={() => navigateFromTutorial('world', 'guide-housing')} onHome={() => { setView('room'); setStreetView(false); playSound('navigate') }} />}
          {!treeActive && <RelationshipOverview relationships={social.relationships} onSelect={openRelationship} />}
          {treeActive && <DialogueTree tree={tree} person={treePerson} selected={selectedTreeNode} onSelect={setTreeNodeId} layers={treeLayers} encounter={treePersona ? null : social.encounter} onReturn={() => selectPanel('story')} />}
          <div ref={previewRef} id="game-preview" tabIndex={-1} hidden={treeActive} className={`preview-stage${social.encounter ? ' story-active' : ''}`}>
            {social.encounter?.channel === 'text' ? <><RoomCanvas player={social.player} lampOn={lampOn} dayPhase={dayPhase} renderResolution={renderResolution} weather={weather} simulation={simulation} shaderMode={shaderMode} season={season} /><StoryFrame key={social.encounter.id} state={social} dispatch={dispatchSocial} onLeave={leaveEncounter} onSound={playSound} /></> : social.encounter ? <StoryFrame key={social.encounter.id} state={social} dispatch={dispatchSocial} onLeave={leaveEncounter} onSound={playSound} /> : view === 'room' ? <RoomCanvas player={social.player} lampOn={lampOn} dayPhase={dayPhase} renderResolution={renderResolution} weather={weather} simulation={simulation} shaderMode={shaderMode} season={season} /> : <NeighborhoodCanvas player={social.player} playerPoseRef={playerPoseRef} neighborAgents={neighborLife.agents} timeOfDay={timeOfDay} clockRunning={!clockPaused} worldDay={worldDay} onMeetCharacter={startEncounter} onRunInto={(id) => { setSpottedNeighbor(id); playSound('navigate') }} onNearbyChange={noticeNearbyNeighbor} dayPhase={dayPhase} houseOptions={houseOptions} streetLightOptions={streetLightOptions} streetView={streetView} onExitStreet={() => setStreetView(false)} voxelDensity={voxelDensity} renderResolution={renderResolution} weather={weather} simulation={simulation} shaderMode={shaderMode} season={season} onEnterRoom={() => { if (!conversationPaused) { playSound('navigate'); setView('room') } }} />}
            {phoneOpen && !social.encounter && view === 'room' && <PhoneInbox social={social} day={worldDay} dayPhase={dayPhase} timeOfDay={timeOfDay} onClose={() => setPhoneOpen(false)} onMessage={startText} />}
            {!social.encounter && view === 'neighborhood' && streetView && nearbyPerson && !spottedNeighbor && <div className="neighbor-nearby">{hasNearbyOffer ? <><span>{nearbyPerson.name} invites you to {nearbyPerson.location}.</span><button type="button" onClick={() => { dispatchNeighborLife({ type: 'answer-offer', characterId: nearbyNeighbor, accepted: true }); startEncounter(nearbyNeighbor) }}>Accept →</button><button type="button" onClick={() => dispatchNeighborLife({ type: 'answer-offer', characterId: nearbyNeighbor, accepted: false })}>Not now</button></> : <><span>{nearbyPerson.name} is nearby</span><button type="button" onClick={() => { setSpottedNeighbor(nearbyNeighbor); playSound('navigate') }}>Say hello →</button></>}</div>}
            {!social.encounter && view === 'neighborhood' && spottedPerson && <section className="street-encounter" aria-label={`Spotted ${spottedPerson.name}`}>
              <button type="button" className="street-encounter-close" aria-label="Close neighbor card" onClick={() => setSpottedNeighbor(null)}>×</button>
              <span className="street-encounter-kicker">AROUND THE NEIGHBORHOOD</span>
              <h2>{spottedPerson.name}</h2><p>{spottedAvailable ? `${spottedPosition.location} · Out for a walk` : 'They are away for now.'}</p>
              <p>{social.player ? `Invite ${spottedPerson.name} to ${spottedPerson.location}. Your shared activity takes place inside.` : 'Create your character to invite a neighbor to an activity.'}</p>
              {social.player ? <button type="button" disabled={!spottedAvailable} onClick={() => startEncounter(spottedPerson.id)}>Meet at {spottedPerson.location} →</button> : <button type="button" onClick={() => { setSpottedNeighbor(null); selectPanel('story'); requestAnimationFrame(() => document.querySelector('.player-form input')?.focus()) }}>Create your character →</button>}
            </section>}
            {!social.encounter && <div className={`world-hud ${timeOfDay.toLowerCase()}`} aria-label="Neighborhood clock">
              <span className="hud-time-icon" aria-hidden="true">{timeOfDay === 'Night' ? '☾' : timeOfDay === 'Day' ? '☀' : '◐'}</span>
              <div className="hud-time-copy"><strong>{formatWorldTime(dayPhase)}</strong><span>{timeOfDay} · Day {worldDay + 1}{!timeRunning || tutorialOpen || phoneOpen ? ' · Paused' : ''}</span></div>
              <div className="hud-season-copy"><span aria-hidden="true">{season.symbol}</span> {season.name} · {currentWeather}<small>Season day {seasonDay} / 90</small></div>
            </div>}
            {!social.encounter && !phoneOpen && <WeatherReadout settings={weather} season={season} day={worldDay} condition={currentWeather} />}
            {!social.encounter && !phoneOpen && <nav className="world-navigation" aria-label="Explore your world">
              <span className="world-navigation-label">GO TO</span>
              <button type="button" aria-pressed={view === 'neighborhood' && !streetView} onClick={() => { if (view !== 'neighborhood' || streetView) playSound('navigate'); setView('neighborhood'); setStreetView(false); setSpottedNeighbor(null) }}><span aria-hidden="true">▦</span> Neighborhood</button>
              <button type="button" aria-pressed={view === 'neighborhood' && streetView} onClick={() => { if (view !== 'neighborhood' || !streetView) playSound('navigate'); setView('neighborhood'); setStreetView(true); setSpottedNeighbor(null) }}><span aria-hidden="true">↟</span> Street view</button>
              <button type="button" aria-pressed={view === 'room'} onClick={() => { if (view !== 'room') playSound('navigate'); setView('room'); setStreetView(false); setSpottedNeighbor(null) }}><span aria-hidden="true">⌂</span> My room</button>
            </nav>}
          </div>
          {!treeActive && !social.encounter && !phoneOpen && view === 'room' && <HomeActivities timeOfDay={timeOfDay} player={social.player} lampOn={lampOn} onLamp={() => { setLampOn((current) => !current); playSound('choice') }} onOutfit={(color) => { dispatchSocial({ type: 'change-outfit', color }); playSound('choice') }} onPhone={() => { setPhoneOpen(true); playSound('navigate') }} onSetup={() => navigateFromTutorial('story', 'panel-story')} onSleep={sleepUntilMorning} onHouse={() => navigateFromTutorial('world', 'guide-housing')} />}
          <div className="canvas-footer"><span>{treeActive ? 'Scroll to explore every branch · Select a choice to inspect' : social.encounter ? 'Choose a response · Continue to hear their reply' : view === 'neighborhood' && streetView ? 'Drag to look · WASD / arrows to move · Esc to exit' : 'Drag to look around · Scroll to zoom'}</span><span>{treeActive ? 'Preview only · Your progress stays yours' : social.encounter ? 'A little moment together' : view === 'room' ? 'Home, sweet home' : 'Click a walking neighbor or a meeting place · Click your house to enter'}</span></div>
        </main>
        <div className="side-panel-rail">
        <aside ref={panelRef} className="side-panel" aria-label="Game controls">
          <label className="panel-view-select">Game panel<select value={panelTab} onChange={(event) => selectPanel(event.target.value)}>{panels.map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select></label>
          <div className="panel-tabs" role="tablist" aria-label="Game panels" onKeyDown={switchPanel}>
            {panels.map(([id, title]) => <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={panelTab === id} tabIndex={panelTab === id ? 0 : -1} onClick={() => selectPanel(id)}>{title}</button>)}
          </div>
          <button ref={helpRef} type="button" className="tutorial-toggle" aria-haspopup="dialog" onClick={() => setTutorialOpen(true)}><span className="tutorial-toggle-icon" aria-hidden="true">?</span><span><strong>How to play</strong><small>Open the game guide</small></span><span className="tutorial-toggle-state">Guide off <b>Show</b></span></button>
          <div className="sound-settings" aria-label="Game sound settings"><button type="button" aria-pressed={soundSettings.enabled} onClick={toggleSound}><span aria-hidden="true">{soundSettings.enabled ? '♪' : '♩'}</span> Sound effects <b>{soundSettings.enabled ? 'On' : 'Off'}</b></button><label>Volume <output>{soundSettings.volume}%</output><input type="range" min="0" max="100" step="5" value={soundSettings.volume} disabled={!soundSettings.enabled} onChange={(event) => changeSoundVolume(Number(event.target.value))} /></label><button type="button" className="sound-preview" disabled={!soundSettings.enabled || soundSettings.volume === 0} onClick={() => playSound('choice')}>Preview sound</button></div>
          <div role="tabpanel" id="panel-dialogue" aria-labelledby="tab-dialogue" hidden={!treeActive}>
            {treeActive && <DialogueTreeControls tree={tree} person={treePerson} basePerson={baseTreePerson} personaPreview={treePersona} onPersona={setTreePersona} selected={selectedTreeNode} onCharacter={(id) => { setTreeCharacterId(id); setTreePersona(null); setTreeContext(null); setTreeNodeId('') }} onSelect={setTreeNodeId} layers={treeLayers} onLayer={(key, value) => setTreeLayers((current) => ({ ...current, [key]: value }))} custom={treeContext !== null} onContext={setTreeContext} day={worldDay} />}
          </div>
          <div role="tabpanel" id="panel-story" aria-labelledby="tab-story" hidden={panelTab !== 'story'}>
          <RoleplayPanel state={social} dispatch={dispatchSocial} timeOfDay={timeOfDay} day={worldDay} dayPhase={dayPhase} view={view} life={neighborLife} onStart={startEncounter} onGoOutside={() => setView('neighborhood')} />
          </div>
          <div role="tabpanel" id="panel-world" aria-labelledby="tab-world" hidden={panelTab !== 'world'}>
          {conversationPaused && <p className="panel-paused" role="status">World building is paused while your phone or conversation is open.</p>}
          <div inert={conversationPaused ? true : undefined}>
          <div className="panel-title"><span className="section-label">World building</span><h2>A neighborhood of your own</h2></div>
          <p className="panel-intro">Make your house your own, then explore. Meet your neighbors and build relationships in Characters & story.</p>
          <ControlSection id="guide-housing" title="Your house" value="Customize">
            <div className="house-customizer">
              <label className="select-control">Stories
                <select value={houseOptions.stories} onChange={(event) => updateHouse('stories', Number(event.target.value))}>
                  <option value="1">One story</option><option value="2">Two stories</option><option value="3">Three stories</option>
                </select>
              </label>
              <label className="select-control">Roof shape
                <select value={houseOptions.roofStyle} onChange={(event) => updateHouse('roofStyle', event.target.value)}>
                  <option value="gable">Classic gable</option><option value="flat">Modern flat</option><option value="stepped">Cottage stepped</option>
                </select>
              </label>
              <label className="select-control">Front porch
                <select value={houseOptions.porchStyle} onChange={(event) => updateHouse('porchStyle', event.target.value)}>
                  <option value="none">No porch</option><option value="stoop">Front stoop</option><option value="covered">Covered porch</option>
                </select>
              </label>
              <label className="toggle-control"><input type="checkbox" checked={houseOptions.chimney} onChange={(event) => updateHouse('chimney', event.target.checked)} /> Chimney <b>{houseOptions.chimney ? 'On' : 'Off'}</b></label>
              <label className="toggle-control"><input type="checkbox" checked={houseOptions.dormer} disabled={houseOptions.roofStyle === 'flat'} onChange={(event) => updateHouse('dormer', event.target.checked)} /> Roof dormer <b>{houseOptions.dormer && houseOptions.roofStyle !== 'flat' ? 'On' : 'Off'}</b></label>
            </div>
          </ControlSection>
          {view === 'neighborhood' && <ControlSection title="Street lights" defaultExpanded={false} value={streetLightOptions.behavior === 'automatic' ? 'Night auto' : streetLightOptions.behavior === 'always' ? 'Always on' : 'Off'}>
            <div className="street-light-controls">
              <label className="select-control">When to glow
                <select value={streetLightOptions.behavior} onChange={(event) => updateStreetLights('behavior', event.target.value)}>
                  <option value="automatic">Automatically at night</option><option value="always">Always on</option><option value="off">Always off</option>
                </select>
              </label>
              <label className="select-control">Light tone
                <select value={streetLightOptions.tone} onChange={(event) => updateStreetLights('tone', event.target.value)}>
                  <option value="warm">Warm golden</option><option value="rose">Soft rose</option><option value="cool">Moonlit white</option>
                </select>
              </label>
              <label className="control"><span>Brightness <b>{streetLightOptions.brightness}%</b></span><input type="range" min="25" max="250" step="25" value={streetLightOptions.brightness} onChange={(event) => updateStreetLights('brightness', Number(event.target.value))} /></label>
              <p className="weather-help">Automatic lights fade on at dusk and turn off again after sunrise.</p>
            </div>
          </ControlSection>}
          <ControlSection id="guide-time" title="Day & night" value={timeOfDay}>
            <DayNightControls dayPhase={dayPhase} timeOfDay={timeOfDay} worldDay={worldDay} season={season} seasonDay={seasonDay} running={timeRunning} paused={conversationPaused} onToggle={() => setTimeRunning((current) => !current)} onJump={jumpToTime} timeSpeed={timeSpeed} onSpeed={setTimeSpeed} onForward={fastForwardDays} />
          </ControlSection>
          <ControlSection title="Seasons" value={season.name} defaultExpanded={false}>
          <label className="toggle-control cycle-toggle"><input type="checkbox" checked={autoSeasons} onChange={(event) => setAutoSeasons(event.target.checked)} /> Change season every 90 days <b>{autoSeasons ? 'On' : 'Off'}</b></label>
          <fieldset className="season-options"><legend>Choose a season</legend>
            {seasons.map((item, index) => <button key={item.id} type="button" aria-pressed={seasonIndex === index} className={seasonIndex === index ? 'season-button selected' : 'season-button'} onClick={() => { setSeasonIndex(index); setAutoSeasons(false) }}><span aria-hidden="true">{item.symbol}</span>{item.name}</button>)}
          </fieldset>
          <p className="weather-help">Choosing a season turns off automatic season changes. The day/night clock keeps its own play/pause setting.</p>
          </ControlSection>
          <ControlSection id="guide-geometry" title="Geometry" value={`${voxelDensity}× · ${renderResolution}%`} defaultExpanded={false}>
            <label className="control"><span>Voxel density <b>{voxelDensity}×</b></span><input type="range" min="1" max="4" step="1" value={voxelDensity} onChange={(event) => setVoxelDensity(Number(event.target.value))} /></label>
            <p className="weather-help">Coarse to fine voxels for the neighborhood’s buildings and trees. Higher density adds smaller blocks while preserving their shapes.</p>
            <label className="control"><span>Render resolution <b>{renderResolution}%</b></span><input type="range" min="25" max="150" step="25" value={renderResolution} onChange={(event) => setRenderResolution(Number(event.target.value))} /></label>
            <p className="weather-help">Lower for a pixelated preview, higher for sharper edges. Applies to both views; higher settings use more graphics power.</p>
          </ControlSection>
          <ControlSection title="Shaders" value={shaderOptions.find((option) => option.id === shaderMode).name} defaultExpanded={false}>
          <div className="shader-panel">
            <fieldset className="shader-options"><legend>Choose a shader</legend>
              {shaderOptions.map((option) => <label key={option.id} className={`shader-option ${shaderMode === option.id ? 'selected' : ''}`}>
                <input type="radio" name="world-shader" value={option.id} checked={shaderMode === option.id} onChange={() => setShaderMode(option.id)} />
                <span>{option.name}</span>
              </label>)}
            </fieldset>
            <p className="shader-description" aria-live="polite">{shaderOptions.find((option) => option.id === shaderMode).description}</p>
            <small>Applies to the neighborhood and your room.</small>
          </div>
          </ControlSection>
          <WeatherControls settings={weather} simulation={simulation} season={season.id} automatic={automaticWeather} onAutomatic={(enabled) => { if (!enabled) setWeather(weather); setAutomaticWeather(enabled) }} reset={(key) => { setAutomaticWeather(false); setSimulation((current) => resetSimulation(current, key)); setWeather({ ...weather, [key]: false }) }} update={(key, value) => { setAutomaticWeather(false); setWeather({ ...weather, [key]: value }) }} />
          {view === 'neighborhood' && <ControlSection title="Around the block"><div className="location-guide"><p><b>01 · School</b>Classrooms beneath a little clock tower.</p><p><b>02 · Shops & restaurants</b>Petal Mall, Peach Blossom Café, Moonlight Noodles, Sugar Cloud Bakery, Little Chapter Library, Petal & Stem Florist, and Ribbon Boutique.</p><button type="button" disabled={conversationPaused} onClick={() => setView('room')}><b>03 · Your house ↗</b>Step inside and visit your room.</button></div></ControlSection>}
          <ControlSection title="Inside & outside"><div className="season-story" aria-live="polite"><h3>{season.title}</h3><p>{view === 'room' ? season.description : { spring: 'Pink blossom trees and fresh green lawns soften the streets.', summer: 'Green canopies, golden flowers, and bright afternoon sunshine.', autumn: 'Copper trees and warm light settle over the neighborhood.', winter: 'Snow-covered lawns and rooftops turn the block into a quiet winter miniature.' }[season.id]}</p>{view === 'room' && <dl><div><dt>Window</dt><dd>{season.window}</dd></div><div><dt>Bed</dt><dd>{season.bedding}</dd></div><div><dt>Little details</dt><dd>{season.details}</dd></div></dl>}</div></ControlSection>
          <p className="room-note">One neighborhood, four seasons. The season you choose follows you home.</p>
          </div>
          </div>
        </aside>
        </div>
      </div>
      {tutorialOpen && <GameTutorial onClose={closeTutorial} onNavigate={navigateFromTutorial} inConversation={!!social.encounter} player={social.player} />}
    </div>
  )
}

export default App
