import { useEffect, useRef, useState } from 'react'
import EncounterCanvas from './EncounterCanvas'
import CharacterPortrait from './CharacterPortrait'
import { RelationshipChanges } from './RelationshipJourney'
import { getCharacter } from './characters/roster.js'
import { friendshipLabel, friendshipProgress, relationshipFor, requestIdFor, threadsFor } from './characters/relationships.js'
import { MessageHistory } from './PhoneInbox.jsx'
import { CONTEXT_LINES, MAX_CONVERSATION_LINES, validDialogue } from './characters/dialogueContract.js'
import { goalChoices, goalDecisions, goalFor } from './characters/conversationGoals.js'
import { validateRequest } from '../server/dialogue.js'
import { generateOfflineDialogue } from '../server/offlineDialogue.js'
import './StoryFrame.css'
import './Phone.css'

async function requestDialogue(body, signal) {
  // Static hosts have no API route. Use the same validated scenes as no-key development.
  if (import.meta.env.PROD) return generateOfflineDialogue(validateRequest(JSON.parse(body)))
  const response = await fetch('/api/dialogue', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-PWB-Dialogue': '1' },
    body, signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]),
  })
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Conversations aren’t available here yet. Please try again from the local game preview.')
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(typeof result?.message === 'string' ? result.message : 'Conversations aren’t available here yet. Please try again from the local game preview.')
  return result
}

export default function StoryFrame({ state, dispatch, onLeave, onSound }) {
  const encounter = state.encounter
  const character = getCharacter(encounter.characterId)
  const relationship = relationshipFor(state, character.id)
  const goal = goalFor(character, encounter.storyBond)
  const [showHistory, setShowHistory] = useState(false)
  const [showPlayerLine, setShowPlayerLine] = useState(false)
  const lineRef = useRef(null)
  const threadRef = useRef(null)
  const latest = encounter.transcript.at(-1)
  const needsContinue = showPlayerLine && encounter.status === 'ready'
  const complete = encounter.finished && !showPlayerLine
  const line = needsContinue ? encounter.transcript.at(-2) : latest
  const playerSpeaking = line?.role === 'player'
  const loading = encounter.status === 'loading'
  const ready = encounter.status === 'ready' && !encounter.finished && !showPlayerLine
  const visibleTranscript = needsContinue ? encounter.transcript.slice(0, -1) : encounter.transcript
  const visibleSteps = Math.min(goal.steps.length, Math.max(0, visibleTranscript.filter((item) => item.role === 'character').length - 1))
  const choices = goalChoices(character, encounter.replies, encounter.storyBond, goalDecisions(character, encounter.transcript, encounter.storyBond))
  const requestId = requestIdFor(encounter)
  const attempt = encounter.attempt
  const body = JSON.stringify({ requestId, characterId: character.id, playerName: state.player.name,
    channel: encounter.channel ?? 'visit', intent: encounter.intent, context: { day: encounter.day, season: encounter.season, timeOfDay: encounter.timeOfDay, weather: encounter.weather },
    relationship, transcript: encounter.transcript.slice(-CONTEXT_LINES).map(({ role, text }) => ({ role, text })) })

  useEffect(() => {
    if (!loading) return
    const controller = new AbortController()
    async function getReply() {
      try {
        const result = await requestDialogue(body, controller.signal)
        if (!validDialogue(result)) throw new Error('That reply didn’t come through clearly. Please try again.')
        if (!controller.signal.aborted) dispatch({ type: 'dialogue-success', requestId, attempt, result })
      } catch (error) {
        if (!controller.signal.aborted) dispatch({ type: 'dialogue-error', requestId, attempt,
          message: error.name === 'TimeoutError' ? 'The reply is taking too long. Please try again.'
            : error instanceof TypeError ? 'We couldn’t reach the conversation service. Please try again.' : error.message })
      }
    }
    getReply()
    return () => controller.abort()
  }, [body, loading, requestId, attempt, dispatch])

  useEffect(() => { if (line?.role === 'character') lineRef.current?.focus({ preventScroll: true }) }, [line])
  useEffect(() => { if (encounter.channel === 'text' && threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight }, [encounter.channel, visibleTranscript.length, needsContinue])
  function reply(text) {
    onSound('choice')
    dispatch({ type: 'reply', text })
    setShowPlayerLine(true)
  }

  if (encounter.channel === 'text') return <section className="phone-shell" aria-label={`Messages with ${character.name}`}>
    <div className="phone-hardware"><div className="phone-island" aria-hidden="true" />
      <header className="phone-header"><div><span>MESSAGES · {encounter.mode === 'offline' ? 'OFFLINE DEMO' : 'YOUR PHONE'}</span><h2>{character.name}</h2><p>{goal.title} · {visibleTranscript.length}/{MAX_CONVERSATION_LINES} messages</p></div><button type="button" aria-label="Close conversation" onClick={onLeave}>×</button></header>
      <div ref={threadRef} className="phone-thread" aria-label="Message conversation" aria-live="polite"><MessageHistory threads={threadsFor(state, character.id).filter((thread) => thread.id !== encounter.id)} /><p className="phone-date">Day {encounter.day + 1} · Tonight</p>{visibleTranscript.map((item, index) => <div className={`phone-bubble${item.role === 'player' ? ' is-player' : ''}`} key={index}><small>{item.speaker}</small><p>{item.text}</p></div>)}{loading && <p className="phone-status">{character.name} is typing…</p>}</div>
      <div className="phone-actions">
        {encounter.status === 'error' && <><p role="alert">{encounter.error}</p><button type="button" onClick={() => dispatch({ type: 'retry' })}>Try again</button></>}
        {needsContinue && <button type="button" onClick={() => { onSound(encounter.finished ? 'complete' : 'navigate'); setShowPlayerLine(false) }}>Continue →</button>}
        {ready && <><p>{visibleSteps < goal.steps.length ? goal.steps[visibleSteps].label : 'Finish your conversation'}</p>{encounter.suggestions.map((text) => <button type="button" key={text} onClick={() => reply(text)}>{text}</button>)}</>}
        {complete && <div className="phone-result"><p>{encounter.relationshipNote}</p><p>{encounter.earned ? `+${relationship.lastVisit.changes.friendship} friendship XP · Trust ${relationship.lastVisit.changes.trust >= 0 ? '+' : ''}${relationship.lastVisit.changes.trust} · Comfort +${relationship.lastVisit.changes.comfort}` : 'Remembered · No extra points today'}</p><button type="button" onClick={onLeave}>Back to messages</button></div>}
      </div><div className="phone-homebar" aria-hidden="true" />
    </div>
  </section>

  return <section className="story-frame" aria-label={`${character.activity.title} story scene`}>
    <div className="story-visual">
      <EncounterCanvas character={character} playerSpeaking={playerSpeaking || loading} finished={complete} />
      <div className="story-scene-title"><span>{character.location} · Inside</span><strong>{character.activity.title}</strong></div>
      <button className="story-exit" type="button" onClick={onLeave}>{encounter.finished ? 'Return to neighborhood' : 'Leave for now'}</button>
      {showHistory && <section className="story-history" aria-label="Conversation history"><h3>This conversation</h3><ol>{visibleTranscript.map((item, index) => <li key={index}><strong>{item.speaker}</strong><p>{item.text}</p></li>)}</ol></section>}
    </div>
    <div className={`story-dialogue ${playerSpeaking ? 'speaking-player' : ''} ${complete ? 'is-complete' : ''}`}>
      <div className="story-player-portrait">
        <CharacterPortrait appearance={state.player.appearance} name={state.player.name} framing="bust" transparent />
        <span className="story-player-name">{state.player.name} · You</span>
      </div>
      <span className="story-speaker">{line?.speaker ?? character.name}{playerSpeaking ? ' · You' : ''}</span>
      <div className="story-dialogue-content">
        <div className="story-dialogue-heading"><span className={`story-turn-label ${encounter.mode === 'offline' ? 'offline-mode' : ''}`} title={encounter.mode === 'offline' ? 'Uses reusable dialogue patterns and character traits. No AI service is connected.' : undefined}>{encounter.mode === 'offline' ? 'Offline demo' : complete ? 'A shared moment' : 'Your story, together'}</span><button type="button" className="story-history-toggle" aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)}>{showHistory ? 'Hide conversation' : 'Conversation history'}</button></div>
        <div className="story-objective" aria-label="Visit objective"><strong>{goal.title}</strong><small>{complete ? 'Concluded' : visibleSteps < goal.steps.length ? `${goal.steps[visibleSteps].label} · ${visibleSteps + 1} of ${goal.steps.length}` : 'A moment shared · Say goodbye'}<span>{visibleTranscript.length}/{MAX_CONVERSATION_LINES} lines</span></small></div>
        {line && <p className="story-line" ref={lineRef} tabIndex={-1} aria-live="polite" aria-atomic="true">{line.text}</p>}
        {loading && <p className="story-thinking" role="status">{character.name} is thinking<span aria-hidden="true">…</span></p>}
        {encounter.status === 'error' && <div className="story-connection"><p role="alert">{encounter.error}</p><button type="button" onClick={() => dispatch({ type: 'retry' })}>Try again</button></div>}
        {needsContinue && <div className="story-actions"><button className="story-continue" type="button" onClick={() => { onSound(encounter.finished ? 'complete' : 'navigate'); setShowPlayerLine(false) }}>Continue →</button></div>}
        {complete && <div className="story-ending"><p className="story-outcome">{encounter.relationshipNote}</p><RelationshipChanges visit={relationship.lastVisit} /><p>{encounter.outcome}</p><p role="status">{encounter.earned ? 'A shared visit remembered' : 'Another memory today · No extra points'} · Level {friendshipProgress(relationship.friendship).level} · {friendshipLabel(relationship.friendship)}{relationship.romantic ? ' · ♡ Mutual interest' : ''}</p></div>}
        {ready && <>
          <div className="story-choices" aria-label="Choose your response">{encounter.suggestions.map((text, index) => <button type="button" key={index} onClick={() => reply(text)}>{choices[index]?.intent === 'romance' ? '♡ ' : ''}{text}</button>)}</div>
        </>}
      </div>
      {complete && <div className="story-return"><button type="button" onClick={onLeave}>Back to the neighborhood</button></div>}
    </div>
  </section>
}
