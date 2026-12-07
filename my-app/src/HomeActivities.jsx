import CharacterPortrait from './CharacterPortrait'
import { outfitColors } from './characters/appearance.js'
import './HomeActivities.css'

const colorNames = ['Lavender', 'Rose', 'Blue', 'Sage', 'Honey']

export default function HomeActivities({ timeOfDay, player, lampOn, onLamp, onOutfit, onPhone, onSetup, onSleep, onHouse }) {
  const evening = timeOfDay === 'Night' || timeOfDay === 'Dusk'
  const selected = player?.appearance.color
  return <section className="home-activities" id="home-activities" tabIndex={-1} aria-labelledby="home-activities-title">
    <div className="home-activities-heading"><div><span>YOUR ROOM · {evening ? 'WIND DOWN' : 'MAKE YOURSELF AT HOME'}</span><h2 id="home-activities-title">Your time at home</h2></div><button type="button" className="home-lamp" aria-pressed={lampOn} onClick={onLamp}>✦ Bedside lamp <b>{lampOn ? 'On' : 'Off'}</b></button></div>
    <div className="home-activities-grid">
      <details className="home-card"><summary><span aria-hidden="true">✿</span><span><strong>Change your outfit</strong><small>Try on a color now</small></span></summary>
        {player ? <div className="home-wardrobe"><CharacterPortrait appearance={player.appearance} name="Your outfit" /><div><p>Your outfit changes as soon as you choose a color.</p><div className="wardrobe-colors">{outfitColors.map((color, index) => <button key={color} type="button" style={{ '--outfit-color': color }} aria-label={`${colorNames[index]} outfit`} aria-pressed={selected === color} onClick={() => onOutfit(color)}><span aria-hidden="true" />{colorNames[index]}</button>)}</div><p role="status">Wearing {colorNames[outfitColors.indexOf(selected)]}.</p></div></div> : <div className="home-card-content"><p>Create your character before choosing an outfit.</p><button type="button" onClick={onSetup}>Create character</button></div>}
      </details>
      <div className="home-card home-phone"><div><span aria-hidden="true">▣</span><span><strong>Your phone</strong><small>Message neighbors at night</small></span></div><button type="button" onClick={onPhone}>Open phone</button></div>
      <div className="home-card home-rest"><div><span aria-hidden="true">☾</span><span><strong>Rest until morning</strong><small>{evening ? 'Wake at 8:00 AM' : 'Available at dusk or night'}</small></span></div><button type="button" disabled={!evening} onClick={onSleep}>Sleep</button></div>
    </div>
    <p className="home-activities-foot">Outfits and progress last for this session. <button type="button" onClick={onHouse}>Customize your house ↗</button></p>
  </section>
}
