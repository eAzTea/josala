import {useEffect} from 'react'
import type {GameProps} from './party'
import type {IslandView} from './island'
import {IslandBoard,terrain} from './IslandBoard'
import IslandMini from './IslandMini.tsx'
import './island.css'
export default function Island({data,id,act}:GameProps){
 const s=data as IslandView, tv=id==='display',myRoll=s.active===id&&s.phase==='roll'
 const focus=tv&&s.players.find(p=>p.id===s.active),space=focus&&s.board[focus.pos-1]
 const next=focus&&s.board.find(f=>f.number>focus.pos&&f.kind!=='normal')
 const map=tv&&<IslandBoard board={s.board} pieces={s.players.map(p=>({...p,position:p.pos}))} active={s.active??''}/>
 const names=Object.fromEntries(s.players.map(p=>[p.id,p.name]))
 useEffect(()=>{if(!myRoll)return;const roll=()=>act({type:'roll',epoch:s.epoch});window.addEventListener('islandshake',roll);return()=>window.removeEventListener('islandshake',roll)},[myRoll,s.epoch,act])
 return <div className="island-game"><small className="island-label">Vulkaninsel · Runde {s.round}</small>
 {s.mini&&!tv&&!s.participants.includes(id)?<p role="status">Du setzt hier aus. Verfolge das Minispiel auf dem TV.</p>:s.mini?<IslandMini data={s.mini} id={tv||!s.participants.includes(id)?'display':id} names={names} act={value=>act({type:'mini',epoch:s.epoch,value})}/>:<>
 {map}
 <div className="island-notice" data-outcome={s.phase==='effect'?s.outcome:undefined} role="status"><h3 key={s.events.at(-1)?.seq}>{tv||s.winner?s.message:myRoll?(s.bridge?'Deine Brückenprobe':'Du bist am Zug'):s.phase==='duel'&&s.active===id?'Wähle deinen Gegner':s.active===id?s.message:(names[s.active??'']??'Die Insel')+' ist am Zug · Schau auf den TV'}</h3></div>{(tv||s.active===id)&&s.dice.length>0&&<span className="island-dice" aria-label={'Wurf: '+s.dice.join(' + ')}>{s.dice.map((d,i)=><b key={i}>{d}</b>)}</span>}
 {focus&&space&&<p className="island-route"><strong>{focus.name} · Feld {focus.pos}</strong> · {{beach:'Strand',jungle:'Dschungel',ruins:'Ruinen',crater:'Krater'}[space.zone]}{next&&<small>Nächstes Sonderfeld: {next.number} · {terrain[next.kind][0]}</small>}</p>}
 {myRoll&&<><p>Schüttle dein kalibriertes Handy oder tippe.</p><button onClick={()=>act({type:'roll',epoch:s.epoch})}>{s.bridge?'Brückenprobe würfeln':`${s.pool} Würfel werfen`}</button></>}
 {s.active===id&&s.phase==='duel'&&s.players.filter(p=>p.id!==id).map(p=><button key={p.id} onClick={()=>act({type:'duel',target:p.id,epoch:s.epoch})}>{p.name} herausfordern</button>)}
 {tv&&s.events.length>1&&<details className="island-atlas"><summary>Letzte Inselereignisse</summary><ol>{s.events.slice(-4).reverse().map(e=><li key={e.seq}>{e.text}</li>)}</ol></details>}
 {tv&&<ol className="island-party">{(s.winner?[...s.players].sort((a,b)=>b.pos-a.pos):s.players).map(p=><li key={p.id}>{s.players.indexOf(p)+1} · {p.name}{p.bot?' (Bot)':''}: Feld {p.pos}</li>)}</ol>}</>}
 </div>
}
