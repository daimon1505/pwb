import { canInviteDate, FRIENDSHIP_PER_VISIT, friendshipProgress, friendshipMilestones } from './characters/relationships.js'
import { agreementFor } from './characters/proceduralStories.js'
import { sharedKnowledgeOverview } from './characters/relationshipOverview.js'
import './RelationshipJourney.css'

const signed = (value) => value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0'
const metrics = [['friendship', 'Friendship'], ['trust', 'Trust'], ['comfort', 'Comfort']]

export function RelationshipChanges({ visit }) {
  if (!visit) return null
  const leveledUp = visit.levelAfter > visit.levelBefore
  return <div className="relationship-reward" aria-label="Changes from this visit">
    {leveledUp && <div className="relationship-level-up"><span aria-hidden="true">✦</span><div><strong>Level up! {visit.levelBefore} → {visit.levelAfter}</strong><small>{friendshipMilestones.find((stage) => stage.level === visit.levelAfter)?.title}</small></div></div>}
    <div className="relationship-changes">{metrics.map(([key, label]) => <span key={key} className={visit.changes[key] < 0 ? 'is-decreased' : ''}>{label} <strong>{signed(visit.changes[key])}{key === 'friendship' ? ' XP' : ''}</strong></span>)}</div>
  </div>
}

export function RelationshipProcess() {
  return <details className="relationship-process">
    <summary><span className="relationship-process-icon" aria-hidden="true">✧</span><span>Little moments, deeper bonds<small>How relationships grow</small></span><span className="relationship-chevron" aria-hidden="true">⌄</span></summary>
    <ol><li><strong>Meet</strong><span>Share an activity</span></li><li><strong>Choose</strong><span>Express your view</span></li><li><strong>Conclude</strong><span>Let the moment settle</span></li><li><strong>Remember</strong><span>Carry it into next time</span></li></ol>
    <p>Finished visits and texts can grow friendship. Your choices shape trust and comfort; you can disagree or keep things light.</p>
  </details>
}

export default function RelationshipJourney({ person, bond, day }) {
  const progress = friendshipProgress(bond.friendship)
  const { next } = progress
  const visitsToNext = Math.ceil(progress.remaining / FRIENDSHIP_PER_VISIT)
  const visit = bond.lastVisit
  const moments = bond.visits + (bond.texts ?? 0)
  const knowledge = sharedKnowledgeOverview(bond)
  return <section className="relationship-journey" aria-label={`Relationship with ${person.name}`}>
    <div className={`bond-level-card ${next ? '' : 'is-max-level'}`}>
      <div className="bond-level-heading">
        <div className="bond-level-badge" aria-label={`Friendship level ${progress.level}`}><span>LV</span><strong>{progress.level}</strong><i aria-hidden="true">✦</i></div>
        <div className="bond-level-title"><span>YOUR FRIENDSHIP</span><h4>{progress.title}</h4><small>{moments ? `${moments} shared ${moments === 1 ? 'moment' : 'moments'}` : 'Every story starts with hello'}</small></div>
      </div>
      <div className="bond-xp-label"><strong>{next ? `Next · Level ${next.level}` : '✦ Highest friendship level'}</strong><span>{next ? `${progress.earned} / ${progress.needed} XP` : `${progress.total} friendship XP`}</span></div>
      <div className="bond-xp-track" role="progressbar" aria-label={`Friendship level progress with ${person.name}`} aria-valuemin={0} aria-valuemax={next ? progress.needed : 100} aria-valuenow={next ? progress.earned : 100} aria-valuetext={next ? `Level ${progress.level}, ${progress.remaining} XP to level ${next.level}: ${next.title}` : `Level ${progress.level}: ${progress.title}. Highest friendship level reached.`}><span style={{ width: `${progress.percent}%` }} /></div>
      <p className="bond-next-hint">{next ? <>{progress.remaining} XP to <strong>{next.title}</strong> · {visitsToNext} daily {visitsToNext === 1 ? 'visit' : 'visits'}</> : 'A familiar place in each other’s day.'}</p>
      <ol className="bond-level-path" aria-label={`Friendship levels with ${person.name}`}>{friendshipMilestones.map((stage) => <li key={stage.level} className={stage.level <= progress.level ? 'is-reached' : ''} aria-current={stage.level === progress.level ? 'step' : undefined}><span aria-hidden="true">{stage.level < progress.level ? '✓' : stage.level}</span><small>Lv. {stage.level}</small><span className="sr-only">{stage.title}{stage.level === progress.level ? ', current level' : stage.level < progress.level ? ', reached' : ', upcoming'}</span></li>)}</ol>
    </div>
    <dl className="bond-feelings"><div className={bond.trust < 0 ? 'is-cautious' : ''}><dt><span aria-hidden="true">✧</span> Trust <span>{bond.trust > 0 ? '+' : ''}{bond.trust}</span></dt><dd>{bond.trust < 0 ? 'Needs a little care' : bond.trust > 0 ? 'Growing together' : 'Getting to know you'}</dd></div><div><dt><span aria-hidden="true">☁</span> Comfort <span>{bond.comfort}</span></dt><dd>{bond.comfort > 0 ? 'Finding your ease' : 'At your own pace'}</dd></div></dl>
    {bond.romantic && <p className="bond-romance-badge">♡ Mutual interest</p>}
    <details className="relationship-details">
      <summary><span>Your journey & memories</span><span className="relationship-chevron" aria-hidden="true">⌄</span></summary>
      <section className="bond-knowledge" aria-label={`Getting to know ${person.name}`}>
        <h4>Getting to know each other</h4>
        <ol className="bond-knowledge-stages">{[
          ['introduction', 'First meeting', 'Introduce yourselves through a shared activity.'],
          ['getting-to-know', 'Getting to know', 'Learn each other’s perspectives through later moments.'],
          ['closer', 'Closer conversations', 'Some in-person scenes can include a modest personal feeling.'],
        ].map(([id, title, description]) => <li key={id} className={knowledge.stage === id ? 'is-current' : ''} aria-current={knowledge.stage === id ? 'step' : undefined}><strong>{title}{knowledge.stage === id ? ' · Now' : ''}</strong><span>{description}</span></li>)}</ol>
        <p>Closeness depends on in-person visits, friendship XP, and trust—not friendship level alone. Texts do not count as in-person visits. Deeper disclosures depend on the scene and aren’t guaranteed.</p>
        {knowledge.stage !== 'closer' && <p className="bond-knowledge-next">For closer conversations: {knowledge.remaining.visits} more in-person {knowledge.remaining.visits === 1 ? 'visit' : 'visits'}, {knowledge.remaining.friendship} more friendship XP, and {knowledge.remaining.trust} more trust needed.</p>}
        {knowledge.exchange ? <div className="bond-knowledge-exchange"><strong>From your last completed moment</strong><p><b>You shared:</b> {knowledge.exchange.text}</p><p><b>{person.name} shared:</b> {knowledge.exchange.reaction}</p><small>These are actual lines from your last completed visit or text, not a complete history.</small></div> : <p>Complete a visit or text to see something each of you shared.</p>}
      </section>
      <h4>Four levels of friendship</h4>
      <ol className="relationship-milestones">{friendshipMilestones.map((stage) => <li key={stage.level} className={stage.level <= progress.level ? 'is-reached' : ''} aria-current={stage.level === progress.level ? 'step' : undefined}><span aria-hidden="true">{stage.level}</span><strong>{stage.title}</strong><small>{stage.score} total XP{stage.level === progress.level ? ' · You are here' : ''}</small></li>)}</ol>
      <p>Earn {FRIENDSHIP_PER_VISIT} friendship XP when you finish your first completed visit or text each day. Trust and comfort grow through your choices, separately from your friendship level.</p>
      <p className="relationship-daily">{bond.lastDay === day ? 'Today’s points have settled. Another visit can still change your shared memory and their impression.' : 'Your next completed visit or text today can change friendship, trust, and comfort.'} Leaving early keeps your previous progress. You can start one text conversation per person each night.</p>
      <div className="relationship-romance"><h4>{person.romance ? 'A separate, optional path' : 'A friendship story'}</h4><p>{!person.romance ? `${person.name}’s story stays platonic.` : bond.romantic ? '♡ Mutual interest · You asked, and they accepted.' : canInviteDate(person, bond) ? 'You can invite them on a date at the end of a visit. They can accept or decline; friendship does not require romance.' : 'After your first completed visit, a date invitation can appear at the end of a later visit. Mutual interest takes an invitation and an acceptance.'}</p></div>
      {visit ? <section className="relationship-last-visit" aria-label={`Last completed moment with ${person.name}`}>
        <h4>Your last shared moment</h4>
        <RelationshipChanges visit={visit} />
        <p>{visit.note}</p>
        {!visit.earned && <p className="relationship-daily">Another moment on the same day: a new memory, with no extra points.</p>}
        <details className="relationship-choices"><summary>Choices that shaped it</summary>
          <p>Choice effects combine at the first completed visit or text each day. Totals above show the actual change, within score limits.</p>
          <ol>{visit.choices.map((choice, index) => <li key={index}><p><strong>You:</strong> {choice.text}</p><p><strong>{person.name}:</strong> {choice.reaction}</p><small>{choice.effects.trust || choice.effects.comfort ? [['trust', 'Trust'], ['comfort', 'Comfort']].filter(([key]) => choice.effects[key]).map(([key, label]) => `${label} ${signed(choice.effects[key])}`).join(' · ') : 'A preference shared · No point change'}</small></li>)}</ol>
        </details>
        {visit.romance && <p>{visit.romance === 'accepted' ? 'Your date invitation was accepted.' : 'They declined the date invitation. Friendship can continue.'}</p>}
      </section> : <p>Finish a visit to see which choices shaped your bond.</p>}
      {agreementFor(person, bond.lastAgreement) && <p className="relationship-memory"><strong>Earlier agreement:</strong> {agreementFor(person, bond.lastAgreement).summary}</p>}
      {bond.memory && <p className="relationship-memory"><strong>Remembered:</strong> {bond.memory}</p>}
      {bond.lastReflection && <p className="relationship-memory"><strong>{person.name}’s impression:</strong> {bond.lastReflection} <em>An impression can change with your next visit.</em></p>}
      <small className="relationship-limits">Friendship 0–100 · Trust −100–100 · Comfort 0–100. Progress lasts until you reload.</small>
    </details>
  </section>
}
