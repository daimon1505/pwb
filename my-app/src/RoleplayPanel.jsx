import { useState } from 'react'
import CharacterPortrait from './CharacterPortrait'
import { defaultAppearance, normalizeAppearance, skinTones, hairColors, outfitColors, hairStyles } from './characters/appearance.js'
import { characters, isAvailable } from './characters/roster.js'
import { friendshipLabel, relationshipFeeling, relationshipFor } from './characters/relationships.js'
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

export default function RoleplayPanel({ state, dispatch, timeOfDay, day, view, onStart, onGoOutside }) {
  const [editing, setEditing] = useState(false)
  const encounter = state.encounter
  const bonds = Object.values(state.relationships)
  const visits = bonds.reduce((total, bond) => total + bond.visits, 0)
  const savePlayer = (name, appearance) => { dispatch({ type: 'profile', name, appearance }); setEditing(false) }

  return <section className="roleplay-panel" aria-labelledby="neighborhood-stories-title" id="neighborhood-stories">
    <div className="social-heading"><div><span className="section-label">Little moments, familiar faces</span><h2 id="neighborhood-stories-title">Characters & story</h2></div><span className="social-tag">{timeOfDay}</span></div>
    {!state.player || (editing && !encounter) ? <PlayerForm player={state.player} onSave={savePlayer} onCancel={() => setEditing(false)} /> :
      <div className="player-summary"><CharacterPortrait appearance={state.player.appearance ?? defaultAppearance} name={state.player.name} /><span>Playing as <strong>{state.player.name}</strong></span><button type="button" className="quiet-button" disabled={!!encounter} onClick={() => setEditing(true)}>Edit your character</button></div>}
    {state.player && <section className="story-progress" aria-label="Story progress"><h3>Your story so far</h3><div><span><strong>{visits}</strong> shared {visits === 1 ? 'moment' : 'moments'}</span><span><strong>{bonds.filter((bond) => bond.friendship >= 20).length}</strong> friendships</span></div><p>{encounter ? 'Enjoy your conversation. Your next moment is in the main frame.' : visits ? 'Each visit adds a little to your shared story.' : 'Your first chapter starts with a visit.'}</p></section>}
    {view === 'room' && !encounter && <div className="social-empty"><p>Your neighbors are out around the block.</p><button type="button" onClick={onGoOutside}>Go outside to meet them</button></div>}
    <div className="character-grid">{characters.map((person) => {
      const bond = relationshipFor(state, person.id)
      const available = isAvailable(person, timeOfDay)
      const visited = bond.lastDay === day
      const disabled = !state.player || editing || !!encounter || !available || view !== 'neighborhood'
      return <article className="character-card" data-character={person.id} key={person.id}>
        <CharacterPortrait appearance={person} name={person.name} /><div className="character-heading"><div><h3>{person.name}</h3><small>{person.pronouns} · {person.age}</small></div></div>
        <p>{person.description}</p><p className="character-location">{person.location}<small>{person.activity.setting}</small></p>
        <p className="relationship-label">{friendshipLabel(bond.friendship)} · {bond.visits} {bond.visits === 1 ? 'visit' : 'visits'}{bond.romantic ? ' · ♡ Mutual interest' : ''}</p>
        {bond.visits > 0 && <small className="relationship-feeling">{relationshipFeeling(bond)}</small>}
        <meter min="0" max="100" value={bond.friendship} aria-label={`Friendship with ${person.name}`}>{bond.friendship} / 100</meter>
        <p className="character-availability">{available ? (visited ? 'Welcome back. There’s always more to talk about.' : person.activity.invitation) : `Usually here: ${person.available.join(', ').toLowerCase()}.`}</p>
        <button type="button" disabled={disabled} onClick={() => onStart(person.id)}>{person.activity.title}</button>
        {bond.memory && <small className="character-memory">Last memory: {bond.memory}</small>}
        {bond.lastReflection && <small className="character-memory">{person.name}’s impression: {bond.lastReflection}</small>}
      </article>
    })}</div>
    <p className="social-note">{!state.player ? 'Create your character to meet the neighbors. ' : ''}Each visit tells a small story within 10 spoken lines. Your choices shape trust, comfort, and what your neighbor remembers. Relationship scores change once per character each day; you can revisit anytime. Romance is optional. Progress resets on reload.</p>
  </section>
}
