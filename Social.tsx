import {useEffect, useState} from 'react'
import type {GameProps} from './party'
import type {SocialView} from './social'
import {Ghost} from './Art'
import './social.css'

function Clock({remaining}: {remaining:number}) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const tick = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [remaining])
  return <strong role="timer" className={seconds <= 10 ? 'sc-low' : ''}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2,'0')}</strong>
}

function Secret({text, title}: {text:string; title:string}) {
  const [open, show] = useState(false)
  useEffect(() => {
    if (!open) return
    const hide = () => show(false)
    const timer = setTimeout(hide, 7000)
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('blur', hide)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('blur', hide)
    }
  }, [open])
  return <button className="sc-card" aria-expanded={open} onClick={() => show(!open)} onBlur={() => show(false)}
    onKeyDown={e => {if (e.key === 'Escape') show(false)}}>
    <small>{open ? 'Antippen zum Verbergen' : title}</small>
    <b key={String(open)}>{open ? text : 'Karte aufdecken'}</b>
  </button>
}

function Emblem({game}: Pick<GameProps,'game'>) {
  return <svg className="sc-mark" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {game === 'spy' ? <>
      <circle cx="40" cy="40" r="34"/><circle cx="40" cy="40" r="20" opacity=".55"/>
      <path className="sc-sweep" d="M40 40V7A33 33 0 0 1 69 24Z" fill="currentColor" fillOpacity=".3" strokeWidth="2"/>
      <circle cx="26" cy="26" r="4" fill="white"/><circle cx="48" cy="51" r="2"/>
    </> : game === 'saboteur' ? <>
      <path d="M34 11Q40 1 46 11L75 61Q79 70 68 70H12Q1 70 5 61Z" fill="currentColor" fillOpacity=".12"/>
      <path className="sc-pulse" d="M44 21 28 45H40L36 60 53 36H41Z" fill="currentColor"/>
    </> : game === 'rather' ? <g className="sc-bob">
      <path d="M12 9H68Q76 9 76 17V49Q76 57 68 57H44L25 72 26 57H12Q4 57 4 49V17Q4 9 12 9Z" fill="currentColor"/>
      <path stroke="#461b60" strokeWidth="6" d="M31 26C32 15 52 16 49 27Q48 31 40 36V38M40 47v1"/>
    </g> : <>
      <path d="M4 40Q40 -9 76 40Q40 89 4 40Z" fill="currentColor" fillOpacity=".15"/>
      <g className="sc-look"><circle cx="40" cy="40" r="13" fill="currentColor"/><circle cx="45" cy="35" r="3" stroke="white"/></g>
      <path d="M40 5V10M17 11L21 16M63 11L59 16"/>
    </>}
  </svg>
}

function Ballot({options, act, guessing, tile}: Pick<GameProps,'act'> & {
  options:string[]; guessing:boolean; tile:(key:string,index:number)=>React.ReactNode
}) {
  const [choice, choose] = useState('')
  return <>
    <div className="sc-grid">{options.map((o,i) => <button key={o} aria-pressed={choice === o} onClick={() => choose(o)}>{tile(o,i)}</button>)}</div>
    <button className="sc-send" disabled={!options.includes(choice)} onClick={() => act(choice)}>{guessing ? 'Tipp abgeben' : 'Verbindlich abstimmen'}</button>
  </>
}

export default function Social({players, game, id, data, act}: GameProps) {
  const {phase, prompt, remaining, starter, options, secret, cast, mine, result} = data as SocialView
  const spy = game === 'spy', sabotage = game === 'saboteur', rather = game === 'rather'
  const display = id === 'display', guessing = phase === 'guess'
  const person = (key:string) => players.find(p => p.id === key)
  const tile = (key:string, index?:number) => {
    const player = person(key)
    return <>{sabotage && index !== undefined && <span className="sc-code">{'ABCD'[index]}</span>}
      {player && <Ghost player={player} size={32}/>}<b>{player?.name ?? key}</b></>
  }
  const role = spy ? 'Spion' : sabotage ? 'Saboteur' : 'Undercover'
  const rules = spy ? 'Fragt euch reihum nach Details, ohne den Ort zu nennen. Der Spion gewinnt bei Gleichstand oder wenn ihr ihn verfehlt. Enttarnt? Dann rettet ihn ein richtiger Ortstipp.'
    : sabotage ? 'Vergleicht eure privaten Beobachtungen. Erst zusammen verraten sie die Falle. Der Saboteur kennt sie und darf bluffen. Die Crew gewinnt, solange die Falle nicht allein vorn liegt.'
    : 'Eine Person hat ein ähnliches Wort. Gebt reihum je einen Hinweis, ohne euer Wort zu nennen. Findet die Person – bei Gleichstand gewinnt Undercover.'
  const top = result?.leaders ?? []
  const winner = rather ? (!cast ? 'Keine Stimmen' : top.length === 1 ? person(top[0])?.name : 'Geteilter erster Platz!')
    : result?.specialWins ? `${role} gewinnt!` : 'Die Crew gewinnt!'
  const verdict = !result ? '' : !cast ? 'Keine Stimmen' : top.length > 1 ? 'Gleichstand' : sabotage ? (result.specialWins ? 'Falle ausgelöst' : 'Falle umgangen')
    : top[0] !== result?.special ? 'Nicht enttarnt' : !spy ? 'Enttarnt' : result.guess ? `Tipp: ${result.guess}` : 'Tipp verpasst'
  const task = rather ? 'Wer passt am besten? Du darfst dich selbst wählen.' : sabotage ? 'Wähle eine Option für die Crew.' : `Wen verdächtigst du?`
  const phaseName={talk:spy?'Verhör':sabotage?'Krisenrat':'Hinweisrunde',predict:'Menschenkenntnis',vote:'Geheime Wahl',guess:'Letzte Chance',result:'Auflösung'}[phase]
  if(!display) return <section className={`sc sc-${game} sc-controller sc-${phase}`} key={phase}>
    <div className="sc-control-top"><small>{phaseName}</small>{!result&&<Clock remaining={remaining}/>}</div>
    <h2 className="sc-control-prompt">{guessing?'Spion enttarnt! Welcher Ort war es?':prompt}</h2>
    {!mine&&secret&&<Secret text={secret} title={spy?'Deine Akte':sabotage?'Dein Auftrag':'Dein Codewort'}/>}
    {phase==='talk'&&<>
      <p className="sc-control-hint">{rules}</p>
      {sabotage&&<div className="sc-grid sc-readonly">{options.map((o,i)=><div key={o}>{tile(o,i)}</div>)}</div>}
      <div className="sc-control-starter"><small>Beginnt</small>{tile(starter)}</div>
      {id==='host'?<button className="sc-send sc-control-primary" onClick={()=>act('vote')}>Zur Abstimmung →</button>:<p className="sc-control-wait">Die Abstimmung startet nach der Gesprächszeit.</p>}
    </>}
    {(phase==='vote'||phase==='predict')&&<>
      <div className="sc-meter"><progress aria-label="Abgegebene Stimmen" value={cast} max={players.length}/><small>{cast} / {players.length} Stimmen</small></div>
      {mine?<p role="status" className="sc-sealed">✓ Deine Wahl ist gespeichert. Warte auf die Auflösung.</p>:<>
        <p className="sc-control-hint">{phase==='predict'?'Auf wen hat dein Gegenüber getippt?':task}</p>
        {options.length>0?<Ballot options={options.filter(o=>rather||sabotage||o!==id)} {...{act,guessing,tile}}/>:<p className="sc-control-wait">Deine Stimme ist bereits gespeichert.</p>}
      </>}
    </>}
    {guessing&&<>
      <p className="sc-control-hint">{options.length?'Wähle den Ort. Ein richtiger Tipp rettet dich.':'Der Spion hat einen Versuch. Bleibt still!'}</p>
      {!mine&&options.length>0&&<Ballot options={options} {...{act,guessing,tile}}/>}
    </>}
    {result&&<>
      <div className="sc-reveal" role="status"><strong>{winner}</strong><p>{verdict}</p>
        {result.special&&<div className="sc-control-secret">{role}: {tile(result.special)}<br/>{result.answer}{result.explanation&&<p>{result.explanation}</p>}{result.other&&<p>Anderes Wort: {result.other}</p>}</div>}
        {result.matched&&<p>Fremden Tipp erraten: {result.matched.map(key=>person(key)?.name).join(', ')||'niemand'}</p>}
      </div>
      <div className="sc-grid sc-readonly">{options.map((o,i)=><div key={o} className={top.includes(o)?'sc-top':''}>{tile(o,i)}<strong>{result.counts[i]}</strong></div>)}</div>
      <small>{cast} von {players.length} Stimmen</small>
    </>}
  </section>
  return <section className={`sc sc-${game} sc-${phase}`} key={phase}>
    <div className="sc-scene">
      <Emblem game={game}/>
      <div><div className="sc-line"><small>{{talk:spy ? 'Verhör' : sabotage ? 'Krisenrat' : 'Hinweisrunde', predict:'Menschenkenntnis', vote:'Geheime Wahl', guess:'Letzte Chance', result:'Auflösung'}[phase]}</small>
        {!result && <Clock remaining={remaining}/>}</div>
        <h3>{guessing ? 'Spion enttarnt! Welcher Ort war es?' : prompt}</h3></div>
    </div>
    {!display && !mine && secret && <Secret text={secret} title={spy ? 'Akte' : sabotage ? 'Auftrag' : 'Codewort'}/>}
    {phase === 'talk' && <>
      <p>{rules}</p>
      {sabotage && <div className="sc-grid">{options.map((o,i) => <div key={o}>{tile(o,i)}</div>)}</div>}
      <div className="sc-first">{tile(starter)} beginnt</div>
      <small>Die Abstimmung wird auf dem Controller gestartet.</small>
    </>}
    {(phase === 'vote'||phase==='predict') && <>
      <div className="sc-meter"><progress aria-label="Abgegebene Stimmen" value={cast} max={players.length}/><small>{cast} / {players.length} Stimmen</small></div>
      <p role="status" className={mine ? 'sc-sealed' : ''}>{mine ? '✓ Stimme versiegelt. Warte auf die Auflösung.' : display ? 'Jetzt auf dem Handy abstimmen.' : phase==='predict'?'Auf wen hat dein Gegenüber getippt?':task}</p>
      {display && <div className="sc-grid">{options.map((o,i) => <div key={o}>{tile(o,i)}</div>)}</div>}
    </>}
    {guessing && <p>{options.length ? 'Wähle den Ort. Ein richtiger Tipp rettet dich.' : 'Der Spion hat einen Versuch. Bleibt still!'}</p>}
    {(phase === 'vote' || phase==='predict' || guessing) && !display && !mine && options.length > 0 &&
      <Ballot options={options.filter(o => rather || sabotage || guessing || o !== id)} {...{act, guessing, tile}}/>}
    {result && <>
      <div className="sc-reveal" role="status">
        <strong>{winner}</strong>
        {result.matched&&<p>Fremden Tipp erraten: {result.matched.map(key=>person(key)?.name).join(', ')||'niemand'}</p>}
        {result.special && <><div className="sc-first">{role}: {tile(result.special)}<br/>{verdict}</div>
          {spy ? `Ort: ${result.answer}` : sabotage ? <>Falle: {result.answer}<br/>{result.explanation}</> : <>Crew: {result.answer}<br/>Undercover: {result.other}</>}</>}
      </div>
      <div className="sc-grid">{options.map((o,i) => <div key={o} className={top.includes(o) ? 'sc-top' : ''}>
        <i style={{width:`${100 * result.counts[i] / (cast || 1)}%`}}/>{tile(o,i)}<strong>{top.includes(o) && '★ '}{result.counts[i]}</strong>
      </div>)}</div>
      <small>{cast} von {players.length} Stimmen abgegeben</small>
    </>}
  </section>
}
