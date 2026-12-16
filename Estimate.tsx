import {useEffect,useState} from 'react'
import type {GameProps} from './party'
import type {EstimateView} from './estimate'
import {Ghost,InkPad,InkView} from './Art'
import {inkPoint} from './ink'
import './estimate.css'

const fmt = new Intl.NumberFormat('de-DE',{maximumSignificantDigits:15})
const fields:Record<string,string>={start:'Start',bonus:'+1',back:'−1',strict:'10%',goal:'Ziel'}
const hint:Record<string,string>={bonus:'Bonus: ±20 % gibt ein Extra-Feld.',strict:'Präzision: Nur ±10 % zählt.'}

// Keyboard-only players stamp seven-segment digits onto the same ink canvas.
function stamp(text:string){
  const segments=['01','13','35','45','24','02','23','66']
  const masks:Record<string,string>={'0':'012345','1':'12','2':'01643','3':'01623','4':'5612','5':'05623','6':'056423','7':'012','8':'0123456','9':'012356','-':'6',',':'7','.':'7'}
  const w=Math.min(100,470/text.length)
  return [...text].flatMap((c,i)=>[...(masks[c]??'')].map(s=>[...segments[+s]].map(n=>
    inkPoint(256+(i-text.length/2+0.15+(+n%2)*0.7)*w,160+(Math.min(2,Math.floor(+n/2))-1)*w)).join(''))).join('.')
}

function Entry({turn,unit,act}:Pick<EstimateView,'turn'|'unit'> & Pick<GameProps,'act'>){
  const [ink,draw]=useState(''), [text,type]=useState(''), [keyboard,toggle]=useState(false)
  const number=Number(text.replace(',','.'))
  const valid=/^-?\d+(?:[.,]\d+)?$/.test(text) && Math.abs(number)<=Number.MAX_SAFE_INTEGER
  return <form className="est-entry" onSubmit={e=>{
    e.preventDefault()
    if(valid && (keyboard || ink)) act({type:'guess',turn,number,ink:keyboard?stamp(text):ink})
  }}>
    {!keyboard && <><b>Schreib deine Zahl mit dem Finger</b><InkPad label="Deine Schätzung" value={ink} onChange={draw}/></>}
    <label>{keyboard?'Schätzung':'Dieselbe Zahl zur Wertung eintippen'} ({unit})
      <input inputMode="decimal" autoComplete="off" placeholder="Ohne Tausenderpunkte" value={text} maxLength={18} onChange={e=>type(e.target.value)}/>
    </label>
    {text && !valid && <p>Bitte eine Zahl wie 1200 oder 3,5 eingeben.</p>}
    <button disabled={!valid || (!keyboard && !ink)}>{valid?`${fmt.format(number)} ${unit} abgeben`:'Tipp abgeben'}</button>
    <label className="est-key"><input type="checkbox" checked={keyboard} onChange={e=>toggle(e.target.checked)}/> Ziffern per Tastatur stempeln</label>
  </form>
}

function Clock({remaining}:{remaining:number}){
  const [seconds,set]=useState(Math.ceil(remaining/1000))
  useEffect(()=>{
    const end=Date.now()+remaining
    const timer=setInterval(()=>set(Math.max(0,Math.ceil((end-Date.now())/1000))),200)
    return ()=>clearInterval(timer)
  },[remaining])
  return <b role="timer" className={seconds<=10?'est-low':''}>{seconds} s</b>
}

export default function Estimate({players,id,data,act}:GameProps){
  const {turn,limit,text,unit,track,runners,remaining,solution,finished}=data as EstimateView
  if(!limit) return <p>Alle Schätzfragen gespielt! Für neue Fragen bitte einen neuen Raum öffnen.</p>
  const me=runners.find(r=>r.id===id)
  const player=(pid:string)=>players.find(p=>p.id===pid)!
  const lead=Math.max(...runners.map(r=>r.position))
  const winners=runners.filter(r=>r.position===lead).map(r=>player(r.id).name)
  if(id!=='display') return <section className="est est-controller">
    <div className="est-status"><span>Frage {turn} / {limit}</span>{solution?'Auflösung':<Clock key={turn} remaining={remaining}/>}</div>
    <h3 key={turn}>{text} <em>({unit})</em></h3>
    {solution?<div className="est-personal-result" role="status">
      <strong>{fmt.format(solution.answer)} {unit}</strong>
      <span>{solution.source.replace(' · ', ', ')}</span>
      {me?.guess?<><b>Dein Tipp: {fmt.format(me.guess.number)} {unit}</b><span>Abstand: {fmt.format(me.distance!)} · {me.closest?'Am nächsten dran':'Feldbewegung'} · +{me.move}{me.back?' (1 zurück)':''}</span></>:<span>Du hast keinen Tipp abgegeben.</span>}
      {finished?<b>{lead?`Sieg: ${winners.join(' & ')}`:'Unentschieden'}</b>:id==='host'?<button onClick={()=>act({type:'next',turn})}>Nächste Frage →</button>:<span>Der Host startet die nächste Frage.</span>}
    </div>:me?.ready?<div className="est-controller-wait" role="status"><strong>✓ Tipp gespeichert</strong><span>Du stehst auf Feld {me.position}. Schau für den Spielstand auf den Bildschirm.</span></div>:me?<>
      {hint[me.effect]&&<p className="est-note">{hint[me.effect]}</p>}
      <Entry key={turn} turn={turn} unit={unit} act={act}/>
    </>:<p>Du bist gerade nur Zuschauer.</p>}
  </section>
  return <section className="est">
    <div className="est-status"><span>Frage {turn} / {limit}</span>{solution?'Auflösung':<><Clock key={turn} remaining={remaining}/><span>{runners.filter(r=>r.ready).length} / {players.length} Tipps</span></>}</div>
    <h3 key={turn}>{text} <em>({unit})</em></h3>
    {solution ? <div className="est-answer" role="status">
      <strong>{fmt.format(solution.answer)} {unit}</strong>
      <div>Quelle: {solution.source.replace(' · ', ', ')}</div>
      {finished && <b>{lead?`Sieg: ${winners.join(' & ')}`:'Unentschieden – alle am Start'}</b>}
      {!finished && <span>Die nächste Frage startet über den Controller.</span>}
    </div> : me && <>
      {hint[me.effect] && <p className="est-note">{hint[me.effect]}</p>}
      {me.ready?<p role="status">Tipp gespeichert! Warte auf die Auflösung.</p>:<Entry key={turn} turn={turn} unit={unit} act={act}/>}
    </>}
    <div className="est-track" aria-hidden="true">
      {track.map((field,i)=><div key={i} className={'est-tile est-'+field} style={{gridColumn:i<6?i+1:12-i,gridRow:i<6?1:2}}>
        <b>{fields[field]||i}</b><span>{i===5?'↓':i<5?'›':i<11?'‹':''}</span>
      </div>)}
      {runners.map(r=>{
        const group=runners.filter(s=>s.position===r.position), index=group.indexOf(r)
        const cols=Math.min(4,group.length), rows=Math.ceil(group.length/cols)
        const x=(r.position<6?r.position:11-r.position)+(index%cols+.5)/cols
        const y=(r.position<6?0:1)+.31+.55*(Math.floor(index/cols)+.5)/rows
        return <span key={r.id} className="est-token" style={{left:`${x*100/6}%`,top:`${y*50}%`,width:`${13/cols}%`}}><Ghost player={player(r.id)} size={Math.floor(48/rows)}/></span>
      })}
    </div>
    <div className="est-list">{runners.map(r=><div key={r.id} className={r.closest?'est-best':''}>
      <div><Ghost player={player(r.id)} size={28}/><b>{player(r.id).name}</b>: Feld {r.position}</div>
      {solution ? r.guess ? <>
        <InkView value={r.guess.ink}/>
        <b>{fmt.format(r.guess.number)} {unit}</b>
        <div>Abstand: {fmt.format(r.distance!)}</div>
        <strong>{r.closest?'★ ':''}+{r.move}{r.back?' (−1 zurück)':''}</strong>
      </>:'Kein Tipp':r.ready?'✓ Abgegeben':'Überlegt …'}
      {!finished && hint[r.effect] && <div className="est-note">{solution?'Nächster Tipp: ':''}{hint[r.effect]}</div>}
    </div>)}</div>
  </section>
}
