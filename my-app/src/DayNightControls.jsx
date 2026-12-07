import { characters, isAvailable } from './characters/roster.js'
import { formatWorldTime } from './worldClock.js'
import './DayNightControls.css'

export default function DayNightControls({ dayPhase, timeOfDay, worldDay, season, seasonDay, running, paused, onToggle, onJump, timeSpeed, onSpeed, onForward }) {
  const available = characters.filter((person) => isAvailable(person, timeOfDay)).map((person) => person.name)
  return <div className="day-night-controls">
    <div className={`time-now ${timeOfDay.toLowerCase()}`}>
      <span className="time-now-icon" aria-hidden="true">{timeOfDay === 'Night' ? '☾' : '☀'}</span>
      <div><span>Neighborhood time</span><strong>{formatWorldTime(dayPhase)}</strong><small>{timeOfDay} · Day {worldDay + 1}</small></div>
      <span className="time-running-state">{paused || !running ? 'Paused' : timeSpeed === 1 ? 'Playing' : `${timeSpeed}× speed`}</span>
    </div>
    <ol className="time-phase-path" aria-label="Daily cycle">{['Dawn', 'Day', 'Dusk', 'Night'].map((phase) => <li key={phase} aria-current={phase === timeOfDay ? 'step' : undefined}>{phase}</li>)}</ol>
    <p className="time-neighbors"><strong>Here now:</strong> {available.join(', ') || 'No neighbors'}. Visit them in Characters & story.</p>
    <div className="time-simple-actions">
      <button type="button" disabled={paused} onClick={onToggle}>{running ? 'Pause time' : 'Resume time'}</button>
      <button type="button" disabled={paused} onClick={() => onJump(.5)}>☀ Next daytime</button>
      <button type="button" disabled={paused} onClick={() => onJump(.875)}>☾ Next nighttime</button>
    </div>
    <p className="time-hint">Jump forward to noon or 9 PM. Time pauses during conversations and in the dialogue viewer.</p>
    <details className="time-advanced"><summary>Time speed & skip days</summary>
      <label className="select-control">Time speed<select value={timeSpeed} onChange={(event) => onSpeed(Number(event.target.value))} disabled={paused}>
        <option value="1">Normal · 1×</option><option value="5">Fast · 5×</option><option value="30">Faster · 30×</option><option value="120">Very fast · 120×</option>
      </select></label>
      <p className="time-hint">At normal speed, one full day takes 5 minutes. Speed changes do not resume paused time.</p>
      <div className="time-skip-actions"><button type="button" disabled={paused} onClick={() => onForward(1)}>Skip 1 day</button><button type="button" disabled={paused} onClick={() => onForward(7)}>Skip 7 days</button></div>
    </details>
    <p className="time-season-note">{season.name} · Season day {seasonDay} of 90. Change the season below.</p>
  </div>
}
