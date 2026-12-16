import {useEffect,useRef,useState} from 'react'
import {afterRoll,tiltAim} from './bowling'
import type {GameProps} from './party'
import type {BowlingState} from './bowling'
import './bowling.css'

function Alley({pins,send}:{pins:number[];send:(aim:number)=>void}){
  const [target,setTarget]=useState(50),[shot,setShot]=useState<number|null>(null)
  const [sensor,setSensor]=useState(false),[message,setMessage]=useState('')
  const origin=useRef<number|null>(null)
  async function enable(){
    try{
      const api=window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}
      if(!window.isSecureContext||!api||api.requestPermission&&await api.requestPermission()!=='granted')throw Error()
      origin.current=null
      setMessage('Kurz ruhig halten …');setSensor(true)
    }catch{setMessage('Neigung nicht verfügbar. Nutze den Regler.')}
  }
  useEffect(()=>{
    if(!sensor)return
    let last=Date.now(),angle:number|undefined
    function read({beta,gamma}:DeviceOrientationEvent){
      const rotation=screen.orientation?.angle??window.orientation??0
      const raw=rotation%180?beta:gamma
      if(raw===null||!Number.isFinite(raw))return
      last=Date.now()
      const tilt=[-90,180,270].includes(rotation)?-raw:raw
      if(angle!==rotation||origin.current===null){
        angle=rotation;origin.current=tilt;setMessage('Kalibriert · sanft nach links oder rechts neigen.')
      }
      setTarget(tiltAim(tilt,origin.current))
    }
    const timer=setInterval(()=>{
      if(Date.now()-last>2200){setSensor(false);setMessage('Kein Signal. Nutze den Regler.')}
    },300)
    window.addEventListener('deviceorientation',read)
    return ()=>{clearInterval(timer);window.removeEventListener('deviceorientation',read)}
  },[sensor])
  const rolling=shot!==null,aim=shot??target,remaining=afterRoll(pins,aim),full=pins.every(Boolean)
  const timer=useRef<number>(0)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function launch(){
    setShot(aim)
    timer.current=window.setTimeout(()=>{send(aim);setShot(null);setTarget(50)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:850)
  }
  return <>
    <div className="bw-hall"><strong>★ NEON BOWL ★</strong>
    <div className="bw-lane" role="img" aria-label={`Stehende Pins bei ${pins.filter(Boolean).join(', ')} Prozent von links`}>
      {full&&[45,55].map(x=><span key={x} style={{left:`${x}%`}}/>)}
      {pins.map((x,i)=>x>0&&<i key={i} className={rolling&&!remaining[i]?'bw-fall':''} style={{left:`${x}%`,top:`${i<4?5:i<7?19:i<9?33:47}%`}}/>)}
      <div style={{left:`${aim}%`}}><b className={rolling?'bw-roll':''}/></div>
    </div></div>
    <label>{full?'Ziele ins Gold':'Triff die übrigen Pins'} · {aim}%
      <input type="range" disabled={rolling} value={aim} onChange={e=>{setSensor(false);setMessage('');setTarget(e.target.valueAsNumber)}}/>
    </label>
    <button disabled={rolling} onClick={launch}>Rollen</button>
    <button className="alt" disabled={rolling} onClick={enable}>{sensor?'Neu kalibrieren':'Neigung aktivieren'}</button>
    <small>Handy festhalten, nur leicht neigen. Der Regler schaltet auf Touch.</small>
    <small role="status">{message}</small>
  </>
}

export default function BowlingView({players,id,data,act}:GameProps){
  const {board,lane}=data as BowlingState,end=board.every(p=>p.finished)
  const name=(key:string)=>players.find(p=>p.id===key)?.name
  return <section className="bw-game">
    <h3>{end?'Endstand':lane&&!lane.finished?`Frame ${lane.frames.length}/10 · Wurf ${lane.frames.at(-1)!.length+1}`:'Zwischenstand'}</h3>
    {lane&&<p key={lane.roll} className={lane.last.includes('!')?'bw-star':''} role="status">{lane.last||'Bereit'} · {board.find(p=>p.id===id)?.score} Punkte</p>}
    {lane&&!lane.finished&&<Alley pins={lane.pins} send={aim=>act({roll:lane.roll,aim})}/>}
    {end&&<strong>{board.length===1?`${board[0].score} von 300 Punkten`:`Gewonnen: ${board.filter(p=>p.score===board[0].score).map(p=>name(p.id)).join(' & ')}`}</strong>}
    <small>Jeder Pin zählt. Strike (X) zählt die nächsten zwei Würfe extra, Spare (/) den nächsten. In Frame 10 gibt es dafür Zusatzwürfe.</small>
    <ol>{board.map(p=><li key={p.id}>{name(p.id)} · {p.score} Punkte · {p.finished?'fertig':`Frame ${p.frame}`} {p.last}</li>)}</ol>
  </section>
}
