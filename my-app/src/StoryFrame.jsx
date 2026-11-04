import { useEffect, useRef, useState } from 'react'
import EncounterCanvas from './EncounterCanvas'
import CharacterPortrait from './CharacterPortrait'
import { getCharacter } from './characters/roster.js'
import { friendshipLabel, relationshipFor, requestIdFor } from './characters/relationships.js'
import { CONTEXT_LINES, MAX_CONVERSATION_LINES, validDialogue } from './characters/dialogueContract.js'
import { goalChoices, goalDecisions, goalFor } from './characters/conversationGoals.js'
import './StoryFrame.css'

export default function StoryFrame({ state, dispatch, onLeave }) {
  const encounter = state.encounter
  const character = getCharacter(encounter.characterId)
  const relationship = relationshipFor(state, character.id)
  const goal = goalFor(character)
  const [showHistory, setShowHistory] = useState(false)
  const [showPlayerLine, setShowPlayerLine] = useState(false)
  const lineRef = useRef(null)
  const latest = encounter.transcript.at(-1)
  const needsContinue = showPlayerLine && encounter.status === 'ready'
  const complete = encounter.finished && !showPlayerLine
  const line = needsContinue ? encounter.transcript.at(-2) : latest
  const playerSpeaking = line?.role === 'player'
  const loading = encounter.status === 'loading'
  const ready = encounter.status === 'ready' && !encounter.finished && !showPlayerLine
  const visibleTranscript = needsContinue ? encounter.transcript.slice(0, -1) : encounter.transcript
  const visibleSteps = Math.min(goal.steps.length, Math.max(0, visibleTranscript.filter((item) => item.role === 'character').length - 1))
  const choices = goalChoices(character, encounter.replies, relationship, goalDecisions(character, encounter.transcript))
  const requestId = requestIdFor(encounter)
  const attempt = encounter.attempt
  const body = JSON.stringify({ requestId, characterId: character.id, playerName: state.player.name,
    intent: encounter.intent, context: { day: encounter.day, season: encounter.season, timeOfDay: encounter.timeOfDay },
    relationship, transcript: encounter.transcript.slice(-CONTEXT_LINES).map(({ role, text }) => ({ role, text })) })

  useEffect(() => {
    if (!loading) return
    const controller = new AbortController()
    async function getReply() {
      try {
        const response = await fetch('/api/dialogue', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-PWB-Dialogue': '1' },
          body, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(45000)]),
        })
        if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Conversations aren’t available here yet. Please try again from the local game preview.')
        const result = await response.json().catch(() => null)
        if (!response.ok) throw new Error(typeof result?.message === 'string' ? result.message : 'Conversations aren’t available here yet. Please try again from the local game preview.')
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
  function reply(text) {
    dispatch({ type: 'reply', text })
    setShowPlayerLine(true)
  }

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
        {needsContinue && <div className="story-actions"><button className="story-continue" type="button" onClick={() => setShowPlayerLine(false)}>Continue →</button></div>}
        {complete && <div className="story-ending"><p className="story-outcome">{encounter.relationshipNote}</p><p>{encounter.outcome}</p><p role="status">{encounter.earned ? 'A shared visit remembered' : 'Another memory together'} · {friendshipLabel(relationship.friendship)}{relationship.romantic ? ' · ♡ Mutual interest' : ''}</p></div>}
        {ready && <>
          <div className="story-choices" aria-label="Choose your response">{encounter.suggestions.map((text, index) => <button type="button" key={index} onClick={() => reply(text)}>{choices[index]?.intent === 'romance' ? '♡ ' : ''}{text}</button>)}</div>
        </>}
      </div>
      {complete && <div className="story-return"><button type="button" onClick={onLeave}>Back to the neighborhood</button></div>}
    </div>
  </section>
}
