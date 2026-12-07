import { useEffect, useRef, useState } from 'react'
import CharacterPortrait from './CharacterPortrait'
import { defaultAppearance } from './characters/appearance.js'
import { friendshipMilestones } from './characters/relationships.js'
import './GameTutorial.css'

const chapters = [
  { id: 'characters', label: 'Your character', tag: '01 · Start with you', title: 'Create your character.', intro: 'Give your character a name and a look, then see yourself in the neighborhood and during conversations.', panel: 'story', target: 'panel-story', action: 'Set up your character', steps: [
    ['Open Characters & story', 'Enter your name under Who will you be? You do not need to sign in to try the game.'],
    ['Choose your look', 'Pick a hairstyle, skin tone, hair color, and outfit color. Your voxel preview updates as you choose.'],
    ['Begin your story', 'Select Begin your story to save your character for this session. Use Edit your character to change your name or look later.'],
  ], tip: 'Your character and relationship progress reset when the page reloads.' },
  { id: 'relationships', label: 'Relationships', tag: '02 · What your choices change', title: 'Let little moments build a bond.', intro: 'Share an activity, express a point of view, and let the conversation reach its goodbye. Agreeing is not the only way to connect.', panel: 'story', target: 'guide-relationships', action: 'Explore character relationships', steps: [
    ['Find a neighbor', 'Look for neighbors walking through the streets. Click one, or approach them in street view and choose Say hello; their card also shows their current area.'],
    ['Choose, then Continue', 'Invite them to their activity venue, then pick one of two replies. Continue reveals the character’s response. Each visit concludes within 10 spoken lines.'],
    ['Watch your friendship grow', 'The circles above the game show each level and conversation stage. Select a circle for that neighbor’s milestones, trust, comfort, and memories.'],
    ['Earn progress', 'The first completed visit or text with each character each day earns 10 friendship XP, up to the score limit. Choices also shape trust and comfort.'],
    ['Look back together', 'Open Your journey & memories on a character card. Romance is a separate, optional path with Jane or Theo.'],
  ], tip: 'Leaving early gives no completion reward. Return visits can update memories without extra points that day. Game progress resets on reload.' },
  { id: 'housing', label: 'Housing edits', tag: '03 · Make a place your own', title: 'Give your home a little personality.', intro: 'World building lets you change your house’s exterior while you explore the neighborhood.', panel: 'world', target: 'guide-housing', action: 'Open housing edits', steps: [
    ['Find Your house', 'Switch to World building and open Your house. Change the number of stories, roof shape, and front porch.'],
    ['Try one detail at a time', 'Toggle the chimney or roof dormer and watch the house update. A flat roof does not support a dormer.'],
    ['Step inside', 'Click your house or My room in the game view. Housing edits currently change its exterior; they do not unlock relationship rewards.'],
  ], tip: 'Finish or leave a conversation before making world edits.' },
  { id: 'time', label: 'Day & night', tag: 'A simple rhythm for your visits', title: 'Find a good time to meet.', intro: 'The clock shows the neighborhood’s time. The day phase determines which neighbors are available.', panel: 'world', target: 'guide-time', action: 'Open day & night', steps: [
    ['Read Here now', 'Day & night lists the neighbors you can visit at this time. Noon is a good time to meet all three.'],
    ['Move forward or take your time', 'Next daytime jumps forward to noon; Next nighttime jumps to 9 PM. Pause time holds the clock while you explore.'],
    ['Spend the evening at home', 'At home, try on an outfit and wear it right away. After a visit, open your phone at night for one conversation per neighbor. Read your message history anytime during this session, or sleep until morning.'],
    ['Keep the basics simple', 'Normal speed takes 5 minutes per full day. Faster speeds and day skipping sit under Time speed & skip days.'],
  ], tip: 'The clock pauses while this guide is open, during conversations, and in the dialogue tree. Weather has its own play/pause controls.' },
  { id: 'debug', label: 'Debugging tools', tag: 'Optional · Look behind the story', title: 'See how a choice becomes a consequence.', intro: 'The Dialogue tree tab shows the current scene’s paths and the relationship changes they can produce.', panel: 'dialogue', target: 'panel-dialogue', action: 'Open Dialogue tree', steps: [
    ['Read a path', 'Choose a character, then click a choice in the tree. Toggle replies, relationship effects, and memories to reveal different layers.'],
    ['Try a what-if', 'Open Starting relationship, choose What-if preview, and adjust XP, trust, or comfort. Select a complete path to see its projected result. This does not change your game progress.'],
    ['Understand visual sliders', 'In World building → Geometry, drag Voxel density for finer blocks or Render resolution for a sharper picture. The number beside a slider is its current value; higher settings need more graphics power.'],
  ], tip: 'The tree previews the assembled scene. AI wording may vary. Return to game takes you back to Characters & story.', secondary: { panel: 'world', target: 'guide-geometry', label: 'Open visual sliders' } },
  { id: 'weather', label: 'Weather & nature', tag: '04 · Optional atmosphere', title: 'A finishing touch, at your own pace.', intro: 'Weather is the least essential part of play. Explore it when you want to change the mood of your neighborhood.', panel: 'world', target: 'guide-weather', action: 'Open weather controls', steps: [
    ['Open Weather & nature', 'Find it near the bottom of World building. A new season-aware forecast is generated each game day.'],
    ['Try manual weather', 'Adjust a weather control to switch to manual. Turn Generate daily weather back on to return to automatic forecasts.'],
    ['Match the season', 'Rain runs outside winter. Snow and fog need winter; plants need spring or summer. Wind works all year. Unavailable controls explain why.'],
  ], tip: 'Rain or snow can shape a later visit. Choices affect relationships; the weather itself does not award points.' },
]

function ChapterVisual({ id, player }) {
  if (id === 'characters') return <div className="guide-player"><CharacterPortrait appearance={player?.appearance ?? defaultAppearance} name={player?.name ?? 'Your character'} /><div><span>YOUR VOXEL CHARACTER</span><strong>{player?.name ?? 'Your story starts here'}</strong><small>Name · Hairstyle · Colors</small><p>Make a character that feels like you.</p></div></div>
  if (id === 'relationships') return <div className="guide-levels">{friendshipMilestones.map((stage) => <div key={stage.level}><span>{stage.level}</span><strong>{stage.title}</strong><small>{stage.score} XP</small></div>)}</div>
  if (id === 'housing') return <div className="guide-house-visual"><div className="guide-house" aria-hidden="true"><i /><span /><b /></div><div><strong>Your house, your details</strong><span>Stories · Roof · Porch</span><small>Changes appear in the neighborhood</small></div></div>
  if (id === 'time') return <div className="guide-time-visual">{[['◐', 'Dawn'], ['☀', 'Day'], ['◒', 'Dusk'], ['☾', 'Night']].map(([symbol, name]) => <div key={name}><span aria-hidden="true">{symbol}</span><strong>{name}</strong></div>)}</div>
  if (id === 'debug') return <div className="guide-flow">{['Your choice', 'Their reaction', 'Trust & comfort', 'A memory'].map((label, index) => <div key={label}><small>0{index + 1}</small><strong>{label}</strong>{index < 3 && <span aria-hidden="true">→</span>}</div>)}</div>
  return <div className="guide-weather-visual"><span aria-hidden="true">☁</span><div><strong>Set the mood</strong><span>Play → adjust → watch</span><small>Pause holds progress · Reset starts fresh</small></div></div>
}

export default function GameTutorial({ onClose, onNavigate, inConversation, player }) {
  const dialogRef = useRef(null)
  const articleRef = useRef(null)
  const [index, setIndex] = useState(0)
  const chapter = chapters[index]
  useEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => { dialog.close(); document.body.style.overflow = previousOverflow }
  }, [])
  function showChapter(next) {
    setIndex(next)
    if (articleRef.current) articleRef.current.scrollTop = 0
  }
  function keepFocusInGuide(event) {
    if (event.key !== 'Tab') return
    const buttons = [...dialogRef.current.querySelectorAll('button:not(:disabled)')]
    const first = buttons[0], last = buttons.at(-1)
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }
  return <dialog ref={dialogRef} className="game-tutorial" aria-labelledby="tutorial-title" aria-describedby="tutorial-intro" onKeyDown={keepFocusInGuide} onCancel={(event) => { event.preventDefault(); onClose() }}>
    <header className="tutorial-header"><div><span className="section-label">A little guide to your neighborhood</span><h2 id="tutorial-title">Make yourself at home.</h2><p id="tutorial-intro">Your character first. Connections next. A home to call your own.</p></div><button type="button" className="tutorial-close" aria-label="Close tutorial" onClick={onClose}><span>Guide on</span> Hide ×</button></header>
    <div className="tutorial-body">
      <nav className="tutorial-chapters" aria-label="Tutorial chapters">{chapters.map((item, i) => <button key={item.id} type="button" aria-current={i === index ? 'step' : undefined} onClick={() => showChapter(i)}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{item.label}</button>)}<p>Switch tabs on the right.<br />On mobile, use Game panel.</p></nav>
      <article ref={articleRef} className="tutorial-article" aria-labelledby="tutorial-chapter-title">
        <span className="sr-only" role="status">Step {index + 1} of {chapters.length}: {chapter.label}</span>
        <span className="tutorial-kicker">{chapter.tag}</span><h3 id="tutorial-chapter-title">{chapter.title}</h3><p className="tutorial-lead">{chapter.intro}</p>
        <ChapterVisual id={chapter.id} player={player} />
        <ol className="tutorial-steps">{chapter.steps.map(([title, text]) => <li key={title}><strong>{title}</strong><p>{text}</p></li>)}</ol>
        <p className="tutorial-tip">{chapter.tip}</p>
        {inConversation && chapter.panel === 'world' && <p className="tutorial-tip">You have a visit in progress. World controls will stay paused until you finish or leave it.</p>}
        <div className="tutorial-jumps"><button type="button" className="tutorial-jump" onClick={() => onNavigate(chapter.panel, chapter.target)}>{chapter.action} <span aria-hidden="true">↗</span></button>
          {chapter.secondary && <button type="button" className="tutorial-jump" onClick={() => onNavigate(chapter.secondary.panel, chapter.secondary.target)}>{chapter.secondary.label} <span aria-hidden="true">↗</span></button>}
        </div>
      </article>
    </div>
    <footer className="tutorial-footer"><button type="button" className="tutorial-skip" onClick={onClose}>Turn guide off</button><div><button type="button" className="tutorial-back" disabled={index === 0} onClick={() => showChapter(index - 1)}>Back</button><span aria-label={`Step ${index + 1} of ${chapters.length}`}>{index + 1} / {chapters.length}</span><button type="button" className="tutorial-next" onClick={() => index === chapters.length - 1 ? onNavigate('story', 'panel-story') : showChapter(index + 1)}>{index === chapters.length - 1 ? 'Start playing' : 'Next →'}</button></div></footer>
    <p className="tutorial-reopen">Reopen this guide anytime with How to play.</p>
  </dialog>
}
