import { getCharacter } from './characters/roster.js'
import { gameGuidance } from './gameGuidance.js'
import './GameGuidance.css'

export default function GameGuidance({ social, day, dayPhase, timeOfDay, view, notice, onAction, onHouse, onHome }) {
  const encounter = social.encounter
  const person = encounter && getCharacter(encounter.characterId)
  const guidance = encounter ? {
    title: `A moment with ${person.name}`,
    message: encounter.status === 'error' ? 'The conversation could not continue. Use Try again, or leave and return later.'
        : 'Choose a response, then select Continue. Finish the conversation to see how your choices shaped the connection.',
  } : gameGuidance({ player: social.player, relationships: social.relationships, textThreads: social.textThreads, day, dayPhase, timeOfDay, view })

  return <section className="game-guidance" aria-label="Your next step">
    <div className="guidance-symbol" aria-hidden="true">✦</div>
    <div className="guidance-copy" aria-live="polite" aria-atomic="true">
      <span>{encounter ? 'Your shared moment' : `Day ${day + 1} · Your next step`}</span>
      {notice && !encounter && notice.day === day && <p className="guidance-feedback">{notice.text}</p>}
      <strong>{guidance.title}</strong><p>{guidance.message}</p>
    </div>
    {!encounter && <div className="guidance-actions"><button type="button" onClick={() => onAction(guidance.action)}>{guidance.label} →</button>{guidance.action === 'phone' && <button type="button" className="guidance-house" onClick={() => onAction('home')}>Home activities</button>}{guidance.action === 'time' && <button type="button" className="guidance-house" onClick={() => onAction('story')}>See neighbors</button>}{social.player && view === 'neighborhood' && timeOfDay === 'Night' && <button type="button" className="guidance-house" onClick={onHome}>Head home</button>}{social.player && <button type="button" className="guidance-house" onClick={onHouse}>Edit your house</button>}</div>}
  </section>
}
