import {useEffect,useState} from 'react'
import type {GameProps} from './party'
import type {LaneState} from './lanes'
import './lanes.css'

function Putt({target,shoot}:{target:number;shoot:(n:number)=>void}){
  const [force,setForce]=useState(0)
  useEffect(()=>{const start=performance.now();const timer=setInterval(()=>setForce(100-Math.abs(100-Math.floor((performance.now()-start)/15)%200)),40);return ()=>clearInterval(timer)},[])
  return <><p>Zielkraft: <b>{target}</b> · Tippe beim passenden Ausschlag.</p><div className="lane-meter" aria-hidden="true"><i style={{left:`${target}%`}}/><b style={{left:`${force}%`}}/></div><button onClick={()=>shoot(force)}>Putten · {force}</button></>
}
export default function LaneView({players,id,game,data,act}:GameProps){
  const s=data as LaneState,golf=game==='putt',send=(value:number|string)=>act({hole:s.hole,attempt:s.attempt,value}),tv=id==='display',end=s.closed&&s.hole===2
  const ranking=[...players].sort((a,b)=>s.scores[b.id]-s.scores[a.id])
  return <section><h3>Bahn {s.hole+1} / 3</h3>
    {!tv&&!s.closed&&s.attempt<(golf?1:2)&&(golf?<Putt key={s.hole} target={s.target} shoot={send}/>:<><p>Wurf {s.attempt+1}/2: Räume eine Spur ab. Links und rechts fällt je ein Nachbarkegel mit, sofern noch einer steht.</p><div className="lane-pins">{s.pins.map((n,i)=><button key={i} onClick={()=>send(i)} aria-label={`Spur ${i+1}: ${n} Kegel`}><small>{i+1}</small><b>{n}</b></button>)}</div></>)}
    {s.last!==null&&<p role="status">Letzter {golf?'Putt':'Wurf'}: {s.last} Punkte · Gesamt: {s.scores[id]}</p>}
    <p>{s.closed?'Bahn beendet':`${s.finished} von ${players.length} fertig`}</p>
    {(tv||s.closed)&&<ol>{ranking.map(p=><li key={p.id}>{p.name} · {s.scores[p.id]} Punkte</li>)}</ol>}
    {end&&<strong>Gewonnen: {ranking.filter(p=>s.scores[p.id]===s.scores[ranking[0].id]).map(p=>p.name).join(' & ')}</strong>}
    {id==='host'&&!end&&(s.closed?<button onClick={()=>send('next')}>Nächste Bahn</button>:<button className="alt" onClick={()=>{if(confirm('Bahn für alle vorzeitig beenden?'))send('close')}}>Bahn beenden</button>)}
  </section>
}
