import { useState } from 'react'
import CharacterPortrait from './CharacterPortrait'
import RelationshipJourney, { RelationshipProcess } from './RelationshipJourney'
import { defaultAppearance, normalizeAppearance, skinTones, hairColors, outfitColors, hairStyles } from './characters/appearance.js'
import { characters, isAvailable } from './characters/roster.js'
import { neighborhoodPosition } from './characters/neighborhoodRoutes.js'
import { locationLabel } from './characters/neighborhoodRoutes.js'
import { relationshipFor } from './characters/relationships.js'
import NeighborLifePanel from './NeighborLifePanel.jsx'
import './RoleplayPanel.css'

function PlayerForm({ player, onSave, onCancel }) {
  const [name, setName] = useState(player?.name ?? '')
  const [appearance, setAppearance] = useState(() => normalizeAppearance(player?.appearance))
  const changeLook = (key, value) => setAppearance((current) => ({ ...current, [key]: value }))
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    if (!name.trim()) { setError('Please enter a name.'); return }
    onSave(name.trim(), appearance)
  }
  return <form className="player-form" onSubmit={submit}>
    <div><h3>{player ? 'Your character' : 'Who will you be?'}</h3><p>Choose a name and look for your story. You can change them later.</p></div>
    <label>Name<input value={name} maxLength={32} required placeholder="Your character’s name" onChange={(event) => setName(event.target.value)} /></label>
    <div className="player-look">
      <CharacterPortrait appearance={appearance} name={name.trim() || 'You'} />
      <div className="appearance-options"><h4>Your look</h4>
        <label>Hairstyle<select aria-label="Hairstyle" value={appearance.hairStyle} onChange={(event) => changeLook('hairStyle', event.target.value)}>{hairStyles.map((style) => <option key={style} value={style}>{style[0].toUpperCase() + style.slice(1)}</option>)}</select></label>
        {[[skinTones, 'skinColor', 'Skin tone'], [hairColors, 'hairColor', 'Hair color'], [outfitColors, 'color', 'Outfit color']].map(([colors, key, title]) => <fieldset className="appearance-swatches" key={key}><legend>{title}</legend>{colors.map((color, index) => <button type="button" key={color} style={{ '--swatch': color }} aria-label={`${title} ${index + 1}`} aria-pressed={appearance[key] === color} onClick={() => changeLook(key, color)} />)}</fieldset>)}
        <p>Make this character your own.</p>
      </div>
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="social-actions"><button type="submit">{player ? 'Save character' : 'Begin your story'}</button>{player && <button type="button" className="quiet-button" onClick={onCancel}>Cancel</button>}</div>
  </form>
}

export default function RoleplayPanel({ state, dispatch, timeOfDay, day, dayPhase, view, life, onStart, onGoOutside }) {
  const [editing, setEditing] = useState(false)
  const encounter = state.encounter
  const bonds = Object.values(state.relationships)
  const visits = bonds.reduce((total, bond) => total + (bond.visits ?? 0) + (bond.texts ?? 0), 0)
  const savePlayer = (name, appearance) => { dispatch({ type: 'profile', name, appearance }); setEditing(false) }

  return <section className="roleplay-panel" aria-labelledby="neighborhood-stories-title" id="neighborhood-stories">
    <div className="social-heading"><div><span className="section-label">Little moments, familiar faces</span><h2 id="neighborhood-stories-title">Characters & story</h2></div><span className="social-tag">{timeOfDay}</span></div>
    {!state.player || (editing && !encounter) ? <PlayerForm player={state.player} onSave={savePlayer} onCancel={() => setEditing(false)} /> :
      <div className="player-summary"><CharacterPortrait appearance={state.player.appearance ?? defaultAppearance} name={state.player.name} /><span>Playing as <strong>{state.player.name}</strong></span><button type="button" className="quiet-button" disabled={!!encounter} onClick={() => setEditing(true)}>Edit your character</button></div>}
    {state.player && <section className="story-progress" aria-label="Story progress"><h3>Your story so far</h3><div><span><strong>{visits}</strong> shared {visits === 1 ? 'moment' : 'moments'}</span><span><strong>{bonds.filter((bond) => bond.friendship >= 20).length}</strong> friendships</span></div><p>{encounter ? 'Enjoy your conversation. Your next moment is in the main frame.' : visits ? 'Each visit and message adds a little to your shared story.' : 'Your first chapter starts with a visit.'}</p></section>}
    <RelationshipProcess />
    {life && <NeighborLifePanel life={life} />}
    {view === 'room' && !encounter && <div className="social-empty"><p>Your neighbors are out around the block.</p><button type="button" onClick={onGoOutside}>Go outside to meet them</button></div>}
    <div className="character-grid" id="guide-relationships">{characters.map((person) => {
      const bond = relationshipFor(state, person.id)
      const available = isAvailable(person, timeOfDay)
      const visited = bond.lastDay === day
      const agent = life?.agents[person.id]
      const whereabouts = agent ? { location: locationLabel(agent.x, agent.z) } : neighborhoodPosition(person.id, day + dayPhase)
      const disabled = !state.player || editing || !!encounter || !available || view !== 'neighborhood'
      return <article className="character-card" data-character={person.id} key={person.id}>
        <CharacterPortrait appearance={person} name={person.name} /><div className="character-heading"><div><h3>{person.name}</h3><small>{person.pronouns} · {person.age}</small></div></div>
        <p>{person.description}</p><p className="character-location">{person.location}<small>{person.activity.setting}</small></p>
        <RelationshipJourney person={person} bond={bond} day={day} />
        <p className="character-availability">{available ? `${whereabouts?.location ?? 'Out in the neighborhood'} · ${agent?.moving ? 'Walking' : 'Taking a pause'}${visited ? ' · Visited today' : ''}` : `Away now · Usually available ${person.available.join(', ').toLowerCase()}.`}</p>
        <button type="button" disabled={disabled} onClick={() => onStart(person.id)}>Invite {person.name} to {person.location}</button>
      </article>
    })}</div>
    <p className="social-note">{!state.player ? 'Create your character to meet the neighbors. ' : ''}Each visit tells a small story within 10 spoken lines. Your choices shape trust, comfort, and what your neighbor remembers. Visits and texts share one relationship reward per character each day; you can reconnect again without extra points. Romance is optional. Progress resets on reload.</p>
  </section>
}
