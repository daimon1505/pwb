import { useEffect, useRef, useState } from 'react'
import { characters } from './characters/roster.js'
import { relationshipFor, threadsFor, threadForNight, nightFor } from './characters/relationships.js'
import { canText } from './characters/textStories.js'
import './Phone.css'

export function MessageHistory({ threads }) {
  return threads.map((thread) => <div className="phone-history-group" key={thread.id}>
    <p className="phone-date">Day {thread.day + 1} · {thread.finished ? 'Conversation complete' : 'Unfinished conversation'}</p>
    {thread.transcript.length ? thread.transcript.map((item, index) => <div className={`phone-bubble${item.role === 'player' ? ' is-player' : ''}`} key={index}><small>{item.speaker}</small><p>{item.text}</p></div>) : <p className="phone-status">Waiting for the first message.</p>}
  </div>)
}

export default function PhoneInbox({ social, day, dayPhase, timeOfDay, onClose, onMessage }) {
  const [selected, setSelected] = useState(null)
  const historyRef = useRef(null)
  useEffect(() => { if (selected && historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight }, [selected])
  const person = characters.find((item) => item.id === selected)
  const threads = person ? threadsFor(social, person.id) : []
  const tonight = person ? threadForNight(social, person.id, nightFor(day, dayPhase)) : null
  const unlocked = person && canText(relationshipFor(social, person.id))
  const available = !!social.player && unlocked && timeOfDay === 'Night'
  return <section className="phone-shell" aria-label="Your in-game phone">
    <div className="phone-hardware"><div className="phone-island" aria-hidden="true" />
      <header className="phone-header"><div><span>YOUR PHONE</span><h2>{person ? person.name : 'Messages'}</h2><p>{person ? 'Your conversation history' : 'One conversation per person each night.'}</p></div><button type="button" aria-label={person ? 'Back to contacts' : 'Close phone'} onClick={() => person ? setSelected(null) : onClose()}>{person ? '‹' : '×'}</button></header>
      {person ? <>
        <div ref={historyRef} className="phone-thread" aria-label={`Message history with ${person.name}`}>
          {threads.length ? <MessageHistory threads={threads} /> : <p className="phone-hint">No messages yet. Start a conversation tonight.</p>}
        </div>
        <div className="phone-actions">
          {available && !tonight && <button type="button" onClick={() => onMessage(person.id)}>Start tonight’s conversation</button>}
          {available && tonight && !tonight.finished && <button type="button" onClick={() => onMessage(person.id)}>Continue tonight’s conversation</button>}
          <p>{timeOfDay !== 'Night' ? 'New conversations are available at night.' : tonight?.finished ? 'You’ve chatted tonight. Start a new conversation next night.' : !available ? 'Complete a visit together to unlock messages.' : 'Your messages are kept for this play session.'}</p>
        </div>
      </> : <div className="phone-contacts"><p className="phone-hint">{timeOfDay === 'Night' ? 'Choose a friend to read your messages or chat tonight.' : 'Read your messages anytime. New conversations are available at night.'}</p>
        {characters.map((contact) => {
          const contactUnlocked = canText(relationshipFor(social, contact.id))
          const history = threadsFor(social, contact.id)
          const current = threadForNight(social, contact.id, nightFor(day, dayPhase))
          return <button className="phone-contact" type="button" key={contact.id} disabled={!social.player || (!contactUnlocked && !history.length)} onClick={() => setSelected(contact.id)}>
            <span className="phone-contact-avatar" style={{ '--avatar-color': contact.color }}>{contact.name[0]}</span><span><strong>{contact.name}</strong><small>{!social.player ? 'Create your character first' : !contactUnlocked ? 'Unlock by completing a visit together' : timeOfDay !== 'Night' ? 'View message history' : current?.finished ? 'Chatted tonight · View messages' : current ? 'Conversation in progress' : 'Available to chat tonight'}</small></span><span aria-hidden="true">{contactUnlocked ? '›' : '⌑'}</span>
          </button>
        })}
      </div>}
      <p className="phone-footnote">Messages last for this play session.</p><div className="phone-homebar" aria-hidden="true" />
    </div>
  </section>
}
