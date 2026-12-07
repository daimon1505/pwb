import { characters } from './characters/roster.js'
import { lifePlaces } from './characters/neighborLife.js'
import { formatWorldTime } from './worldClock.js'
import './NeighborLifePanel.css'

export default function NeighborLifePanel({ life }) {
  const latest = life.events.at(-1)
  return <section className="neighbor-life" aria-label="Neighborhood activity">
    <div className="neighbor-life-heading"><span aria-hidden="true">✦</span><div><strong>Around the neighborhood</strong><small>Neighbors make their own plans</small></div></div>
    <p>{latest ? latest.text : 'Neighbors are choosing where to go.'}</p>
    <details><summary>See how neighbors decide</summary>
      <p>Plans use the time, weather, personality, and the player’s latest interaction. Neighbors stay on the streets; they do not enter buildings on their own.</p>
      {characters.map((person) => {
        const agent = life.agents[person.id]
        const memory = agent.memories.at(-1)
        return <div className="neighbor-life-agent" key={person.id}>
          <strong>{person.name} · {agent.available ? agent.moving ? 'Walking' : 'At a stop' : 'Away'}</strong>
          <p>{agent.activity} · {agent.reason}.</p>
          {agent.candidates && <p>Options: {agent.candidates.slice(0, 3).map(({ place, score }) => `${lifePlaces[place].name} (${score})`).join(' · ')}. Higher scores are preferred.</p>}
          {memory && <p>Last remembered: {memory.text} · Day {Math.floor(memory.time) + 1}, {formatWorldTime(memory.time)}</p>}
        </div>
      })}
    </details>
  </section>
}
