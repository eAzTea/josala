import {useEffect,useState} from 'react'
import './arcade-stage.css'
import type {GameProps} from './party'
import {Ghost,InkPad,InkView} from './Art'

type View={comparison?:{reference:string;target:string;value:string;unit:string};step:number;total:number;prompt:string;deadline:number;ink:string;scores:Record<string,number>;leader:string|null;locked:boolean;count:number;revealed:boolean;solution?:string;correct?:boolean}
export default function Arcade(props:GameProps){
  const data=props.data as View
  return <Turn key={data.step} {...props} data={data}/>
}
function Turn({players,game,id,data,act}:GameProps&{data:View}){
  const {step,total,prompt,deadline,scores,leader,locked,count,revealed,solution,correct}=data
  const [ink,setInk]=useState(data.ink),[guess,change]=useState(''),[last,tried]=useState('')
  const [now,tick]=useState(Date.now)
  const actor=players.find(p=>p.id===leader), drawing=game==='draw', artist=drawing&&leader===id
  const send=(value:unknown)=>act({step,value})
  useEffect(()=>{
    if(revealed)return
    const timer=setInterval(()=>tick(Date.now()),500)
    return ()=>clearInterval(timer)
  },[revealed])
  useEffect(()=>{
    if(!artist||revealed||ink===data.ink)return
    const timer=setTimeout(()=>send(ink),120)
    return ()=>clearTimeout(timer)
  },[ink,artist,revealed,data.ink])
  const options=game==='higher'?['↑ Höher','↓ Niedriger']:game==='fake'?['Fakt','Fake']:['Geschafft','Nicht ganz']
  const rank=[...players].sort((a,b)=>scores[b.id]-scores[a.id])
  const final=step+1===total, winners=rank.filter(p=>scores[p.id]===scores[rank[0].id])
  const seconds=Math.max(0,Math.ceil((deadline-now)/1000)), voters=players.length-Number(!!actor)
  const {comparison}=data
  const [pick,setPick]=useState<boolean>()
  return <div className={`arcade-stage as-${game}${revealed?' as-open':''}`}>
    <div className="as-clock">
      Runde {step+1} / {total}
      <span aria-hidden="true"><i style={{transform:`scaleX(${revealed?1:Math.min(1,seconds/(drawing?75:actor?45:18))})`}}/></span>
      <b className={!revealed&&seconds<=5?'as-urgent':''}>{revealed?'Auswertung':`${seconds} s`}</b>
    </div>
    <div className="as-scene">
      {comparison&&<>
        <h3>{prompt}</h3>
        <div className="as-duel">
          <div><small>Vergleichswert</small><strong>{comparison.reference}</strong><b>{comparison.value} {comparison.unit}</b></div>
          <div><small>Höher oder niedriger?</small><strong>{comparison.target}</strong><b>{revealed?solution:'?'} {comparison.unit}</b></div>
        </div>
      </>}
      {game==='fake'&&<div className="as-file">
        <svg aria-hidden="true" viewBox="0 0 90 80" stroke="#251944" strokeWidth="5" strokeLinecap="round">
          <path d="M52 49L77 70" strokeWidth="15"/><path d="M52 49L77 70" stroke="#ff835b" strokeWidth="6"/>
          <circle cx="35" cy="32" r="28" fill="#88eee1"/><path d="M16 30Q35 8 54 30Q35 56 16 30Z" fill="white"/><circle cx="35" cy="31" r="6"/>
        </svg>
        <small>Faktencheck · Nr. 0{step+1}</small>
        <h3>{prompt}</h3>
      </div>}
      {actor&&<div className="as-actor"><Ghost player={actor} size={drawing?40:76}/><span>{actor.name} {drawing?'zeichnet':'ist dran'}</span></div>}
      {game==='random'&&<h3 className="as-ticket">{prompt}{actor?.id===id&&!revealed&&` Dein Begriff: ${solution}`}</h3>}
      {drawing&&<>
        <h3>{artist&&!revealed?`Zeichne: ${solution}`:prompt}</h3>
        {artist&&!revealed?<InkPad label="Ohne Buchstaben zeichnen" value={ink} onChange={setInk}/>:
          <div className="as-sheet"><InkView value={data.ink}/>{!data.ink&&<span>Noch kein Strich …</span>}</div>}
      </>}
      {revealed&&<div className="as-answer" role="status">
        <strong>{typeof correct==='boolean'?options[correct?0:1]:solution}</strong>
        {game==='fake'&&solution}{actor&&`${count} / ${voters} haben es erraten`}
        {typeof correct==='boolean'&&locked&&pick!==undefined&&<b>{pick===correct?'Richtig! +1 ★':'Leider daneben'}</b>}
      </div>}
    </div>
    {revealed?<div className="as-results">
      <strong role="status">{final?winners.length===1?`★ ${winners[0].name} gewinnt!`:winners.length===rank.length?'Gleichstand!':`Geteilter Sieg · ${winners.length} auf Platz 1`:'Punktestand'}</strong>
      <div className="as-board">{rank.map(p=><div key={p.id} className={winners.includes(p)?'as-top':''}>
        <Ghost player={p} size={32}/><b>{p.name}</b><span>{scores[p.id]} ★</span>
      </div>)}</div>
      {!final&&(id==='host'?<button onClick={()=>send('next')}>Weiter →</button>:<p>Der Host startet die nächste Runde.</p>)}
    </div>:<>
      {id!=='display'&&leader!==id&&(locked?<strong className="as-lock" role="status">{actor?'✓ Erraten!':'✓ Stimme zählt'}</strong>:actor?
        <form onSubmit={e=>{e.preventDefault();send(guess);tried(guess);change('')}}><label>Dein Begriffstipp<input required maxLength={60} value={guess} onChange={e=>change(e.target.value)}/></label><button>Raten</button>{last&&<p key={last} role="status">Letzter Tipp: {last}</p>}</form>:
        <div className="gc-pair">{options.map((text,i)=><button key={text} onClick={()=>{setPick(i===0);send(i===0)}}>{text}</button>)}</div>)}
      <div className="as-count"><span aria-hidden="true">{Array.from({length:voters},(_,i)=><i key={i} className={i<count?'as-in':''}/>)}</span>
        {count} / {voters} {actor?'haben es erraten':'haben gewählt'}
      </div>
      {id==='host'&&<button className="alt" onClick={()=>send('close')}>Jetzt auflösen</button>}
    </>}
  </div>
}
