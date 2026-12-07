import { characters } from './characters/roster.js'
import { friendshipProgress } from './characters/relationships.js'
import { goalDecisions } from './characters/conversationGoals.js'
import { isPlayedPath } from './characters/dialogueTree.js'
import { temperaments } from './characters/personas.js'
import './DialogueTree.css'

const signed = (value) => value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0'

function Effects({ trust = 0, comfort = 0 }) {
  return <span className="tree-effects"><span className={trust < 0 ? 'is-negative' : ''}>Trust {signed(trust)}</span><span>Comfort {signed(comfort)}</span></span>
}

function Branch({ node, selected, onSelect, layers, livePath, person, previewBond, playedBond }) {
  const onPath = selected.id === node.id || selected.id.startsWith(`${node.id}/`)
  const live = isPlayedPath(person, node, previewBond, livePath, playedBond)
  return <li className="tree-branch">
    <article className={`tree-node ${onPath ? 'is-path' : ''} ${selected.id === node.id ? 'is-selected' : ''}`}>
      <div className="tree-node-meta"><span>Decision {node.depth} · Lines {node.depth * 2}–{node.depth * 2 + 1}</span>{live && <span className="tree-live">Played</span>}</div>
      <button type="button" className="tree-choice" aria-pressed={selected.id === node.id} onClick={() => onSelect(node.id)}>{node.choice.text}</button>
      {layers.replies && <blockquote><b>{person.name}</b>{node.reply}</blockquote>}
      {layers.effects && <Effects {...node.choice.effects} />}
      {node.complete && layers.effects && <div className="tree-leaf-result"><span>On conclusion · Lv. {node.projection.levelBefore} → {node.projection.levelAfter}</span><strong>+{node.projection.changes.friendship} XP · Trust {signed(node.projection.changes.trust)} · Comfort {signed(node.projection.changes.comfort)}</strong></div>}
      {node.complete && layers.memories && <p className="tree-node-memory"><b>Remembered:</b> {node.outcome}<em>{node.effect.reflection}</em></p>}
    </article>
    {node.children.length > 0 && <ol className="tree-children">{node.children.map((child) => <Branch key={child.id} node={child} selected={selected} onSelect={onSelect} layers={layers} livePath={livePath} person={person} previewBond={previewBond} playedBond={playedBond} />)}</ol>}
  </li>
}

export default function DialogueTree({ tree, person, selected, onSelect, layers, encounter, onReturn }) {
  const playedBond = encounter?.characterId === person.id ? encounter.storyBond : null
  const livePath = playedBond ? goalDecisions(person, encounter.transcript, playedBond) : []
  return <section className="dialogue-tree-view" aria-label="Dialogue tree viewer">
    <header className="tree-view-heading"><div><span className="section-label">Story debugger · Read only</span><h2>{person.name}’s dialogue tree</h2><p>{person.location} · {tree.goal.title}</p></div><button type="button" onClick={onReturn}>Return to game ↗</button></header>
    <div className="tree-legend"><span>{tree.leaves.length} story paths</span><span>3 decisions + goodbye</span><span className="tree-legend-selected">Selected path</span><span>Click a choice to inspect it</span></div>
    <div className="tree-scroll" tabIndex={0} aria-label="All dialogue branches">
      <div className="tree-opening"><span>Opening · Line 1</span><p>{tree.opening}</p><small>Scene assembled from developer-written ingredients. AI wording may vary.</small>
        {layers.memories && <details><summary>Other opening states</summary><p><b>Scene opening:</b> {tree.goal.opening}</p>{Object.entries(tree.goal.returning).map(([key, line]) => <p key={key}><b>{key}:</b> {line}</p>)}</details>}
      </div>
      <ol className="tree-roots">{tree.roots.map((node) => <Branch key={node.id} node={node} selected={selected} onSelect={onSelect} layers={layers} livePath={livePath} person={person} previewBond={tree.bond} playedBond={playedBond} />)}</ol>
      <div className="tree-end-note"><strong>Every complete path ends with a goodbye.</strong><p>{tree.bond.channel === 'text' ? 'Select a decision-three node to inspect closing options and relationship changes. Every text exchange contains nine messages.' : 'Select a decision-three node to inspect all closing options, date gates, and the final relationship change. All completed visits contain nine spoken lines.'}</p></div>
    </div>
  </section>
}

export function DialogueTreeControls({ tree, person, basePerson, personaPreview, onPersona, selected, onCharacter, onSelect, layers, onLayer, custom, onContext, day }) {
  const { bond } = tree
  const projection = selected.projection
  const changeNumber = (key, value, min, max) => onContext({ ...bond, [key]: Math.max(min, Math.min(max, Math.round(Number(value) || 0))) })
  return <section className="tree-controls" aria-label="Dialogue debugging controls">
    <div className="panel-title"><span className="section-label">Debugging layers</span><h2>Behind the conversation</h2></div>
    <p className="tree-help">Explore every choice and its relationship effects. Preview settings never change your player or call the AI service.</p>
    <label>Character<select value={person.id} onChange={(event) => onCharacter(event.target.value)}>{characters.map((character) => <option key={character.id} value={character.id}>{character.name} · {character.location}</option>)}</select></label>
    <details className="tree-context tree-personality"><summary>Personality sandbox · {personaPreview ? 'Preview edited' : 'Original'}</summary>
      <p className="tree-help">Experiment with traits in this debugger only. The neighbor in your game and their relationship remain unchanged.</p>
      <label>Personality starting point<select value="" onChange={(event) => { const preset = temperaments[Number(event.target.value)]; if (preset) onPersona({ ...preset, traits: [...preset.traits] }) }}><option value="" disabled>Choose a preset</option>{temperaments.map((preset, index) => <option key={preset.traits.join('-')} value={index}>{preset.traits.join(' · ')}</option>)}</select></label>
      <fieldset className="tree-personality-traits"><legend>Fine-tune traits</legend>{[...new Set(temperaments.flatMap((preset) => preset.traits))].map((trait) => <label key={trait}><input type="checkbox" checked={person.persona.traits.includes(trait)} onChange={(event) => onPersona({ ...person.persona, traits: event.target.checked ? [...person.persona.traits, trait] : person.persona.traits.filter((item) => item !== trait) })} />{trait}</label>)}</fieldset>
      <p><b>Speaking style:</b> {person.persona.voice}</p><p><b>Interests:</b> {person.persona.interests.join(', ')}</p>
      <p className="tree-help">Traits can change which repeat scene appears and offline date acceptance. Speaking style guides optional AI wording; this tree uses authored examples and makes no AI calls.</p>
      <button type="button" className="tree-reset-personality" disabled={!personaPreview} onClick={() => onPersona(null)}>Reset to {basePerson.name}’s original</button>
    </details>
    <fieldset className="tree-layer-options"><legend>Show on the tree</legend>{[['replies', 'Character replies'], ['effects', 'Relationship effects'], ['memories', 'Memories & opening states']].map(([key, label]) => <label key={key}><input type="checkbox" checked={layers[key]} onChange={(event) => onLayer(key, event.target.checked)} />{label}</label>)}</fieldset>
    <details className="tree-context"><summary>Starting relationship · Level {friendshipProgress(bond.friendship).level}</summary>
      <label>Preview context<select value={custom ? 'custom' : 'current'} onChange={(event) => onContext(event.target.value === 'current' ? null : { ...bond })}><option value="current">Current game progress</option><option value="custom">What-if preview</option></select></label>
      <label>Weather for this preview<select value={bond.weather ?? 'clear'} disabled={!custom} onChange={(event) => onContext({ ...bond, weather: event.target.value })}><option value="clear">Clear</option><option value="rain">Rain</option><option value="snow">Snow</option><option value="wind">Wind</option><option value="fog">Fog</option></select></label>
      <p className="tree-help">Rain and snow select a weather-focused repeat visit. First meetings, strained repair, and texts retain their own scenes.</p>
      <div className="tree-context-scores">{[['friendship', 'Friendship XP', 0, 100], ['trust', 'Trust', -100, 100], ['comfort', 'Comfort', 0, 100], ['visits', 'Completed visits', 0, 1000]].map(([key, label, min, max]) => <label key={key}>{label}<input type="number" min={min} max={max} step="1" value={bond[key]} disabled={!custom} onChange={(event) => changeNumber(key, event.target.value, min, max)} /></label>)}</div>
      <p className="tree-help">Completed visits and the starting relationship determine how much the character shares.</p>
      <label className="tree-check"><input type="checkbox" checked={bond.lastDay === day} disabled={!custom} onChange={(event) => onContext({ ...bond, lastDay: event.target.checked ? day : null })} />Already earned points today</label>
      <label className="tree-check"><input type="checkbox" checked={person.romance && bond.romantic} disabled={!custom || !person.romance} onChange={(event) => onContext({ ...bond, romantic: event.target.checked })} />Mutual romantic interest</label>
      <label>Previous impression<select value={bond.lastApproach} disabled={!custom} onChange={(event) => onContext({ ...bond, lastApproach: event.target.value })}><option value="">First meeting</option><option value="open">Open</option><option value="light">Light</option><option value="strained">Strained</option></select></label>
    </details>
    <div className="tree-inspector" aria-label="Selected path details" aria-live="polite">
      <span className="section-label">Path inspector</span>
      <label>Inspect a complete path<select value={selected.complete ? selected.id : ''} onChange={(event) => onSelect(event.target.value)}>{!selected.complete && <option value="" disabled>Select a complete path</option>}{tree.leaves.map((node, index) => <option key={node.id} value={node.id}>Path {index + 1} · {node.decisions.map((choice) => choice.id).join(' → ')}</option>)}</select></label>
      <ol className="tree-selected-choices">{selected.decisions.map((choice, index) => <li key={index}>{choice.text}</li>)}</ol>
      <h3>Choice effects combined</h3><Effects {...selected.cumulative} />
      {projection ? <>
        <div className="tree-level-preview"><span>After a valid goodbye</span><strong>Level {projection.levelBefore} → {projection.levelAfter}</strong><small>{friendshipProgress(projection.scores.friendship).title}</small></div>
        <dl className="tree-projected-scores">{[['friendship', 'Friendship XP'], ['trust', 'Trust'], ['comfort', 'Comfort']].map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{bond[key]} → {projection.scores[key]} <small>({signed(projection.changes[key])})</small></dd></div>)}</dl>
        <p>{projection.earned ? 'Applied once at the first completed visit or text today, within score limits.' : 'Already earned points today: memory changes, but no additional points.'} Leaving early applies none of these changes.</p>
        <p className="tree-note">{selected.effect.note}</p>
        <h3>Closing options · Lines 8–9</h3><p>Two options appear in play. Conditional alternatives are shown here for debugging.</p>
        <div className="tree-closings">{selected.closings.map((closing) => <article key={closing.id} className={closing.available ? '' : 'is-locked'}>
          <span>{closing.available ? 'Available' : 'Unavailable in this context'}{closing.intent === 'romance' ? ' · Optional date' : ''}</span><h4>{closing.text}</h4>
          {!closing.available ? <p>{closing.reason}</p> : <><p><b>Offline reply:</b> {closing.reply}</p>{closing.intent === 'romance' && <p className="tree-romance-result">{closing.accepted ? 'Accepts → mutual interest' : 'Declines → friendship continues'}. AI may respond differently; acceptance must be explicit.</p>}</>}
        </article>)}</div>
        <p className="tree-help">{bond.channel === 'text' ? 'Date invitations are available during eligible in-person visits, not nighttime texts.' : person.romance ? 'Date eligibility uses friendship before this visit. In the offline demo, acceptance also requires no lingering tension, nonnegative starting trust, and 20 XP or a less reserved persona. AI acceptance is not guaranteed.' : `${person.name} is friendship-only. No date option exists.`}</p>
        <details className="tree-memory"><summary>{bond.channel === 'text' ? 'Memory & next text' : 'Memory & next meeting'}</summary><p><b>Outcome:</b> {selected.outcome}</p><p><b>Tentative impression:</b> {selected.effect.reflection}</p><p><b>Next opening without a new date invitation:</b> {selected.nextOpening}</p></details>
      </> : <p className="tree-note">This is an unfinished path. Select a later choice to see its conclusion, level change, and closing options.</p>}
    </div>
    <p className="tree-help">Levels measure friendship XP. Trust, comfort, and mutual romantic interest are separate. The tree previews the current assembled scene and its scoring rules.</p>
  </section>
}
