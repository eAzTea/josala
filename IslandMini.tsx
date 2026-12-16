import {useEffect} from 'react'
import type {createMini} from './islandMini'
type Data=ReturnType<ReturnType<typeof createMini>['view']>
export default function IslandMini({data,id,names,act}:{data:Data;id:string;names:Record<string,string>;act:(value:unknown)=>void}){
 const me=data.players.find(p=>p.id===id),live=!!me&&!me.out&&(data.phase==='Spiel'||data.phase==='Übung')
 useEffect(()=>{if(!live)return;const shake=()=>{const i=data.controls.findIndex(x=>/schütteln|pumpen|schwingen|kreisen|paddeln|kurbeln/i.test(x));if(i>=0)act(i)};const tilt=(e:Event)=>{const x=(e as CustomEvent<{x:number}>).detail.x;if(Math.abs(x)<.55)return;const i=data.controls.indexOf(x<0?'Links':'Rechts');if(i>=0)act(i)};window.addEventListener('islandshake',shake);window.addEventListener('islandtilt',tilt);return()=>{window.removeEventListener('islandshake',shake);window.removeEventListener('islandtilt',tilt)}},[live,data.controls,act])
 const h=data.hazard
 return <section className="island-mini"><h3>{data.name}</h3><strong>{data.phase}{data.phase==='Countdown'?` · ${data.countdown}`:''}</strong><p>{data.rules}</p>
 <p className="island-message" role="status">{data.cue}{data.targetTime?` · Ziel: ${data.targetTime} Sekunden`:''}{data.sequence&&data.sequenceVisible?' · '+data.sequence.map(i=>data.controls[i]).join(' → '):''}{h?.type==='coconut'?` · Kokosnuss: ${names[h.holder!]}`:h?.type==='signal'?(h.ready?' · ZIEHEN!':' · Warten…'):h?.position!==undefined&&h.position>=0?` · Markierung: ${data.controls[h.position]??h.position+1}`:''}</p>
 {me&&<><p>{me.role??'Dein Spiel'} · {me.points} Punkte{me.air!==undefined?` · Luft: ${me.air}`:''}</p><div className="island-pad">{data.controls.map((label,i)=><button key={i} disabled={!live} onClick={()=>act(i)}>{label}</button>)}</div><output>{me.out?'Ausgeschieden':me.note}</output></>}
 {(!me||data.finished)&&<ol className="island-party">{(data.ranking??data.players.map(p=>({id:p.id,score:p.points,rank:undefined}))).map(p=><li key={p.id}>{p.rank?`${p.rank}. `:''}{names[p.id]} · {p.score} Punkte</li>)}</ol>}
 </section>
}
