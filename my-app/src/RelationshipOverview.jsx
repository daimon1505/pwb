import { characters } from './characters/roster.js'
import { relationshipFor } from './characters/relationships.js'
import { relationshipOverview } from './characters/relationshipOverview.js'
import './RelationshipOverview.css'

function VoxelPortrait({ person }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" shapeRendering="crispEdges">
    <rect width="48" height="48" fill="#f8edf3" />
    <rect x="10" y="7" width="28" height="28" fill={person.hairColor} />
    {person.hairStyle === 'long' && <rect x="8" y="20" width="32" height="20" fill={person.hairColor} />}
    <rect x="15" y="12" width="18" height="18" fill={person.skinColor} />
    <rect x="13" y="7" width="22" height="7" fill={person.hairColor} />
    <rect x="13" y="12" width="7" height="5" fill={person.hairColor} />
    <rect x="19" y="20" width="3" height="3" fill="#3e303b" /><rect x="27" y="20" width="3" height="3" fill="#3e303b" />
    <rect x="9" y="32" width="30" height="16" fill={person.color} /><rect x="21" y="29" width="7" height="5" fill={person.skinColor} />
    {person.jacket && <rect x="22" y="35" width="5" height="13" fill="#f5e5ca" />}
  </svg>
}

export default function RelationshipOverview({ relationships, onSelect }) {
  return <section className="relationship-overview" aria-label="Your relationships at a glance">
    <div className="relationship-overview-heading"><span>YOUR CONNECTIONS</span><small>Select a neighbor for details</small></div>
    <div className="relationship-overview-list">{characters.map((person) => {
      const bond = relationshipFor({ relationships }, person.id)
      const { progress, stage, status, progressLabel } = relationshipOverview(bond)
      return <button type="button" className="relationship-overview-person" key={person.id} onClick={() => onSelect(person.id)}
        aria-label={`${person.name}: level ${progress.level}, ${progress.title}. ${progressLabel}. Conversation stage: ${stage}. ${status}. Open relationship details.`}>
        <span className="relationship-ring" style={{ '--relationship-progress': `${progress.percent}%`, '--relationship-color': person.color }}>
          <span className="relationship-ring-portrait"><VoxelPortrait person={person} /></span><span className="relationship-ring-level" aria-hidden="true">{progress.level}</span>
        </span>
        <span className="relationship-overview-copy"><strong>{person.name}</strong><span>Lv. {progress.level} · {progress.title}</span><small>{stage} · {status}</small></span>
      </button>
    })}</div>
  </section>
}
