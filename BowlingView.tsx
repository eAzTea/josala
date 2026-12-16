import {useEffect,useRef,useState} from 'react'
import GameStage from './GameStage'
import {bowlingScene,type LanePose} from './bowlingScene'
import {afterRoll,tiltAim,swipeDuration,rack,type Replay} from './bowling'
import type {GameProps} from './party'
import type {BowlingState} from './bowling'
import './bowling.css'

function Stage({pins,aim,replay}:{pins:number[];aim:number;replay?:Omit<Replay,'id'>}){
  const pose=useRef<LanePose>({pins,aim,shot:null})
  const [setup]=useState(()=>bowlingScene(pose))
  useEffect(()=>{
    if(!replay){pose.current={pins,aim,shot:null};return}
    const {duration}=replay
    const start=performance.now()-(matchMedia('(prefers-reduced-motion: reduce)').matches?duration:0)
    pose.current={pins:replay.pins,aim:replay.aim,shot:{start,duration,remaining:afterRoll(replay.pins,replay.aim)}}
  },[replay?.sequence,replay?null:pins,replay?null:aim])
  return <GameStage setup={setup} label={'Bowlingbahn mit Pins bei '+pins.filter(Boolean).join(', ')+' Prozent'}/>
}

function Alley({pins,send}:{pins:number[];send:(aim:number,duration:number)=>void}){
  const [target,setTarget]=useState(50),[shot,setShot]=useState<Omit<Replay,'id'>>()
  const drag=useRef<{id:number;y:number;start:number}|null>(null)
  const [sensor,setSensor]=useState(false),[message,setMessage]=useState('')
  const origin=useRef<number|null>(null)
  async function enable(){
    try{
      const api=window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}
      if(!window.isSecureContext||!api||api.requestPermission&&await api.requestPermission()!=='granted')throw Error()
      origin.current=null
      setMessage('Kurz ruhig halten …');setSensor(true)
    }catch{setMessage('Neigung nicht verfügbar. Nutze das Touchpad.')}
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
        angle=rotation;origin.current=tilt;setMessage('Kalibriert.')
      }
      setTarget(tiltAim(tilt,origin.current))
    }
    const timer=setInterval(()=>{
      if(Date.now()-last>2200){setSensor(false);setMessage('Kein Signal. Nutze das Touchpad.')}
    },300)
    window.addEventListener('deviceorientation',read)
    return ()=>{clearInterval(timer);window.removeEventListener('deviceorientation',read)}
  },[sensor])
  const aim=shot?.aim??target
  const timer=useRef<number>(0)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function launch(value:number,duration:number){
    setShot({sequence:0,pins,aim:value,duration})
    timer.current=window.setTimeout(()=>{send(value,duration);setShot(undefined)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:duration)
  }
  function position(e:React.PointerEvent<HTMLDivElement>){
    if(sensor)return target
    const {left,width}=e.currentTarget.getBoundingClientRect()
    return Math.max(0,Math.min(100,Math.round(100*(e.clientX-left)/width)))
  }
  return <>
    <Stage pins={pins} aim={aim} replay={shot}/>
    <div className="bw-pad" role="button" tabIndex={0} style={{'--aim':aim+'%'} as React.CSSProperties}
      aria-label={'Ziel '+aim+' Prozent. Pfeile zum Zielen, Eingabe zum Rollen.'}
      onPointerDown={e=>{
        if(shot||drag.current||e.button!==0)return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current={id:e.pointerId,y:e.clientY,start:e.timeStamp};setTarget(position(e))
      }}
      onPointerMove={e=>{if(drag.current?.id===e.pointerId)setTarget(position(e))}}
      onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}
      onPointerUp={e=>{
        const d=drag.current
        if(!d||d.id!==e.pointerId)return
        drag.current=null
        const duration=swipeDuration(d.y-e.clientY,e.timeStamp-d.start)
        if(duration)launch(position(e),duration)
      }}
      onKeyDown={e=>{
        if(shot||drag.current)return
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setTarget(Math.max(0,Math.min(100,target+(e.key==='ArrowLeft'?-1:1))))}
        if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)launch(target,950)}
      }}>
      <b>{shot?'Kugel rollt …':'↑ Nach oben wischen'}</b>
      <span>{pins.every(Boolean)?'Gold bei 45 / 55 %':'Pins bei '+pins.filter(Boolean).join(', ')+' %'}</span><span>Ziel: {aim}%</span>
      <span>{sensor?'Mit Neigung zielen':'Seitlich zielen'}</span>
    </div>
    <button className="alt" disabled={!!shot} onClick={enable}>{sensor?'Neu kalibrieren':'Neigung aktivieren'}</button>
    {sensor&&<button onClick={()=>{setSensor(false);setMessage('')}}>Mit Touch zielen</button>}
    <small>Handy festhalten, nur leicht neigen.</small>
    <small role="status">{message}</small>
  </>
}

export default function BowlingView({players,id,data,act}:GameProps){
  const {board,lane,replay}=data as BowlingState,end=board.every(p=>p.finished)
  const name=(key:string)=>players.find(p=>p.id===key)?.name
  return <section className="bw-game">
    <h3>{end?'Endstand':lane&&!lane.finished?`Frame ${lane.frames.length}, Wurf ${lane.frames.at(-1)!.length+1}`:'Zwischenstand'}</h3>
    {lane&&<p key={lane.roll} className={lane.last.includes('!')?'bw-star':''} role="status">{lane.last||'Bereit'}</p>}
    {lane&&!lane.finished&&<Alley pins={lane.pins} send={(aim,duration)=>act({roll:lane.roll,aim,duration})}/>}
    {id==='display'&&<>{replay&&<p>Letzter Wurf von {name(replay.id)}</p>}<Stage pins={replay?.pins??rack} aim={replay?.aim??50} replay={replay}/></>}
    {end&&<strong>{board.length===1?`${board[0].score} von 300 Punkten`:`Gewonnen: ${board.filter(p=>p.score===board[0].score).map(p=>name(p.id)).join(' & ')}`}</strong>}
    <ol>{board.map(p=><li key={p.id}>{name(p.id)}: {p.score} Punkte</li>)}</ol>
  </section>
}
