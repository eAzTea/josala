import {useEffect,useRef,useState} from 'react'
import './build.css'
import type {GameProps} from './party'
import {ITEMS,TRACK_W,TRACK_H,GROUND_Y,FINISH_X,type View,type ItemId} from './buildShared'
import {Ghost} from './Art'

const BASE:[number,number,number,number][]=[[0,GROUND_Y,280,130],[390,GROUND_Y,300,130],[800,GROUND_Y,300,130],[1210,GROUND_Y,390,130]]

export default function Build(props:GameProps){
  const data=props.data as View
  return <div className={`bb-stage bb-${data.phase}`}><Board {...props} data={data}/><Panel {...props} data={data}/></div>
}

function Board({players,data}:GameProps&{data:View}){
  const {round,maxRounds,phase,objects,racers,ghost,active,deadline,breakdown,standings,pointsToWin}=data
  const [,tick]=useState(0)
  useEffect(()=>{
    if(phase!=='draft'&&phase!=='build')return
    const t=setInterval(()=>tick(n=>n+1),250)
    return ()=>clearInterval(t)
  },[phase])
  const left=Math.max(0,Math.ceil((deadline-Date.now())/1000))
  const actor=racers.find(r=>r.id===active)
  return <div className="bb-board">
    <div className="bb-hud">
      <span>Runde {round}/{maxRounds}</span>
      <b className={left<=3&&phase!=='race'?'bb-urgent':''}>
        {phase==='draft'&&`Kartenwahl · ${left}s`}
        {phase==='build'&&`${actor?.name} platziert · ${left}s`}
        {phase==='race'&&`Rennen · ${left}s`}
        {phase==='result'&&'Auswertung'}
        {phase==='match'&&'Match beendet'}
      </b>
      <span>Ziel: {pointsToWin} Punkte</span>
    </div>
    <svg className="bb-track" viewBox={`0 0 ${TRACK_W} ${TRACK_H}`} role="img" aria-label="Strecke">
      <rect x="0" y="0" width={TRACK_W} height={TRACK_H} className="bb-sky"/>
      <rect x="0" y="300" width="300" height="300" className="bb-zone bb-start"/>
      <rect x="1500" y="300" width="100" height="300" className="bb-zone bb-goal"/>
      <text x="20" y="290" className="bb-label">START</text>
      <text x={FINISH_X-60} y="290" className="bb-label">ZIEL</text>
      {BASE.map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h} rx="6" className="bb-ground"/>)}
      {objects.map(o=><rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} rx="4"
        className={`bb-obj bb-${o.item}${ITEMS[o.item].lethal?' bb-deadly':''}`}/>)}
      {ghost&&<rect x={ghost.x} y={ghost.y} width={ITEMS[ghost.item].w} height={ITEMS[ghost.item].h}
        className={`bb-ghost ${ghost.valid?'bb-ok':'bb-bad'}`}/>}
      {phase==='race'&&racers.map(r=><g key={r.id} transform={`translate(${r.x-7},${r.y-11})`} className={r.finished?'bb-done':''}>
        <Ghost player={players.find(p=>p.id===r.id)??{...r,ready:true}} size={40}/>
      </g>)}
    </svg>
    {phase==='draft'&&<p className="bb-note">Alle wählen geheim eine Karte auf dem Handy …</p>}
    {phase==='build'&&<p className="bb-note">{actor?.name} baut: {ghost?ITEMS[ghost.item].name:''} {ghost&&(ghost.valid?'✓ gültig':`✗ ${ghost.reason}`)}</p>}
    {phase==='result'&&<div className="bb-result">
      <div className="bb-table">{racers.map(r=><div key={r.id} className="bb-row">
        <Ghost player={players.find(p=>p.id===r.id)??{...r,ready:true}} size={30}/>
        <b>{r.name}</b>
        <span>{r.finishTime!==null?`${r.finishTime.toFixed(1)}s`:'nicht im Ziel'} · {r.deaths}× Sturz</span>
        <span>Platzpunkte {breakdown[r.id]?.place??0} · Ziel {breakdown[r.id]?.finish??0} · Fallen {breakdown[r.id]?.traps??0} = <b>+{breakdown[r.id]?.total??0}</b></span>
      </div>)}</div>
    </div>}
    {phase==='match'&&<p className="bb-note bb-win">★ {standings[0]?.name} gewinnt mit {standings[0]?.score} Punkten!</p>}
    {racers.length>0&&phase!=='result'&&phase!=='match'&&<div className="bb-scores">{standings.map(s=><span key={s.id}><b>{s.name}</b> {s.score}</span>)}</div>}
  </div>
}

function Panel({players,data,act,id}:GameProps&{data:View}){
  const {phase,hand,picked,myItem,active,message,ghost,racers,standings}=data
  const me=players.find(p=>p.id===id)
  const [dir,setDir]=useState(1)
  const btn=useRef<{left:boolean;right:boolean;jump:boolean}>({left:false,right:false,jump:false})
  const activeRacer=racers.find(r=>r.id===id)
  const isActive=phase==='build'&&active===id&&!!me
  useEffect(()=>{setDir(1)},[phase,active])
  const send=()=>act({type:'input',...btn.current})
  const hold=(key:'left'|'right'|'jump',v:boolean)=>{btn.current[key]=v;send()}
  useEffect(()=>{
    if(phase!=='race')return
    return ()=>{btn.current={left:false,right:false,jump:false}}
  },[phase])

  if(!me&&id==='display')return null
  if(!me&&id==='host')return <div className="bb-panel"><p className="bb-hint">Host-Handy: du spielst mit, sobald du als Spieler beigetreten bist.</p>
    {phase==='result'&&<button onClick={()=>act({type:'next'})}>Weiter →</button>}</div>
  if(!me)return null

  if(phase==='draft')return <div className="bb-panel">
    <h3>Wähle deine Karte</h3>
    <div className="bb-hand">{(hand??[]).map((item:ItemId)=><button key={item} className={`bb-card${picked===item?' bb-picked':''}`}
      disabled={!!picked&&picked!==item} onClick={()=>act({type:'pick',item})}>
      <i>{ITEMS[item].icon}</i><b>{ITEMS[item].name}</b><small>{ITEMS[item].hint}</small>
      {ITEMS[item].lethal&&<em>Falle</em>}
    </button>)}</div>
    {picked&&<p>Gewählt: {ITEMS[picked].name}. Warte auf die anderen …</p>}
  </div>

  if(phase==='build'){
    if(!isActive)return <div className="bb-panel"><h3>Bauphase</h3>
      <p>{racers.find(r=>r.id===active)?.name} ist am Zug.</p>
      <p>Deine Karte: {myItem?ITEMS[myItem].name:'…'}</p>
      <MiniTrack data={data}/>
    </div>
    const item=(myItem??'plank') as ItemId
    const move=(e:React.PointerEvent<SVGSVGElement>)=>{
      const matrix=e.currentTarget.getScreenCTM()
      if(!matrix)return
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
      act({type:'aim',x:p.x-ITEMS[item].w/2,y:p.y-ITEMS[item].h/2})
    }
    return <div className="bb-panel bb-builder">
      <h3>Baue: {ITEMS[item].name}</h3>
      <MiniTrack data={data} onPointer={move} ghost={ghost}/>
      {item==='belt'&&<button className="alt" onClick={()=>setDir(d=>-d)}>Richtung: {dir>0?'➡ rechts':'⬅ links'}</button>}
      {message&&<p role="alert">{message}</p>}
      {ghost&&!ghost.valid&&<p role="status">{ghost.reason}</p>}
      <div className="gc-pair">
        <button disabled={!ghost?.valid} onClick={()=>ghost?.valid&&act({type:'place',x:ghost.x,y:ghost.y,dir})}>Platzieren ✓</button>
        <button className="alt" onClick={()=>act({type:'skip'})}>Überspringen</button>
      </div>
    </div>
  }

  if(phase==='race')return <div className="bb-panel bb-race">
    <div className="bb-status">{activeRacer?.finished?'✓ Im Ziel!':`Stürze: ${activeRacer?.deaths??0}`}</div>
    <div className="bb-pad">
      <button className="bb-btn" onPointerDown={()=>hold('left',true)} onPointerUp={()=>hold('left',false)} onPointerCancel={()=>hold('left',false)} onPointerLeave={()=>hold('left',false)}>◀</button>
      <button className="bb-btn bb-jump" onPointerDown={()=>hold('jump',true)} onPointerUp={()=>hold('jump',false)} onPointerCancel={()=>hold('jump',false)}>Sprung</button>
      <button className="bb-btn" onPointerDown={()=>hold('right',true)} onPointerUp={()=>hold('right',false)} onPointerCancel={()=>hold('right',false)} onPointerLeave={()=>hold('right',false)}>▶</button>
    </div>
  </div>

  return <div className="bb-panel">
    <h3>{phase==='match'?'Endstand':'Deine Runde'}</h3>
    {phase==='result'&&data.breakdown[id]&&<p>Platzpunkte {data.breakdown[id].place} + Ziel {data.breakdown[id].finish} + Fallen {data.breakdown[id].traps} = <b>+{data.breakdown[id].total}</b></p>}
    {phase==='result'&&(id==='host'?<button onClick={()=>act({type:'next'})}>Weiter →</button>:<p>Der Host startet die nächste Runde.</p>)}
    <div className="bb-table">{standings.map(s=><div key={s.id} className="bb-row"><b>{s.name}</b><span>{s.score}</span></div>)}</div>
  </div>
}

function MiniTrack({data,onPointer,ghost}:{data:View;onPointer?:(e:React.PointerEvent<SVGSVGElement>)=>void;ghost?:View['ghost']}){
  return <svg className="bb-mini" viewBox={`0 0 ${TRACK_W} ${TRACK_H}`} onPointerDown={onPointer} onPointerMove={e=>{if(e.buttons)onPointer?.(e)}}>
    <rect x="0" y="0" width={TRACK_W} height={TRACK_H} className="bb-sky"/>
    <rect x="0" y="300" width="300" height="300" className="bb-zone bb-start"/>
    <rect x="1500" y="300" width="100" height="300" className="bb-zone bb-goal"/>
    {BASE.map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h} className="bb-ground"/>)}
    {data.objects.map(o=><rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} className={`bb-obj bb-${o.item}${ITEMS[o.item].lethal?' bb-deadly':''}`}/>)}
    {ghost&&<rect x={ghost.x} y={ghost.y} width={ITEMS[ghost.item].w} height={ITEMS[ghost.item].h} className={`bb-ghost ${ghost.valid?'bb-ok':'bb-bad'}`}/>}
  </svg>
}
