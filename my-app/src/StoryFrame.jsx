import { useEffect, useRef, useState } from 'react'
import EncounterCanvas from './EncounterCanvas'
import CharacterPortrait from './CharacterPortrait'
import { getCharacter } from './characters/roster.js'
import { choicesFor, friendshipLabel, relationshipFor } from './characters/relationships.js'
import './StoryFrame.css'

export default function StoryFrame({ state, dispatch, onLeave }) {
  const encounter = state.encounter
  const character = getCharacter(encounter.characterId)
  const relationship = relationshipFor(state, character.id)
  const [lineIndex, setLineIndex] = useState(0)
  const [showHistory, setShowHistory] = useState(false)
  const lineRef = useRef(null)
  const line = encounter.transcript[lineIndex]
  const playerSpeaking = lineIndex % 2 === 1
  const hasNext = lineIndex < encounter.transcript.length - 1
  const complete = encounter.finished && !hasNext
  useEffect(() => { lineRef.current?.focus({ preventScroll: true }) }, [lineIndex])
  function choose(choiceId) {
    setLineIndex(encounter.transcript.length)
    dispatch({ type: 'choose', choiceId })
  }
  return <section className="story-frame" aria-label={`${character.activity.title} story scene`}>
    <div className="story-visual">
      <EncounterCanvas character={character} playerSpeaking={playerSpeaking} finished={complete} />
      <div className="story-scene-title"><span>{character.location} · Inside</span><strong>{character.activity.title}</strong></div>
      <button className="story-exit" type="button" onClick={onLeave}>{encounter.finished ? 'Return to neighborhood' : 'Leave for now'}</button>
      {showHistory && <section className="story-history" aria-label="Conversation history"><h3>This conversation</h3><ol>{encounter.transcript.slice(0, lineIndex + 1).map((item, index) => <li key={index}><strong>{item.speaker}</strong><p>{item.text}</p></li>)}</ol></section>}
    </div>
    <div className={`story-dialogue ${playerSpeaking ? 'speaking-player' : ''}`}>
      <div className="story-player-portrait">
        <CharacterPortrait appearance={state.player.appearance} name={state.player.name} framing="bust" transparent />
        <span className="story-player-name">{state.player.name} · You</span>
      </div>
      <div className="story-dialogue-heading"><span className="story-speaker">{line.speaker}{playerSpeaking ? ' · You' : ''}</span><button type="button" className="story-history-toggle" aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)}>{showHistory ? 'Hide conversation' : 'Conversation history'}</button></div>
      <p className="story-line" ref={lineRef} tabIndex={-1} aria-live="polite" aria-atomic="true">{line.text}</p>
      {hasNext ? <div className="story-actions"><button className="story-continue" type="button" onClick={() => setLineIndex((index) => index + 1)}>Continue →</button></div> : complete ? <div className="story-ending"><p role="status">Friendship grew · {friendshipLabel(relationship.friendship)}{relationship.romantic ? ' · ♡ Mutual interest' : ''}</p><button type="button" onClick={onLeave}>Back to the neighborhood</button></div> : <div className="story-choices" aria-label="Choose your response">{choicesFor(character, encounter, relationship).map((choice) => <button type="button" key={choice.id} onClick={() => choose(choice.id)}>{choice.romantic ? '♡ ' : ''}{choice.text}</button>)}</div>}
    </div>
  </section>
}
