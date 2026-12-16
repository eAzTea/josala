import {lazy,Suspense,useRef,useState,type PointerEvent} from 'react'
const LaneCourse=lazy(()=>import('./LaneCourse'))
import type {GameProps} from './party'
import type {LaneState} from './lanes'
import './lanes.css'

function LanePad({golf,target,pins,send}:{golf:boolean;target:number;pins:number[];send:(v:number)=>void}){
  const start=useRef<{y:number;id:number}|null>(null),[value,set]=useState(golf?50:2),[drag,dragging]=useState(false)
  function read(e:PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();return golf?Math.min(100,Math.max(0,Math.round(((start.current?.y??e.clientY)-e.clientY)*125/r.height))):Math.min(4,Math.max(0,Math.floor((e.clientX-r.left)*5/r.width)))}
  return <><p>{golf?'Zielkraft: '+target:'Spur wählen und nach vorne wischen. Kegel pro Spur: '+pins.join(', ')}</p><div className="lane-gesture" onPointerDown={e=>{if(!e.isPrimary||e.button!==0||start.current)return;start.current={y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);dragging(true);set(read(e))}} onPointerMove={e=>{if(start.current?.id===e.pointerId)set(read(e))}} onPointerCancel={()=>{start.current=null;dragging(false)}} onPointerUp={e=>{if(start.current?.id!==e.pointerId)return;const v=read(e),dy=start.current.y-e.clientY;start.current=null;dragging(false);if(dy>=12)send(v)}}><strong>{drag?(golf?'Kraft '+value:'Spur '+(value+1)):'↑'}</strong><small>{golf?'Wischen zum Putten':'Wischen zum Kegeln'}</small></div><details><summary>Ohne Wischgeste spielen</summary><label>{golf?'Kraft':'Spur'}: {golf?value:value+1}<input type="range" min="0" max={golf?100:4} value={value} onChange={e=>set(Number(e.target.value))}/></label><button onClick={()=>send(value)}>{golf?'Putten':'Rollen'}</button></details></>
}
export default function LaneView({players,id,game,data,act}:GameProps){
  const s=data as LaneState,golf=game==='putt',send=(value:number|string)=>act({hole:s.hole,attempt:s.attempt,value}),tv=id==='display',end=s.closed&&s.hole===2
  const ranking=[...players].sort((a,b)=>s.scores[b.id]-s.scores[a.id])
  return <section><h3>Bahn {s.hole+1} / 3</h3>
    {tv&&<Suspense fallback={<p>Bahn wird aufgebaut …</p>}><LaneCourse golf={golf} state={s}/></Suspense>}
    {!tv&&!s.closed&&s.attempt<(golf?1:2)&&<LanePad key={s.hole+':'+s.attempt} golf={golf} target={s.target} pins={s.pins} send={send}/>}
    {s.last!==null&&<p role="status">Letzter {golf?'Putt':'Wurf'}: {s.last} Punkte</p>}
    <p>{s.closed?'Bahn beendet':`${s.finished} von ${players.length} fertig`}</p>
    {(tv||s.closed)&&<ol>{ranking.map(p=><li key={p.id}>{p.name}: {s.scores[p.id]} Punkte</li>)}</ol>}
    {end&&<strong>Gewonnen: {ranking.filter(p=>s.scores[p.id]===s.scores[ranking[0].id]).map(p=>p.name).join(' & ')}</strong>}
    {id==='host'&&!end&&(s.closed?<button onClick={()=>send('next')}>Nächste Bahn</button>:<button className="alt" onClick={()=>{if(confirm('Bahn für alle vorzeitig beenden?'))send('close')}}>Bahn beenden</button>)}
  </section>
}
